#!/bin/bash
# CC 记忆云一键部署脚本

echo "=================================================="
echo "🚀 CC 记忆云同步 - 部署脚本"
echo "=================================================="
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装"
    echo "请先安装: brew install node"
    exit 1
fi

echo "✅ Node.js 版本: $(node --version)"

# 检查 npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装"
    exit 1
fi

echo "✅ npm 版本: $(npm --version)"

# 进入项目目录
cd /Users/linzixi/.openclaw/workspace/cc-memory-api

# 检查环境变量
echo ""
echo "🔐 检查环境变量..."
if [ -z "$CC_SECRET_KEY" ]; then
    echo "⚠️  CC_SECRET_KEY 未设置"
    echo "请先运行: export CC_SECRET_KEY='你的强密码'"
    echo ""
    read -p "是否现在设置? (y/n): " SET_NOW
    if [ "$SET_NOW" = "y" ]; then
        read -p "输入 CC_SECRET_KEY: " SECRET
        export CC_SECRET_KEY="$SECRET"
        echo "export CC_SECRET_KEY='$SECRET'" >> ~/.zshrc
        echo "✅ 已设置并添加到 ~/.zshrc"
    else
        echo "❌ 无法继续，需要 CC_SECRET_KEY"
        exit 1
    fi
else
    echo "✅ CC_SECRET_KEY 已设置"
fi

# 检查 vercel CLI
echo ""
echo "📦 检查 Vercel CLI..."
if ! command -v vercel &> /dev/null; then
    echo "⚠️  Vercel CLI 未安装"
    echo "正在安装..."
    npm install -g vercel
fi
echo "✅ Vercel CLI 已就绪"

# 登录检查
echo ""
echo "🔑 检查 Vercel 登录状态..."
vercel whoami &> /dev/null
if [ $? -ne 0 ]; then
    echo "请先登录 Vercel:"
    vercel login
fi
echo "✅ Vercel 已登录"

# 安装依赖
echo ""
echo "📦 安装项目依赖..."
npm install

# 部署
echo ""
echo "🚀 开始部署..."
echo "=================================================="
vercel --prod

echo ""
echo "=================================================="
echo "✅ 部署完成！"
echo "=================================================="
echo ""
echo "请完成以下步骤："
echo ""
echo "1️⃣  在 Vercel Dashboard 中："
echo "   - 访问 https://vercel.com/dashboard"
echo "   - 找到你的项目"
echo "   - 点击 Storage → Create Database → KV"
echo ""
echo "2️⃣  配置飞书 webhook："
echo "   - 访问 https://open.feishu.cn/app/cli_a9200a4901b85cef/event"
echo "   - 设置 webhook URL: https://你的域名/api/webhook"
echo ""
echo "3️⃣  测试连接："
echo "   cd /Users/linzixi/.openclaw/workspace"
echo "   python3 scripts/cloud_memory.py"
echo ""
echo "=================================================="
