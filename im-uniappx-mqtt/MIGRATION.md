# BoxIM UniAppX 迁移说明

## 项目概述

本项目已从传统的 uniapp 迁移到 uni-appx 框架。

## 主要改动

### 1. 配置文件

- `package.json` - 新增，适配 uniappx 项目结构
- `manifest.json` - 更新，添加了 uni-appx 特定配置
- `env.js` - 新增，环境配置文件
- `pages.json` - 更新，简化了配置

### 2. 入口文件

- `main.uts` - 新增，UTS 语言编写的入口文件
- `App.uvue` - 新增，UVUE 格式的根组件
- `store/index.uts` - 新增，基础的 UTS 状态管理

### 3. 页面组件

所有原有的 `.vue` 页面都已转换为 `.uvue` 格式：

- `pages/login/login.uvue` - 登录页面
- `pages/register/register.uvue` - 注册页面
- `pages/chat/chat.uvue` - 聊天列表
- `pages/chat/chat-box.uvue` - 聊天窗口
- `pages/friend/friend.uvue` - 好友列表
- `pages/friend/friend-add.uvue` - 添加好友
- `pages/group/group.uvue` - 群组列表
- `pages/group/group-info.uvue` - 群组信息
- `pages/group/group-edit.uvue` - 群组编辑
- `pages/group/group-invite.uvue` - 邀请成员
- `pages/group/group-member.uvue` - 群组成员
- `pages/mine/mine.uvue` - 个人中心
- `pages/mine/mine-edit.uvue` - 编辑资料
- `pages/mine/mine-password.uvue` - 修改密码
- `pages/common/user-info.uvue` - 用户信息

### 4. 状态管理

- `store/chatStore.js` - 聊天状态管理（保留 JS 格式）
- `store/friendStore.js` - 好友状态管理（保留 JS 格式）
- `store/groupStore.js` - 群组状态管理（保留 JS 格式）
- `store/configStore.js` - 配置状态管理（保留 JS 格式）
- `store/userStore.js` - 用户状态管理（保留 JS 格式）

## 技术说明

### 关于语言选择

- 页面组件使用 `lang="uts"` 和 `.uvue` 格式
- 状态管理保留 `.js` 格式，uni-appx 支持兼容 JavaScript
- 后续可以根据需要逐步将更多文件转换为 UTS 以获得更好的性能

### 功能状态

当前版本实现了基础的 UI 框架和页面结构，部分业务逻辑（如网络请求、MQTT连接等）尚未完整实现，可根据需要逐步完善。

## 开发建议

1. 使用 HBuilderX 3.99+ 版本进行开发
2. 优先使用 UTS 编写性能敏感的代码
3. 对于复杂的逻辑，可以暂时保留 JS 格式逐步迁移
4. 参考官方文档了解 uni-appx 的特性和限制

## 注意事项

- 原项目的 uni_modules/uview-plus 在 uniappx 中可能不兼容
- 一些原生插件需要重新适配 uni-appx
- 建议先在模拟器上测试，再进行真机调试
