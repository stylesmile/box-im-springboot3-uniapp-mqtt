// 简单的聊天状态管理
let chatStore = {
    messages: [],
    privateMsgMaxId: 0,
    groupMsgMaxId: 0,
    loadingPrivateMsg: false,
    loadingGroupMsg: false,
    
    setLoadingPrivateMsg(status) {
        this.loadingPrivateMsg = status
    },
    
    setLoadingGroupMsg(status) {
        this.loadingGroupMsg = status
    },
    
    insertMessage(msg) {
        this.messages.push(msg)
    },
    
    resetUnreadCount(info) {
        console.log('resetUnreadCount', info)
    },
    
    readedMessage(info) {
        console.log('readedMessage', info)
    },
    
    updateMessage(info) {
        console.log('updateMessage', info)
    },
    
    openChat(info) {
        console.log('openChat', info)
    },
    
    loadChat() {
        return Promise.resolve()
    },
    
    clear() {
        this.messages = []
    }
}

export default chatStore
