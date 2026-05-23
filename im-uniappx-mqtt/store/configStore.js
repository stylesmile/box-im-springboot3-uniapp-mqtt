// 简单的配置状态管理
let configStore = {
    config: {},
    
    loadConfig() {
        return Promise.resolve()
    },
    
    clear() {
        this.config = {}
    }
}

export default configStore
