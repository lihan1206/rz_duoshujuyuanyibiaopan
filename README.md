# 多数据源仪表盘构建平台 (BI Dashboard Platform)

这是一个现代化、功能齐全的商业智能 (BI) 仪表盘构建平台。支持从 MySQL、API 等多种数据源获取数据，并集成为可视化的动态仪表盘。项目完全容器化，追求极致的工程质量与视觉体验。

## 🛠 技术栈
- **Frontend**: React + Ant Design + Tailwind CSS + ECharts
- **Backend**: Python FastAPI + SQLAlchemy + MySQL
- **Database**: MySQL 8.0
- **Cache**: Redis 7
- **Deployment**: Docker Compose

## 🚀 启动指南 (How to Run)
1. 确保已安装并启动 **Docker Desktop**。
2. 在项目根目录执行以下命令：
   ```bash
   docker compose up --build
   ```
3. 等待容器启动完成。首次启动时，后端会自动初始化数据库表并填充演示数据。

## 🔗 服务地址 (Services)
- **前端页面 (Frontend)**: [http://localhost:3000](http://localhost:3000)
- **后端 API 文档 (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **数据库 (MySQL)**: `localhost:3306` (用户: `root` / 密码: `root`)

## 🧪 测试账号
- **管理员 (Admin)**: `admin` / `123456` (演示数据已默认填充)

## ✨ 核心特性
1. **多数据源集成**: 支持 MySQL 数据库与外部 Rest API。
2. **动态查询引擎**: 支持真实 SQL 查询与 API JSON 数据解析。
3. **响应式仪表盘**: 基于 Ant Design 的现代 UI，支持图表自适应。
4. **演示数据填充**: 开箱即用，内置演示仪表盘与数据源。
5. **删除操作确认**: 关键删除操作配合 UI 确认弹窗，确保数据安全。

---

## 🐳 Docker 镜像源配置
本项目已在 Dockerfile 中配置 **npm 镜像加速**，确保在国内网络环境下也能快速构建。
