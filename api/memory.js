// CC 记忆读写 API
// 支持 GET（读取）和 POST（写入）

import { kv } from '@vercel/kv';

const ALLOWED_ORIGINS = [
  'http://localhost',
  'https://open.feishu.cn'
];

export default async function handler(req, res) {
  // CORS 处理
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  // 简单认证（使用 secret key）
  const authHeader = req.headers.authorization;
  const SECRET_KEY = process.env.CC_SECRET_KEY || 'default-key-change-me';
  
  if (authHeader !== `Bearer ${SECRET_KEY}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  try {
    if (req.method === 'GET') {
      // 读取记忆
      const { key = 'memory' } = req.query;
      const data = await kv.get(key);
      
      return res.status(200).json({
        success: true,
        key,
        data: data || {},
        timestamp: new Date().toISOString()
      });
    }
    
    if (req.method === 'POST') {
      // 写入记忆
      const { key = 'memory', data, operation = 'set' } = req.body;
      
      if (operation === 'set') {
        // 完全替换
        await kv.set(key, data);
      } else if (operation === 'patch') {
        // 合并更新
        const existing = await kv.get(key) || {};
        const merged = { ...existing, ...data };
        await kv.set(key, merged);
      } else if (operation === 'push') {
        // 添加到数组
        const existing = await kv.get(key) || [];
        existing.push(data);
        await kv.set(key, existing);
      }
      
      return res.status(200).json({
        success: true,
        key,
        operation,
        timestamp: new Date().toISOString()
      });
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error) {
    console.error('Memory API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
