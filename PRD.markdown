## 项目名称: **新年祝福互动网页**

---

## 1. 项目概述

### 1.1 项目背景
为即将到来的2025年公历新年(元旦)创建一个富有仪式感和互动性的网页应用,让用户能够通过倒计时、发送祝福、观赏特效等方式参与到跨年庆祝中。

### 1.2 目标用户
- **主要用户**: 18-35岁的年轻群体,喜欢社交分享和节日仪式感
- **次要用户**: 企业/组织用于年会或团队活动的互动展示

### 1.3 使用场景
- 个人在跨年夜独自或与家人朋友一起观看
- 公司年会的大屏幕互动展示
- 社交媒体分享(截图/录屏)

### 1.4 项目目标
- **参与度**: 用户平均停留时间 > 3分钟
- **互动率**: 至少50%的访问用户会发送祝福
- **分享率**: 至少20%的用户会截图/分享
- **体验评分**: 用户满意度 > 4.0/5.0

---

## 2. 功能需求

### 2.1 核心功能(P0 - 必须实现)

#### 2.1.1 倒计时功能
**功能描述**: 实时显示距离2025年1月1日 00:00:00的精确倒计时

**详细规格**:
- **时区处理**: 自动检测用户本地时区(使用 JavaScript `Intl.DateTimeFormat`)
- **显示格式**: 天:时:分:秒,数字采用大字号显示
- **粒子特效系统**:
  - **环境粒子**: 全程显示金色星点粒子缓慢飘动(50-100个)
  - **最后60秒**: 粒子数量增加到200个,速度加快1.5倍
  - **最后10秒**: 粒子爆发式增长到500个,围绕倒计时数字旋转
  - **倒计时归零**: 粒子从中心爆炸式散开,形成烟花效果
- **数字动画效果**:
  - 每秒数字切换时有翻牌动画
  - 最后60秒: 数字颜色从白色渐变为金色
  - 最后10秒: 数字放大1.2倍并添加脉动效果
  - 倒计时归零: 触发庆祝动画(见2.2.1)

**技术实现**:
- 使用 Canvas 2D API 绘制粒子系统
- 粒子对象池复用,避免频繁创建销毁
- requestAnimationFrame 控制60fps渲染

**边界情况**:
- 已过新年: 显示"新年快乐"+ 已过时间,粒子转为静态飘落
- 用户修改系统时间: 按修改后的时间计算

#### 2.1.2 祝福发送与展示
**功能描述**: 用户可输入祝福语并实时展示在页面上

**输入方式**:
- 文本输入框(最多50个字符)
- 预设快捷祝福按钮(5-8个常用祝福语)
- 支持emoji表情

**展示规则**:
- **位置**: 随机分布在页面中心区域(避开倒计时数字)
- **生命周期**: 
  - 0-1秒: 淡入+从小到大(scale 0.5 → 1.2)
  - 1-8秒: 保持显示,轻微漂浮(上下5px)
  - 8-10秒: 淡出+缩小(scale 1.2 → 0.5)
- **样式**: 
  - 字体大小: 24-36px随机
  - 颜色: 金色/红色/白色随机
  - 阴影发光效果
- **数量限制**: 页面同时最多显示20条祝福,超出则移除最早的

**数据持久化**:
- 前端提交到后端API: `POST /api/blessings`
- 后端使用 Node.js + Express 实现
- **AI内容审核**: 使用 Kimi API 对祝福内容进行安全审核
  - 检测敏感词、暴力、色情、政治敏感等内容
  - 审核通过后存储到数据库
  - 审核失败返回友好提示:"您的祝福内容包含不当信息,请修改后重试"
- 数据库使用 MongoDB 存储祝福历史
- 每隔 10s 从数据库中获取 20 条祝福,并展示在页面上

#### 2.1.3 背景氛围渲染
**功能描述**: 背景随倒计时进度动态变化

**阶段划分**:
- **1小时以上**: 深蓝紫渐变(#1a1a2e → #16213e)
- **1小时-10分钟**: 渐变加入暖色(#0f3460 → #533483)
- **10分钟-1分钟**: 暖色增强(#e94560 → #d32f2f)
- **最后1分钟**: 金色主导(#ffd700 → #ff9800),边缘闪烁

**动画细节**:
- 渐变角度缓慢旋转(360度/60秒)
- 最后10秒添加光点粒子(纯CSS实现,避免性能问题)

### 2.2 增强功能(P1 - 优先实现)

#### 2.2.1 新年庆祝特效
**触发条件**: 倒计时归零时

**特效内容**:
- **文字爆炸**: "2025 新年快乐!"从中心爆炸式展开
- **彩带动画**: 彩色纸屑从顶部飘落(CSS动画)
- **祝福汇聚**: 之前的祝福语从四周飞向中心汇聚

**持续时间**: 10秒后自动淡出,返回静态"新年快乐"页面

#### 2.2.2 互动彩蛋
- **点击倒计时数字**: 数字旋转360度+发出"叮"的音效
- **点击祝福语**: 祝福语放大爆炸成星星粒子
- **长按背景**: 出现隐藏祝福语"愿你新年心想事成"

### 2.3 可选功能(P2 - 时间允许时实现)

- **背景音乐**: 新年主题轻音乐(用户可开关)
- **截图分享**: 一键生成带祝福的精美截图
- **历史回顾**: 查看过去1小时内的所有祝福记录
- **主题切换**: 中国风/现代风/简约风三种皮肤

---

## 3. 设计规范

### 3.1 视觉风格
- **主色调**: 金色(#FFD700)+ 深红(#D32F2F)+ 纯白(#FFFFFF)
- **字体**: 
  - 中文: 思源黑体 / PingFang SC
  - 数字: Roboto Mono(等宽字体)
- **圆角**: 统一使用12px圆角
- **阴影**: `box-shadow: 0 4px 20px rgba(255,215,0,0.3)`

### 3.2 布局结构
```
+----------------------------------+
|          [Logo/标题]              |
|                                  |
|        [倒计时数字区]             |
|      天:时:分:秒                  |
|                                  |
|   [祝福语漂浮区 - 随机分布]       |
|                                  |
|  [输入框]  [发送按钮]            |
|  [快捷祝福按钮组]                |
+----------------------------------+
```

### 3.3 响应式适配
- **桌面端(>1024px)**: 倒计时数字120px,祝福语36px
- **平板端(768-1024px)**: 倒计时数字80px,祝福语28px
- **手机端(<768px)**: 倒计时数字60px,祝福语20px,输入框全宽

### 3.4 动画性能要求
- 所有动画使用 `transform` 和 `opacity`,避免触发重排
- 帧率保持 ≥ 30fps
- 使用 `will-change` 优化关键动画元素

---

## 4. 技术实现方案

### 4.1 技术栈
**前端**:
- **框架**: React (使用 Hooks)
- **样式**: Tailwind CSS + 自定义CSS动画
- **状态管理**: React useState/useEffect
- **时间处理**: 原生 JavaScript Date API
- **粒子系统**: Canvas 2D API
- **实时通信**: Socket.io Client

**后端**:
- **运行环境**: Node.js (v18+)
- **Web框架**: Express.js
- **数据库**: MongoDB (使用 Mongoose ODM)
- **实时通信**: Socket.io Server
- **AI审核**: Moonshot Kimi API (moonshot-v1-8k)
- **安全**: Helmet.js, express-rate-limit (防止刷屏)
- **环境变量**: dotenv

### 4.2 关键技术点

#### 4.2.1 粒子系统实现 (Canvas)
```javascript
class ParticleSystem {
  constructor(canvas, maxParticles = 100) {
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.maxParticles = maxParticles;
  }

  createParticle() {
    return {
      x: Math.random() * this.ctx.canvas.width,
      y: Math.random() * this.ctx.canvas.height,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      size: Math.random() * 3 + 1,
      opacity: Math.random() * 0.5 + 0.5,
      color: ['#FFD700', '#FFA500', '#FFFFFF'][Math.floor(Math.random() * 3)]
    };
  }

  update() {
    // 更新粒子位置
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      // 边界回弹
      if (p.x < 0 || p.x > this.ctx.canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > this.ctx.canvas.height) p.vy *= -1;
    });
    
    // 补充粒子
    while (this.particles.length < this.maxParticles) {
      this.particles.push(this.createParticle());
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
    this.particles.forEach(p => {
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.opacity;
      this.ctx.fill();
    });
    this.ctx.globalAlpha = 1;
  }
}
```

#### 4.2.2 倒计时计算
```javascript
const calculateTimeLeft = () => {
  const now = new Date();
  const newYear = new Date('2025-01-01T00:00:00');
  const diff = newYear - now;
  
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    total: diff
  };
};
```

#### 4.2.3 祝福提交与审核流程
**前端代码**:
```javascript
const submitBlessing = async (text) => {
  try {
    const response = await fetch('/api/blessings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      if (data.error === 'CONTENT_REJECTED') {
        alert('您的祝福内容包含不当信息,请修改后重试');
      } else {
        alert('发送失败,请稍后重试');
      }
      return;
    }
    
    // 成功提示
    showToast('祝福已发送!');
  } catch (error) {
    console.error('提交失败:', error);
    alert('网络错误,请检查连接');
  }
};
```

**后端代码** (Node.js + Express):
```javascript
// server.js
const express = require('express');
const mongoose = require('mongoose');
const OpenAI = require('openai');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const socketIO = require('socket.io');

const app = express();
const client = new OpenAI({
  apiKey: process.env.MOONSHOT_API_KEY,
  baseURL: "https://api.moonshot.cn/v1",
});

// 中间件
app.use(helmet());
app.use(express.json());

// 限流: 每个IP每分钟最多5条祝福
const blessingLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'RATE_LIMIT', message: '发送太频繁,请稍后再试' }
});

// 数据模型
const Blessing = mongoose.model('Blessing', {
  text: String,
  timestamp: { type: Date, default: Date.now },
  ip: String,
  approved: { type: Boolean, default: false }
});

// AI内容审核函数
async function moderateContent(text) {
  const completion = await client.chat.completions.create({
    model: 'moonshot-v1-8k',
    max_tokens: 200,
    messages: [{
      role: 'user',
      content: `请审核以下新年祝福内容是否安全,检测是否包含:
1. 暴力、血腥、恐怖内容
2. 色情、低俗内容
3. 政治敏感、歧视性内容
4. 辱骂、人身攻击
5. 广告、营销信息
6. 其他不当内容

祝福内容: "${text}"

请只回复 "APPROVED" 或 "REJECTED",不要有其他内容。`
    }]
  });

  const result = completion.choices[0].message.content.trim();
  return result === 'APPROVED';
}

// 提交祝福API
app.post('/api/blessings', blessingLimiter, async (req, res) => {
  try {
    const { text } = req.body;
    
    // 验证输入
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'EMPTY_CONTENT', message: '请输入祝福内容' });
    }
    
    if (text.length > 50) {
      return res.status(400).json({ error: 'TOO_LONG', message: '祝福内容不能超过50个字符' });
    }
    
    // AI审核
    const isApproved = await moderateContent(text);
    
    if (!isApproved) {
      return res.status(400).json({ 
        error: 'CONTENT_REJECTED', 
        message: '您的祝福内容包含不当信息,请修改后重试' 
      });
    }
    
    // 保存到数据库
    const blessing = new Blessing({
      text: text.trim(),
      ip: req.ip,
      approved: true
    });
    
    await blessing.save();
    
    // 通过WebSocket广播给所有客户端
    io.emit('new-blessing', {
      id: blessing._id,
      text: blessing.text,
      timestamp: blessing.timestamp
    });
    
    res.json({ success: true, blessing });
  } catch (error) {
    console.error('处理祝福失败:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: '服务器错误' });
  }
});

// 获取最近祝福列表
app.get('/api/blessings', async (req, res) => {
  try {
    const blessings = await Blessing
      .find({ approved: true })
      .sort({ timestamp: -1 })
      .limit(100);
    res.json({ blessings });
  } catch (error) {
    res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

// WebSocket连接
const server = app.listen(3000);
const io = socketIO(server, {
  cors: { origin: '*' }
});

io.on('connection', (socket) => {
  console.log('客户端连接:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('客户端断开:', socket.id);
  });
});

// 连接数据库
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB已连接'))
  .catch(err => console.error('MongoDB连接失败:', err));
```

#### 4.2.4 前端实时接收祝福 (WebSocket)
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000');

useEffect(() => {
  // 监听新祝福
  socket.on('new-blessing', (blessing) => {
    addBlessingToDisplay(blessing);
  });

  // 页面加载时获取历史祝福
  fetch('/api/blessings')
    .then(res => res.json())
    .then(data => {
      data.blessings.forEach(b => addBlessingToDisplay(b));
    });

  return () => socket.disconnect();
}, []);
```

### 4.3 数据结构

**前端状态**:
```javascript
// 祝福对象
interface Blessing {
  id: string;          // MongoDB _id
  text: string;        // 祝福内容
  timestamp: Date;     // 创建时间
  position?: {x, y};   // 前端生成的显示位置
  color?: string;      // 前端生成的文字颜色
  size?: number;       // 前端生成的字体大小
}
```

**后端数据库 Schema (MongoDB)**:
```javascript
{
  text: String,           // 祝福内容
  timestamp: Date,        // 创建时间
  ip: String,            // 用户IP(用于限流)
  approved: Boolean,     // 是否通过审核
  moderationReason: String // 审核失败原因(可选)
}
```

**API接口规范**:
```javascript
// POST /api/blessings - 提交祝福
Request: { text: string }
Response: 
  - 成功: { success: true, blessing: Blessing }
  - 失败: { error: string, message: string }

// GET /api/blessings - 获取祝福列表
Response: { blessings: Blessing[] }

// WebSocket事件
Event: 'new-blessing'
Payload: Blessing
```

---

## 5. 用户体验要求

### 5.1 加载体验
- 首屏加载时间 < 2秒
- 显示加载动画(金色旋转光环)

### 5.2 交互反馈
- 所有按钮点击有视觉反馈(缩放/变色)
- 发送祝福后显示成功提示(Toast)
- 输入框聚焦时有边框高亮

### 5.3 错误处理
- 输入空白祝福时提示"请输入祝福内容"
- 网络错误时显示"加载失败,请刷新页面"
- 不支持的浏览器显示兼容性提示

### 5.4 无障碍支持
- 倒计时数字添加 `aria-label` 描述
- 输入框添加 `placeholder` 提示
- 支持键盘操作(Enter发送祝福)

---

## 6. 测试要点

### 6.1 功能测试
- [ ] 倒计时在不同时区下准确显示
- [ ] 粒子系统在不同阶段正确渲染(数量/速度变化)
- [ ] 祝福语能正常提交到后端API
- [ ] AI审核能正确识别不当内容
- [ ] 通过审核的祝福实时显示在所有客户端
- [ ] 达到20条祝福后自动清理旧祝福
- [ ] 倒计时归零触发庆祝动画+粒子爆炸
- [ ] WebSocket实时推送新祝福
- [ ] 限流机制生效(1分钟最多5条)

### 6.2 兼容性测试
- [ ] Chrome/Edge 最近2个版本
- [ ] Firefox 最近2个版本
- [ ] Safari 最近2个版本
- [ ] iOS Safari / Android Chrome

### 6.3 性能测试
- [ ] 页面持续运行1小时无卡顿
- [ ] 500个粒子同时渲染时帧率 > 30fps
- [ ] 50条祝福同时显示时帧率 > 30fps
- [ ] Canvas粒子系统内存占用 < 50MB
- [ ] 后端API响应时间 < 500ms (含AI审核)
- [ ] WebSocket连接稳定,1000个并发无断连

### 6.4 边界测试
- [ ] 输入超长文本(>50字符)自动截断
- [ ] 快速连续点击发送按钮
- [ ] 系统时间已过新年
- [ ] 极端屏幕尺寸(320px / 4K)

---

## 7. 项目里程碑

### Phase 1: MVP (3天)
- 基础倒计时功能
- 祝福输入和展示
- 简单背景动画

### Phase 2: 增强 (2天)
- 新年特效
- 互动彩蛋
- 性能优化

### Phase 3: 完善 (1天)
- 响应式适配
- 错误处理
- 测试修复

---

## 8. 风险与限制

### 8.1 技术限制
- 音频需要用户手势触发(浏览器限制)
- 不支持 localStorage(需用 window.storage)

### 8.2 潜在风险
- **性能风险**: 大量动画可能导致低端设备卡顿
  - **缓解方案**: 检测设备性能,低端设备减少粒子数量
- **时区风险**: 用户修改系统时间导致倒计时异常
  - **缓解方案**: 添加时间合理性校验
- **内容风险**: 用户发送不当祝福内容
  - **缓解方案**: 暂不实施审核(仅为演示项目)

---

## 9. 成功指标

### 9.1 定量指标
- 平均停留时间 > 3分钟
- 祝福发送率 > 50%
- 页面性能评分(Lighthouse) > 85

### 9.2 定性指标
- 用户反馈"有趣"、"漂亮"、"有仪式感"
- 愿意分享给朋友

---

## 10. 后续迭代方向

### V2.0 潜在功能
- 多语言支持(中/英/日)
- 农历新年(春节)主题切换
- 用户自定义背景图片上传
- 社交平台一键分享
- 历史祝福数据可视化
- 管理后台:
  - 查看实时统计(总祝福数/审核通过率/活跃用户数)
  - 手动审核被拒绝的祝福
  - 封禁恶意IP
  - 导出祝福数据
- 粒子特效进阶:
  - 3D粒子系统(Three.js)
  - 用户可自定义粒子颜色/形状
  - 烟花轨迹更真实的物理模拟

---

## 11. 附录

### A. 参考资料
- [CSS动画最佳实践](https://web.dev/animations/)
- [React性能优化指南](https://react.dev/learn/render-and-commit)
- [Canvas粒子系统教程](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial)
- [Socket.io官方文档](https://socket.io/docs/v4/)
- [Moonshot AI (Kimi) 文档](https://platform.moonshot.cn/docs/)
- [Express.js安全最佳实践](https://expressjs.com/en/advanced/best-practice-security.html)

### B. 预设祝福语库
1. 新年快乐,万事如意!
2. 2025,一起向未来!
3. 祝你心想事成,步步高升!
4. 新的一年,平安喜乐!
5. 愿所有美好如期而至!
6. 新年新气象,龙马精神!
7. 幸福安康,阖家欢乐!
8. 乘风破浪,未来可期!

### C. 后端依赖包清单
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "openai": "^4.0.0",
    "socket.io": "^4.6.0",
    "helmet": "^7.1.0",
    "express-rate-limit": "^7.1.0",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

### D. 前端依赖包清单
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "socket.io-client": "^4.6.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.3.0"
  }
}
```

### E. AI审核Prompt优化建议
为提高审核准确率,可以在Prompt中添加:
- 提供正面/负面示例
- 明确边界情况处理(如"新年暴富"不算暴力)
- 要求返回JSON格式:`{"approved": true/false, "reason": "..."}`
- 针对误判案例持续优化Prompt# 产品需求文档 (PRD)
