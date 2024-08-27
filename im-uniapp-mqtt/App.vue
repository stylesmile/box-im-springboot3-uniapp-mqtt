<script>
import store from './store';
import http from './common/request';
import {insertPrivateMessage,handlePrivateMessage} from './common/message';
import * as enums from './common/enums';
import * as wsApi from './common/wssocket';
import * as mqttApi from './common/mqtt';

export default {
  data() {
    return {
      audioTip: null
    }
  },
  methods: {
    init() {
      // 加载数据
      store.dispatch("load").then(() => {
        // 审核
        this.initAudit();
        // 初始化websocket
        // this.initWebSocket();
        this.initMqtt();
      }).catch((e) => {
        console.log(e);
        this.exit();
      })
    },
    initMqtt() {
      // 连接mqtt
      mqttApi.mqttConnect();
      // 定时器
      this.timer = setInterval(() => {
        this.loadPrivateMessage(0);
      },5000)

      this.timer = setInterval(() => {
        this.loadGroupMessage(0);
      }, 100000);
    },
    initWebSocket() {
      let loginInfo = uni.getStorageSync("loginInfo")
      wsApi.init();
      wsApi.connect(process.env.WS_URL, loginInfo.accessToken);
      wsApi.onConnect(() => {
        // 加载离线消息
        this.loadPrivateMessage(store.state.chatStore.privateMsgMaxId);
        this.loadGroupMessage(store.state.chatStore.groupMsgMaxId);
      });
      wsApi.onMessage((cmd, msgInfo) => {
        if (cmd == 2) {
          // 异地登录，强制下线
          uni.showModal({
            content: '您已在其他地方登陆，将被强制下线',
            showCancel: false,
          })
          this.exit();
        } else if (cmd == 3) {
          // 私聊消息
          this.handlePrivateMessage(msgInfo);
        } else if (cmd == 4) {
          // 群聊消息
          this.handleGroupMessage(msgInfo);
        }
      });
      wsApi.onClose((res) => {
        // 3000是客户端主动关闭
        // if (res.code != 3000) {
        // 	// 重新连接
        // 	uni.showToast({
        // 		title: '连接已断开，尝试重新连接...',
        // 		icon: 'none',
        // 	})
        // 	let loginInfo = uni.getStorageSync("loginInfo")
        // 	wsApi.reconnect(process.env.WS_URL, loginInfo.accessToken);
        // }
      })
    },
    loadPrivateMessage(minId) {
      store.commit("loadingPrivateMsg", true)
      http({
        url: "/message/private/loadMessage?minId=" + minId,
        method: 'GET'
      }).then((msgInfos) => {
        msgInfos.forEach((msgInfo) => {
          msgInfo.selfSend = msgInfo.sendId == store.state.userStore.userInfo.id;
          let friendId = msgInfo.selfSend ? msgInfo.recvId : msgInfo.sendId;
          let friend = store.state.friendStore.friends.find((f) => f.id == friendId);
          if (friend) {
            insertPrivateMessage(friend, msgInfo);
          }
        })
        if (msgInfos.length === 100) {
          // 继续拉取
          this.loadPrivateMessage(msgInfos[99].id);
        } else {
          store.commit("loadingPrivateMsg", false)
        }
      })
      store.commit("loadingPrivateMsg", false)
    },
    loadGroupMessage(minId) {
      store.commit("loadingGroupMsg", true)
      http({
        url: "/message/group/loadMessage?minId=" + minId,
        method: 'GET'
      }).then((msgInfos) => {
        msgInfos.forEach((msgInfo) => {
          msgInfo.selfSend = msgInfo.sendId == store.state.userStore.userInfo.id;
          let groupId = msgInfo.groupId;
          let group = store.state.groupStore.groups.find((g) => g.id == groupId);
          if (group) {
            this.insertGroupMessage(group, msgInfo);
          }
        })
        if (msgInfos.length === 100) {
          // 继续拉取
          this.loadGroupMessage(msgInfos[99].id);
        } else {
          store.commit("loadingGroupMsg", false);
        }
      })
      store.commit("loadingGroupMsg", true);
    },


    handleGroupMessage(msg) {
      // 标记这条消息是不是自己发的
      msg.selfSend = msg.sendId == store.state.userStore.userInfo.id;
      let groupId = msg.groupId;
      // 消息已读处理
      if (msg.type == enums.MESSAGE_TYPE.READED) {
        // 我已读对方的消息，清空已读数量
        let chatInfo = {
          type: 'GROUP',
          targetId: groupId
        }
        store.commit("resetUnreadCount", chatInfo)
        return;
      }
      this.loadGroupInfo(groupId).then((group) => {
        // 插入群聊消息
        this.insertGroupMessage(group, msg);
      })

    },
    insertGroupMessage(group, msg) {
      let chatInfo = {
        type: 'GROUP',
        targetId: group.id,
        showName: group.remark,
        headImage: group.headImageThumb
      };
      // 打开会话
      store.commit("openChat", chatInfo);
      // 插入消息
      store.commit("insertMessage", msg);
      // 播放提示音
      !msg.selfSend && this.playAudioTip();
    },

    loadGroupInfo(id) {
      return new Promise((resolve, reject) => {
        let group = store.state.groupStore.groups.find((g) => g.id == id);
        if (group) {
          resolve(group);
        } else {
          http({
            url: `/group/find/${id}`,
            method: 'get'
          }).then((group) => {
            resolve(group)
            store.commit("addGroup", group);
          })
        }
      });
    },
    exit() {
      console.log("exit");
      wsApi.close();
      uni.removeStorageSync("loginInfo");
      uni.reLaunch({
        url: "/pages/login/login"
      })
      store.dispatch("unload");
    },
    playAudioTip() {
      // 音频播放无法成功
      // this.audioTip = uni.createInnerAudioContext();
      // this.audioTip.src =  "/static/audio/tip.wav";
      // this.audioTip.play();
    },
    initAudit() {
      console.log("initAudit")
      if (store.state.userStore.userInfo.type == 1) {
        // 显示群组功能
        uni.setTabBarItem({
          index: 2,
          text: "群聊"
        })
      } else {
        // 隐藏群组功能
        uni.setTabBarItem({
          index: 2,
          text: "搜索"
        })
      }
    }
  },
  onLaunch() {
    // 启动时执行
    let loinInfo = uni.getStorageSync("loginInfo");
    let userId = loinInfo.userId;
    let userInfo = this.$store.state.userStore.userInfo;
    let userName = userInfo.userName;
    // 登录状态校验
    if (loinInfo && userId && userInfo && userName) {
      // 初始化
      this.init()
    } else {
      // 跳转到登录页
      uni.navigateTo({
        url: "/pages/login/login"
      })
    }
  }
}
</script>

<style lang="scss">
@import url('./static/icon/iconfont.css');

.tab-page {
  // #ifdef H5
  height: calc(100vh - 46px - 50px); // h5平台100vh是包含了顶部和底部，需要减去
  // #endif
  // #ifndef H5
  height: calc(100vh);
  // #endif
  background-color: #f8f8f8;
}

.page {
  // #ifdef H5
  height: calc(100vh - 45px); // h5平台100vh是包含了顶部，需要减去
  // #endif
  // #ifndef H5
  height: calc(100vh);
  // #endif
  background-color: #f8f8f8;
}
</style>