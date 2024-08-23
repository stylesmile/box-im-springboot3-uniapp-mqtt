### node版本
node v16
### 安装依赖
npm install
### 启动项目
用户 hbuilderx打开项目，选择 "运行"，选择 "开发环境-H5"
### 环境配置
package.json中
```hbulderx.config.json
"dev-h5": {
    "title": "开发环境-H5",
    "browser": "chrome",
    "env": {
        "UNI_PLATFORM": "h5",
        "BASE_URL": "127.0.0.1:8888/api", // 后端接口地址
        "WS_URL": "ws://127.0.0.1:8878/im" // websocket地址
    }
},
```
