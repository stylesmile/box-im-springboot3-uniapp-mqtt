### node版本
node v16 v18
### 安装依赖
npm install
### 启动项目
用户 hbuilderx打开项目，选择 "运行"，选择 "开发环境-H5"
### nvm使用
```npm
nvm 安装
https://github.com/coreybutler/nvm-windows/releases

nvm 下载 node

如果下载 node 过慢或者安装失败，请更换国内镜像源, 在 nvm 的安装路径下，找到 settings.txt文件，设置node_mirror与npm_mirror为国内镜像地址。下载就飞快了~~
在文件末尾加入：
(window 默认安装路径C:\Users\32398\AppData\Roaming\nvm)
阿里云镜像
bash
node_mirror: https://npmmirror.com/mirrors/node/
npm_mirror: https://npmmirror.com/mirrors/npm/
```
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
