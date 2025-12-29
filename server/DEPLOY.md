# 后端部署指南

## 1. 安装依赖

```bash
cd server
npm install
```

## 2. 配置环境变量

复制 `.env.production` 为 `.env` 并修改配置：

```bash
cp .env.production .env
```

编辑 `.env` 文件：
- `MONGODB_URI` - MongoDB 连接URI
- `MOONSHOT_API_KEY` - Kimi AI API Key
- `PORT` - 服务端口（默认3001）
- `CLIENT_ORIGIN` - 前端域名（用于CORS）

## 3. 使用 PM2 部署

### 安装 PM2（全局）
```bash
npm install -g pm2
```

### 启动服务
```bash
npm run pm2:start
# 或
pm2 start ecosystem.config.cjs
```

### 常用命令
```bash
# 查看状态
pm2 status

# 查看日志
npm run pm2:logs
# 或
pm2 logs newyear-server

# 重启服务
npm run pm2:restart

# 停止服务
npm run pm2:stop

# 删除服务
npm run pm2:delete

# 设置开机自启
pm2 startup
pm2 save
```

## 4. Nginx 反向代理配置（可选）

```nginx
server {
    listen 80;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 5. 日志位置

PM2 日志保存在 `./logs/` 目录下：
- `error.log` - 错误日志
- `out.log` - 输出日志
- `combined.log` - 合并日志
