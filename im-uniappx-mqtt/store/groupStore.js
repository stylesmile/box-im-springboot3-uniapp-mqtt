// 简单的群组状态管理
let groupStore = {
    groups: [],
    
    findGroup(id) {
        return this.groups.find(g => g.id === id)
    },
    
    addGroup(group) {
        this.groups.push(group)
    },
    
    loadGroup() {
        return Promise.resolve()
    },
    
    clear() {
        this.groups = []
    }
}

export default groupStore
