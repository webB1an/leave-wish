# 🎉 新年祝福互动网页

一个富有仪式感和互动性的新年祝福网页应用，让用户能够通过倒计时、发送祝福、观赏特效等方式参与跨年庆祝。

## ✨ 功能特性

### 核心功能
- **实时倒计时** - 精确显示距离新年的时间，支持自动时区检测
- **粒子特效系统** - 基于 Canvas 的动态粒子效果，随倒计时阶段变化
- **祝福发送与展示** - 用户可输入祝福语并实时展示在页面上
- **动态背景** - 背景颜色随倒计时进度动态变化

### 增强功能
- **新年庆祝特效** - 倒计时归零时触发烟花、彩带等庆祝动画
- **互动彩蛋** - 点击倒计时数字、祝福语等触发趣味动画
- **AI 内容审核** - 基于 Kimi API 的智能祝福内容审核

## 📁 项目结构

```
NewYear/
├── client/          # React 前端应用（Web端）
├── server/          # Node.js 后端服务
├── wechat/          # uni-app 微信小程序
├── source/          # 资源文件
└── PRD.markdown     # 产品需求文档
```

## 🛠️ 技术栈

### 前端 (Web)
- **React** + Hooks
- **Tailwind CSS** + 自定义 CSS 动画
- **Canvas 2D API** - 粒子系统
- **Socket.io Client** - 实时通信

### 后端
- **Node.js** (v18+)
- **Express.js** - Web 框架
- **MongoDB** + Mongoose - 数据存储
- **Socket.io Server** - 实时推送
- **Moonshot Kimi API** - AI 内容审核

### 微信小程序
- **uni-app** - 跨平台框架
- **Vue 3** + Pinia 状态管理
- **lunar-typescript** - 农历支持

## 🚀 快速开始

### 前置要求
- Node.js v18+
- MongoDB 数据库
- Moonshot API Key（可选，用于内容审核）

### 安装与运行

#### 1. 克隆项目
```bash
git clone <repository-url>
cd NewYear
```

#### 2. 启动后端服务
```bash
cd server
npm install
cp .env.example .env  # 配置环境变量
npm run dev
```

#### 3. 启动前端应用
```bash
cd client
npm install
npm run dev
```

#### 4. 微信小程序开发
```bash
cd wechat
npm install
npm run dev:mp-weixin
```
然后使用微信开发者工具导入 `dist/dev/mp-weixin` 目录

## ⚙️ 环境变量配置

### 后端 (.env)
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/new-year
MOONSHOT_API_KEY=your_api_key_here
```

### 前端 (.env.development)
```env
VITE_API_BASE_URL=http://localhost:3000
```

## 📱 支持平台

| 平台 | 状态 |
|------|------|
| Web (Chrome/Edge/Firefox/Safari) | ✅ |
| 移动端 H5 | ✅ |
| 微信小程序 | ✅ |
| 支付宝小程序 | ⏳ |
| 抖音小程序 | ⏳ |

## 🎨 设计规范

- **主色调**: 金色 `#FFD700` + 深红 `#D32F2F` + 纯白 `#FFFFFF`
- **字体**: 思源黑体 / PingFang SC, Roboto Mono (数字)
- **响应式**: 完整适配桌面端、平板端、手机端

## 📝 API 接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/blessings` | 提交祝福 |
| GET | `/api/blessings` | 获取祝福列表 |

WebSocket 事件：`new-blessing` - 实时推送新祝福

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 License

MIT License
