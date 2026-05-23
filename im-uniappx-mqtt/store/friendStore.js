// 简单的好友状态管理
let friendStore = {
    friends: [],
    
    findFriend(id) {
        return this.friends.find(f => f.id === id)
    },
    
    addFriend(friend) {
        this.friends.push(friend)
    },
    
    loadFriend() {
        return Promise.resolve()
    },
    
    clear() {
        this.friends = []
    }
}

export default friendStore
