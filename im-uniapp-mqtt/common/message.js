import store from "../store";
import * as enums from "./enums";
import http from "./request";

let constant_box_target_friend = "friend_";
let constant_box_target_group = "group_";

export function handlePrivateMessage(msg) {
    // let msg = {
    //     id: 0,
    //     fileId: file.uid,
    //     sendId: this.mine.id,
    //     content: JSON.stringify(data),
    //     sendTime: new Date().getTime(),
    //     selfSend: true,
    //     type: this.$enums.MESSAGE_TYPE.IMAGE,
    //     loadStatus: "loading",
    //     status: this.$enums.MESSAGE_STATUS.UNSEND
    // }
    // 标记这条消息是不是自己发的
    msg.selfSend = msg.sendId == store.state.userStore.userInfo.id;
    // 好友id
    let friendId = msg.data.selfSend ? msg.data.recvId : msg.data.sendId;
    let messageType = msg.data.type;
    // 消息已读处理
    if (messageType == enums.MESSAGE_TYPE.READED) {
        if (msg.data.selfSend) {
            // 我已读对方的消息，清空已读数量
            let chatInfo = {
                type: 'PRIVATE',
                targetId: friendId
            }
            store.commit("resetUnreadCount", chatInfo)
        } else {
            // 对方已读我的消息，修改消息状态为已读
            store.commit("readedMessage", {
                friendId: friendId
            })
        }
        return;
    }
    loadFriendInfo(friendId).then((friend) => {
        insertPrivateMessage(friend, msg.data);
    })

}

export function handleGroupMessage(msg) {
    // 标记这条消息是不是自己发的
    msg.selfSend = msg.data.sendId == store.state.userStore.userInfo.id;
    let groupId = msg.data.groupId;
    // 消息已读处理
    if (msg.data.type === enums.MESSAGE_TYPE.READED) {
        // 我已读对方的消息，清空已读数量
        let chatInfo = {
            type: 'GROUP',
            targetId: constant_box_target_group + groupId
        }
        store.commit("resetUnreadCount", chatInfo)
        return;
    }
    loadGroupInfo(groupId).then((group) => {
        insertGroupMessage(group, msg.data);
    })
}

export function insertPrivateMessage(friend, msg) {
    // webrtc 信令
    if (msg.type >= enums.MESSAGE_TYPE.RTC_CALL &&
        msg.type <= enums.MESSAGE_TYPE.RTC_CANDIDATE) {
    }

    let chatInfo = {
        type: 'PRIVATE',
        targetId: constant_box_target_friend + friend.id,
        showName: friend.nickName,
        headImage: friend.headImage
    };
    // 打开会话
    store.commit("openChat", chatInfo);
    // 插入消息
    store.commit("insertMessage", msg);
    // 播放提示音
    !msg.selfSend && playAudioTip();
}

export function insertGroupMessage(group, msg) {
    let chatInfo = {
        type: 'GROUP',
        targetId: constant_box_target_group + group.id,
        showName: group.remark,
        headImage: group.headImageThumb
    };
    // 打开会话
    store.commit("openChat", chatInfo);
    // 插入消息
    store.commit("insertMessage", msg);
    // 播放提示音
    !msg.selfSend && playAudioTip();
}

export function loadFriendInfo(friendId) {
    if (typeof friendId === "string") {
        friendId = friendId.replace(constant_box_target_friend + "");
    }
    return new Promise((resolve, reject) => {
        let friend = store.state.friendStore.friends.find((f) => f.id === friendId);
        if (friend) {
            resolve(friend);
        } else {
            http({
                url: `/friend/find/${friendId}`,
                method: 'get'
            }).then((friend) => {
                store.commit("addFriend", friend);
                resolve(friend)
            })
        }
    });
}

export function loadGroupInfo(groupId) {
    return new Promise((resolve, reject) => {
        let group = store.state.groupStore.groups.find((f) => f.id === groupId);
        if (group) {
            resolve(group);
        } else {
            http({
                url: `/group/find/${groupId}`,
                method: 'get'
            }).then((friend) => {
                store.commit("addGroup", friend);
                resolve(friend)
            })
        }
    });
}

export function playAudioTip() {
    let audio = new Audio();
    let audioUrl = '../static/audio/tip.wav';
    audio.src = audioUrl;
    audio.play();
}