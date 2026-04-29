# DevTrade 程序开发交易平台

DevTrade 是一个前后端分离的程序开发需求交易网站原型。用户可以提交程序设计需求，管理员可以把需求派给指定工作者，工作者更新开发进度和交付说明，用户最终确认验收。

## 技术栈

- 前端：Vue 3、Vite、Element Plus、TailwindCSS、Axios
- 后端：Flask、Flask-CORS
- 数据存储：当前使用 `backend/data.json` 本地 JSON 文件，后续可替换为 MySQL、PostgreSQL 或 SQLite
- 架构：前后端分离，前端通过 `/api` 代理访问 Flask API

## 角色权限

| 角色 | 示例账号 | 权限 |
| --- | --- | --- |
| 管理员 | `admin@devtrade.local` | 查看全部需求、分配 worker、查看 worker 管理页、更新项目状态 |
| 工作者 | `chen@devtrade.local` | 查看分配给自己的任务、更新进度、填写交付说明 |
| 用户 | `client@devtrade.local` | 提交需求、查看自己的需求、确认交付验收 |

示例账号密码均为：

```text
123456
```

## 项目结构

```text
DevTrade/
├─ backend/
│  ├─ app.py              # Flask API 服务
│  ├─ requirements.txt    # Python 依赖
│  └─ README.md           # 后端说明
├─ frontend/
│  ├─ src/
│  │  ├─ App.vue          # Vue 主界面
│  │  ├─ api.js           # Axios API 封装
│  │  ├─ main.js          # 前端入口
│  │  └─ style.css        # Tailwind 与全局样式
│  ├─ package.json
│  ├─ vite.config.js
│  ├─ tailwind.config.js
│  └─ postcss.config.js
├─ index.html             # 早期静态原型
├─ app.js                 # 早期静态原型脚本
├─ styles.css             # 早期静态原型样式
└─ README.md
```

## 启动后端

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

后端默认地址：

```text
http://127.0.0.1:5000
```

## 启动前端

```powershell
cd frontend
npm install
npm run dev
```

前端默认地址：

```text
http://127.0.0.1:5173
```

## 当前功能

- 登录入口支持管理员、工作者、用户三类角色
- 用户提交程序设计需求
- 管理员查看全部需求并分配给指定 worker
- 工作者查看自己的任务并更新开发进度
- 工作者填写交付说明和进度记录
- 用户查看自己的需求并确认验收
- 需求搜索、状态筛选、进度条展示
- 管理员查看 worker 技能和当前任务数

## API 概览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/auth/login` | 登录 |
| `GET` | `/api/demands` | 按角色获取需求列表 |
| `POST` | `/api/demands` | 创建需求 |
| `PATCH` | `/api/demands/<id>/assign` | 管理员派单 |
| `PATCH` | `/api/demands/<id>/progress` | 更新开发进度 |
| `PATCH` | `/api/demands/<id>/accept` | 确认验收 |
| `GET` | `/api/demands/<id>/updates` | 获取进度记录 |
| `GET` | `/api/users/workers` | 获取 worker 列表 |

## 验证命令

```powershell
python -m py_compile backend\app.py
cd frontend
npm run build
```

## GitHub 迭代规则

每次功能更新完成后需要执行：

```powershell
git status
git add .
git commit -m "描述本次迭代"
git push
```

当前远程仓库：

```text
https://github.com/OpsDJ/DevTrade
```
