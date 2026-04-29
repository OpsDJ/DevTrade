# DevTrade 程序开发交易平台

这是一个前后端分离的程序开发交易网站原型：

- 前端：Vue 3 + Vite + Element Plus + TailwindCSS
- 后端：Flask + Flask-CORS
- 角色：管理员、工作者、用户
- 数据：后端使用 `backend/data.json` 本地 JSON 文件存储，后续可替换为 MySQL/PostgreSQL

## 启动后端

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

后端地址：`http://127.0.0.1:5000`

## 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端地址：`http://127.0.0.1:5173`

## 示例账号

密码均为：`123456`

- 管理员：`admin@devtrade.local`
- 工作者：`chen@devtrade.local`
- 用户：`client@devtrade.local`

## 当前功能

- 用户提交程序设计需求
- 管理员查看全部需求并分配给指定 worker
- 工作者查看自己的任务并更新进度、交付说明
- 用户查看自己的需求并确认验收
- 需求搜索、状态筛选、进度记录
