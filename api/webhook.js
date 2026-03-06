// 飞书 Webhook 接收器
// 接收飞书消息并存储到云端记忆

import { kv } from '@vercel/kv';

const APP_ID = process.env.APP_ID || 'cli_a9200a4901b85cef';
const SECRET_KEY = process.env.CC_SECRET_KEY || 'default-key-change-me';

export default async function handler(req, res) {
  // 只允许 POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const data = req.body;
    
    // 1. URL 验证（飞书首次配置时需要）
    if (data.type === 'url_verification') {
      return res.status(200).json({
        challenge: data.challenge
      });
    }
    
    // 2. 处理消息事件
    if (data.event && data.event.type === 'im.message.receive_v1') {
      const event = data.event;
      const message = event.message || {};
      const sender = event.sender || {};
      
      // 提取消息内容
      let text = '';
      try {
        const content = JSON.parse(message.content || '{}');
        text = content.text || '';
      } catch (e) {
        text = message.content || '';
      }
      
      // 构建消息记录
      const msgRecord = {
        id: message.message_id,
        timestamp: new Date().toISOString(),
        chat_id: message.chat_id,
        chat_type: message.chat_type,
        sender_id: sender.sender_id?.user_id,
        sender_name: sender.sender_name || 'Unknown',
        msg_type: message.message_type,
        text: text
      };
      
      // 存储到 KV
      const messages = await kv.get('lark_messages') || [];
      messages.push(msgRecord);
      
      // 只保留最近 1000 条
      if (messages.length > 1000) {
        messages.shift();
      }
      
      await kv.set('lark_messages', messages);
      
      console.log('Received Lark message:', msgRecord);
    }
    
    // 3. 始终返回成功
    return res.status(200).json({ code: 0, msg: 'success' });
    
  } catch (error) {
    console.error('Webhook Error:', error);
    // 飞书要求必须返回 200，否则会一直重试
    return res.status(200).json({ code: 0, msg: 'received' });
  }
}
