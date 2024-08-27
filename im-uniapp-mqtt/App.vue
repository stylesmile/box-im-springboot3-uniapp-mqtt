<script>
import store from './store';
import http from './common/request';
import {handleGroupMessage, handlePrivateMessage, insertGroupMessage, insertPrivateMessage} from './common/message';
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
      }, 100000)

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
          handlePrivateMessage(msgInfo);
        } else if (cmd == 4) {
          // 群聊消息
          handleGroupMessage(msgInfo);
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
            insertGroupMessage(group, msgInfo);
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

    loadGroupInfo(id) {
      return new Promise((resolve, reject) => {
        let group = store.state.groupStore.groups.find((g) => g.id == id);
        if (group) {
          resolve(group);
        } else {
          let groupId = id;
          groupId = groupId.replace("group", "");
          http({
            url: `/group/find/${groupId}`,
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
    if (userId === undefined || !userId) {
      // 跳转到登录页
      uni.navigateTo({url: '/pages/login/login'});
    }
    let userInfo = this.$store.state.userStore.userInfo;
    let userName = userInfo.userName;
    if (userName === undefined || !userName) {
      // 跳转到登录页
      uni.navigateTo({url: '/pages/login/login'});
    }
    // 登录状态校验
    if (loinInfo && userId && userInfo && userName) {
      // 初始化
      this.init()
    } else {
      // 跳转到登录页
      uni.navigateTo({url: '/pages/login/login'});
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