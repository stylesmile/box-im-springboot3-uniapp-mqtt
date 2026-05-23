// 简单的用户状态管理
let userStore = {
    userInfo: null,
    
    loadUser() {
        return Promise.resolve()
    },
    
    setUserInfo(info) {
        this.userInfo = info
    },
    
    clear() {
        this.userInfo = null
    }
}

export default userStore
