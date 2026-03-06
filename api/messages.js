// 查询飞书消息历史
// 供本地 CC 调用，获取最新消息

import { kv } from '@vercel/kv';

const SECRET_KEY = process.env.CC_SECRET_KEY || 'default-key-change-me';

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  // 认证
  const authHeader = req.headers.authorization;
  if (authHeader !== `Bearer ${SECRET_KEY}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  try {
    const { since, limit = 50 } = req.query;
    
    let messages = await kv.get('lark_messages') || [];
    
    // 按时间过滤
    if (since) {
      messages = messages.filter(m => m.timestamp > since);
    }
    
    // 限制数量
    messages = messages.slice(-limit);
    
    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Query Error:', error);
    return res.status(500).json({ error: error.message });
  }
}
