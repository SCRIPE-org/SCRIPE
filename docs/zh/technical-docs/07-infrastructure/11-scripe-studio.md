# SCRIPE Studio

可视化开发者仪表板，提供实时模块管理、代码生成器、开发服务器控制和嵌入式终端。

SCRIPE Studio 是一个功能完整的可视化开发者仪表板，提供实时 Web 界面用于管理模块、运行代码生成器、控制开发服务器、执行数据库操作、管理 Docker 容器等 —— 全部在一个浏览器标签页中完成。

## Studio 架构

Studio 由两个组件组成：引擎（Express + Socket.io + SQLite，端口 4201）处理 API 请求、命令执行和实时流。UI（Next.js，端口 4200）提供 19 个页面，涵盖开发工作流的所有方面。

## 安全模型

纵深防御安全：令牌认证（每次启动生成）、命令白名单验证、集中式输入净化、速率限制（每 IP 200 req/min）、CORS 白名单（仅 localhost）和 URL 验证。

## Studio 功能

- 仪表板 — 健康评分、活动动态、模块统计和系统概览。
- 模块管理器 — 通过可视化界面和实时反馈创建、删除、检查和浏览模块。
- 代码生成器 — 通过表单界面生成事件、规范、验证器、枚举、Hooks、组件和页面。
- 开发服务器 — 一键启动、停止和重启后端和前端服务器。
- 数据库 — 运行迁移、填充数据、检查迁移状态、备份数据库和重置模块。
- Docker — 管理 Docker Compose 服务、查看日志、检查容器健康状态。
- 终端 — 嵌入式终端，支持命令历史、ANSI 输出渲染和 WebSocket 流式传输。
- 配置编辑器 — 查看和编辑 .env、appsettings.json 和 scripe.config.json 中的环境变量。
- 包管理器 — 为前端和后端添加、删除和更新 npm 和 NuGet 包。
- 安全工具 — 生成 JWT/AES 密钥、运行漏洞审计和验证环境完整性。

## Studio CLI 命令

Studio 完全通过 SCRIPE CLI 启动和管理。scripe studio 命令支持开发模式 (--dev)、生产模式、仅构建模式 (studio build)、自定义端口 (--port, --engine-port) 和无头模式 (--no-browser)。

<!-- Studio Control Commands -->
```bash
# Launch Studio in production mode (auto-opens browser)
$ scripe studio

# Launch Studio in developer mode with hot-reloading enabled
$ scripe studio --dev

# Run build engine for Studio (without starting the service)
$ scripe studio build

# Start Studio with custom ports
$ scripe studio --port 4300 --engine-port 4301

# Start Studio without auto-opening the browser (headless mode)
$ scripe studio --no-browser
```

---

## See Also

- [SCRIPE CLI 命令行工具](../../technical-docs/07-infrastructure)
- [概述](../../technical-docs/01-get-started)

