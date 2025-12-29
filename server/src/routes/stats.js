import { Router } from 'express';
import { PageView } from '../models/PageView.js';
import { Blessing } from '../models/Blessing.js';

const router = Router();

/**
 * 获取今天的开始时间（本地时间 00:00:00）
 */
function getTodayStart() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return todayStart;
}

/**
 * POST /api/stats/pageview - 记录页面访问
 */
router.post('/pageview', async (req, res) => {
  try {
    const pageView = new PageView({
      ip: req.ip || req.connection?.remoteAddress || '',
      userAgent: req.headers['user-agent'] || '',
    });
    await pageView.save();

    res.json({ success: true });
  } catch (error) {
    console.error('Error recording page view:', error);
    res.status(500).json({
      error: 'SERVER_ERROR',
      message: '服务器错误',
    });
  }
});

/**
 * GET /api/stats - 获取统计数据
 * 返回：
 * - todayPageViews: 今日页面访问数
 * - todayBlessings: 今日发布祝福数
 * - totalPageViews: 历史累计页面访问数
 * - totalBlessings: 历史累计祝福数
 */
router.get('/', async (req, res) => {
  try {
    const todayStart = getTodayStart();

    // 并行查询所有统计数据
    const [todayPageViews, todayBlessings, totalPageViews, totalBlessings] = await Promise.all([
      // 今日页面访问数
      PageView.countDocuments({ timestamp: { $gte: todayStart } }),
      // 今日祝福数
      Blessing.countDocuments({ timestamp: { $gte: todayStart }, approved: true }),
      // 历史累计页面访问数
      PageView.countDocuments({}),
      // 历史累计祝福数
      Blessing.countDocuments({ approved: true }),
    ]);

    res.json({
      success: true,
      stats: {
        todayPageViews,
        todayBlessings,
        totalPageViews,
        totalBlessings,
        serverTime: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      error: 'SERVER_ERROR',
      message: '服务器错误',
    });
  }
});

/**
 * DELETE /api/stats/blessings/:id - 删除指定祝福
 */
router.delete('/blessings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Blessing.findByIdAndDelete(id);

    if (!result) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: '祝福不存在',
      });
    }

    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('Error deleting blessing:', error);
    res.status(500).json({
      error: 'SERVER_ERROR',
      message: '服务器错误',
    });
  }
});

/**
 * GET /api/stats/dashboard - 数据展示页面
 * 返回一个简单的 HTML 页面展示统计数据
 */
router.get('/dashboard', async (req, res) => {
  try {
    const todayStart = getTodayStart();

    const [todayPageViews, todayBlessings, totalPageViews, totalBlessings, blessings] = await Promise.all([
      PageView.countDocuments({ timestamp: { $gte: todayStart } }),
      Blessing.countDocuments({ timestamp: { $gte: todayStart }, approved: true }),
      PageView.countDocuments({}),
      Blessing.countDocuments({ approved: true }),
      // 获取最新的祝福列表
      Blessing.find({ approved: true })
        .sort({ timestamp: -1 })
        .limit(100)
        .select('text timestamp')
        .lean(),
    ]);

    // 生成祝福列表 HTML
    const blessingsHtml = blessings.map((b, index) => `
      <div class="blessing-item" id="blessing-${b._id}">
        <span class="blessing-index">${index + 1}</span>
        <span class="blessing-text">${b.text}</span>
        <span class="blessing-time">${new Date(b.timestamp).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}</span>
        <button class="delete-btn" onclick="deleteBlessing('${b._id}')">🗑️</button>
      </div>
    `).join('');

    const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>数据统计</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      min-height: 100vh;
      color: #fff;
      padding: 20px;
    }
    
    .container {
      max-width: 900px;
      margin: 0 auto;
    }
    
    h1 {
      text-align: center;
      font-size: 1.4rem;
      margin-bottom: 20px;
      background: linear-gradient(90deg, #f093fb, #f5576c);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      margin-bottom: 20px;
    }
    
    .stat-card {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      padding: 24px;
      text-align: center;
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    
    .stat-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
    }
    
    .stat-card.today {
      border-color: rgba(245, 87, 108, 0.5);
    }
    
    .stat-card.total {
      border-color: rgba(240, 147, 251, 0.5);
    }
    
    .stat-icon {
      font-size: 2.5rem;
      margin-bottom: 10px;
    }
    
    .stat-value {
      font-size: 2.5rem;
      font-weight: bold;
      margin: 10px 0;
      background: linear-gradient(90deg, #fff, #f093fb);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .stat-label {
      font-size: 0.9rem;
      color: rgba(255, 255, 255, 0.7);
    }
    
    .section-title {
      font-size: 1.2rem;
      margin-bottom: 15px;
      padding-left: 10px;
      border-left: 3px solid #f5576c;
    }
    
    .section {
      margin-bottom: 30px;
    }
    
    .server-time {
      text-align: center;
      color: rgba(255, 255, 255, 0.5);
      font-size: 0.85rem;
      margin-top: 20px;
    }
    
    .refresh-btn {
      display: block;
      margin: 20px auto;
      padding: 12px 30px;
      background: linear-gradient(90deg, #f093fb, #f5576c);
      border: none;
      border-radius: 25px;
      color: #fff;
      font-size: 1rem;
      cursor: pointer;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    
    .refresh-btn:hover {
      transform: scale(1.05);
      box-shadow: 0 5px 20px rgba(245, 87, 108, 0.4);
    }
    
    /* 祝福列表样式 */
    .blessings-list {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 15px;
      max-height: 400px;
      overflow-y: auto;
    }
    
    .blessing-item {
      display: flex;
      align-items: center;
      padding: 12px 15px;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 10px;
      margin-bottom: 8px;
      transition: background 0.2s ease;
    }
    
    .blessing-item:hover {
      background: rgba(255, 255, 255, 0.15);
    }
    
    .blessing-index {
      width: 30px;
      height: 30px;
      background: linear-gradient(135deg, #f093fb, #f5576c);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: bold;
      margin-right: 12px;
      flex-shrink: 0;
    }
    
    .blessing-text {
      flex: 1;
      font-size: 1rem;
      word-break: break-all;
    }
    
    .blessing-time {
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.5);
      margin: 0 15px;
      flex-shrink: 0;
    }
    
    .delete-btn {
      background: rgba(255, 87, 87, 0.2);
      border: 1px solid rgba(255, 87, 87, 0.5);
      border-radius: 8px;
      padding: 6px 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 0.9rem;
    }
    
    .delete-btn:hover {
      background: rgba(255, 87, 87, 0.4);
      transform: scale(1.1);
    }
    
    .empty-message {
      text-align: center;
      color: rgba(255, 255, 255, 0.5);
      padding: 40px;
    }
    
    /* 删除确认弹窗 */
    .modal {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }
    
    .modal.show {
      display: flex;
    }
    
    .modal-content {
      background: linear-gradient(135deg, #1a1a2e, #16213e);
      border-radius: 16px;
      padding: 30px;
      text-align: center;
      border: 1px solid rgba(255, 255, 255, 0.1);
      max-width: 400px;
    }
    
    .modal-buttons {
      margin-top: 20px;
      display: flex;
      gap: 15px;
      justify-content: center;
    }
    
    .modal-btn {
      padding: 10px 25px;
      border-radius: 20px;
      border: none;
      cursor: pointer;
      font-size: 1rem;
      transition: transform 0.2s ease;
    }
    
    .modal-btn:hover {
      transform: scale(1.05);
    }
    
    .modal-btn.confirm {
      background: linear-gradient(90deg, #ff5757, #ff8787);
      color: #fff;
    }
    
    .modal-btn.cancel {
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🎉数据统计</h1>
    
    <div class="section">
      <h2 class="section-title">📅 今日统计</h2>
      <div class="stats-grid">
        <div class="stat-card today">
          <div class="stat-icon">👀</div>
          <div class="stat-value">${todayPageViews}</div>
          <div class="stat-label">今日访问人数</div>
        </div>
        <div class="stat-card today">
          <div class="stat-icon">💌</div>
          <div class="stat-value">${todayBlessings}</div>
          <div class="stat-label">今日发布祝福</div>
        </div>
      </div>
    </div>
    
    <div class="section">
      <h2 class="section-title">📊 历史累计</h2>
      <div class="stats-grid">
        <div class="stat-card total">
          <div class="stat-icon">🌍</div>
          <div class="stat-value">${totalPageViews}</div>
          <div class="stat-label">累计访问人数</div>
        </div>
        <div class="stat-card total">
          <div class="stat-icon">🎊</div>
          <div class="stat-value">${totalBlessings}</div>
          <div class="stat-label">累计发布祝福</div>
        </div>
      </div>
    </div>
    
    <div class="section">
      <h2 class="section-title">💬 祝福列表 (最新100条)</h2>
      <div class="blessings-list">
        ${blessings.length > 0 ? blessingsHtml : '<div class="empty-message">暂无祝福数据</div>'}
      </div>
    </div>
    
    <button class="refresh-btn" onclick="location.reload()">🔄 刷新数据</button>
    
    <div class="server-time">
      服务器时间: ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}
    </div>
  </div>
  
  <!-- 删除确认弹窗 -->
  <div class="modal" id="deleteModal">
    <div class="modal-content">
      <h3>⚠️ 确认删除</h3>
      <p style="margin-top: 15px; color: rgba(255,255,255,0.7);">确定要删除这条祝福吗？此操作不可恢复。</p>
      <div class="modal-buttons">
        <button class="modal-btn cancel" onclick="closeModal()">取消</button>
        <button class="modal-btn confirm" onclick="confirmDelete()">确认删除</button>
      </div>
    </div>
  </div>
  
  <script>
    let pendingDeleteId = null;
    
    function deleteBlessing(id) {
      pendingDeleteId = id;
      document.getElementById('deleteModal').classList.add('show');
    }
    
    function closeModal() {
      document.getElementById('deleteModal').classList.remove('show');
      pendingDeleteId = null;
    }
    
    async function confirmDelete() {
      if (!pendingDeleteId) return;
      
      try {
        const response = await fetch('/api/stats/blessings/' + pendingDeleteId, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          // 删除成功，移除元素
          const element = document.getElementById('blessing-' + pendingDeleteId);
          if (element) {
            element.style.opacity = '0';
            element.style.transform = 'translateX(100px)';
            element.style.transition = 'all 0.3s ease';
            setTimeout(() => element.remove(), 300);
          }
          closeModal();
        } else {
          alert('删除失败，请重试');
        }
      } catch (error) {
        console.error('Delete failed:', error);
        alert('删除失败，请检查网络');
      }
    }
    
    // 点击遮罩层关闭弹窗
    document.getElementById('deleteModal').addEventListener('click', function(e) {
      if (e.target === this) closeModal();
    });
  </script>
</body>
</html>
    `;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (error) {
    console.error('Error rendering dashboard:', error);
    res.status(500).send('服务器错误');
  }
});

export default router;
