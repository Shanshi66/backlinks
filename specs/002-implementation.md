# 外链跟踪器 - 实施计划

## 概述

本文档基于 [001-mvp-design.md](./001-mvp-design.md) 需求设计文档，制定分阶段实施计划。项目采用 TanStack Start + Cloudflare D1 技术栈，分为 5 个阶段完成。

---

## Phase 1: 基础设施搭建

### 目标

搭建项目基础架构，配置数据库和核心依赖。

### 任务清单

- [ ] 配置 Drizzle ORM
  - 安装 drizzle-orm 和 drizzle-kit
  - 配置 Cloudflare D1 适配器
  - 设置 drizzle.config.ts
- [ ] 创建数据库 Schema
  - backlinks 表（外链表）
  - projects 表（项目表）
  - project_backlinks 表（关联表）
- [ ] 生成并应用数据库迁移
- [ ] 配置 shadcn/ui 组件库
  - 初始化 shadcn/ui
  - 安装基础组件：Button, Input, Dialog, Table, Toast
- [ ] 设置控制台布局框架
  - 创建 Dashboard 布局组件
  - 实现侧边栏骨架
  - 实现 Header 骨架

### 交付物

- 可运行的基础项目结构
- 数据库连接正常
- 基础 UI 布局可访问

---

## Phase 2: 用户认证

### 目标

实现基于环境变量的简单认证系统。

### 任务清单

- [ ] 配置环境变量
  - AUTH_EMAIL
  - AUTH_PASSWORD
  - SESSION_SECRET
- [ ] 实现认证 API
  - POST /api/auth/login - 登录
  - POST /api/auth/logout - 登出
  - GET /api/auth/me - 获取当前用户
- [ ] 实现 Session 管理
  - 使用 cookie-based session
  - 设置合理的过期时间
- [ ] 创建登录页面 (/login)
  - 邮箱输入框
  - 密码输入框
  - 登录按钮
  - 错误提示
- [ ] 实现路由保护
  - 未登录用户重定向到登录页
  - 已登录用户访问登录页重定向到控制台
- [ ] 实现登出功能
  - Header 中的登出按钮
  - 清除 session 并跳转登录页

### 交付物

- 完整的登录/登出流程
- 受保护的控制台路由

---

## Phase 3: 外链库管理

### 目标

实现全局外链库的完整 CRUD 功能。

### 任务清单

- [ ] 实现外链 API
  - GET /api/backlinks - 列表（支持分页、搜索、筛选、排序）
  - POST /api/backlinks - 新增
  - GET /api/backlinks/:id - 详情
  - PUT /api/backlinks/:id - 更新
  - DELETE /api/backlinks/:id - 删除
- [ ] 创建外链库页面 (/dashboard/library)
  - 顶部工具栏（搜索框、新增按钮）
  - 筛选栏（DR、分类、价格范围）
  - 外链表格
  - 分页组件
- [ ] 实现外链表单
  - 使用 TanStack Form
  - 表单验证（URL 格式、必填项等）
  - 新增/编辑复用同一表单
- [ ] 实现删除确认
  - 删除确认弹窗
  - 提示影响范围
- [ ] 实现自动同步（外链 -> 项目）
  - 新增外链时，自动为所有项目创建关联记录
  - 删除外链时，自动删除所有关联记录

### 交付物

- 完整的外链库管理功能
- 搜索、筛选、排序、分页正常工作

---

## Phase 4: 项目管理

### 目标

实现项目的创建、编辑、删除和列表展示。

### 任务清单

- [ ] 实现项目 API
  - GET /api/projects - 项目列表
  - POST /api/projects - 新建项目
  - GET /api/projects/:id - 项目详情
  - PUT /api/projects/:id - 更新项目
  - DELETE /api/projects/:id - 删除项目
- [ ] 更新侧边栏
  - 显示项目列表
  - 新建项目入口
  - 当前项目高亮
- [ ] 实现项目表单
  - 项目名称（必填）
  - 网站域名（可选）
  - 使用弹窗形式
- [ ] 实现删除确认
  - 删除确认弹窗
  - 提示将删除所有跟踪记录
- [ ] 实现自动同步（项目 -> 外链）
  - 新建项目时，自动关联所有现有外链
  - 删除项目时，自动删除所有关联记录

### 交付物

- 完整的项目管理功能
- 侧边栏项目列表动态更新

---

## Phase 5: 外链跟踪

### 目标

实现项目详情页和外链提交状态跟踪功能。

### 任务清单

- [ ] 实现项目外链 API
  - GET /api/projects/:id/backlinks - 获取项目外链列表（支持筛选）
  - GET /api/projects/:id/stats - 获取统计信息
  - PUT /api/projects/:id/backlinks/:backlinkId - 更新外链状态
- [ ] 创建项目详情页 (/dashboard/projects/:id)
  - 顶部信息栏（项目名称、设置、删除）
  - 统计卡片（总计、待提交、已提交、已跳过）
  - 筛选栏（状态、DR、分类、价格）
  - 外链跟踪表格
  - 分页组件
- [ ] 实现状态管理
  - 标记为已提交（记录提交时间）
  - 标记为跳过
  - 撤销（恢复为待提交）
  - 状态变更即时反馈
- [ ] 实现项目设置
  - 编辑项目信息弹窗
  - 删除项目确认弹窗
- [ ] 优化用户体验
  - 操作成功 Toast 提示
  - 加载状态显示
  - 错误处理和提示

### 交付物

- 完整的外链跟踪功能
- 项目详情页正常工作
- 所有功能验收标准达成

---

## 技术注意事项

### 数据库

- 使用 Drizzle ORM 管理 schema 和迁移
- 确保外键约束正确设置 ON DELETE CASCADE
- 为常用查询字段添加索引

### API 设计

- 所有 API 需要认证中间件保护
- 统一的错误响应格式
- 分页使用 limit/offset 模式

### 前端

- 使用 TanStack Query 管理服务端状态
- 使用 TanStack Form 处理表单
- 组件尽量复用（如外链表格、筛选栏）

### 部署

- 配置 wrangler.toml 绑定 D1 数据库
- 使用 Cloudflare Workers 的环境变量功能存储敏感配置

---

## 里程碑检查点

| Phase   | 关键验收点                      |
| ------- | ------------------------------- |
| Phase 1 | 数据库连接成功，布局渲染正常    |
| Phase 2 | 登录/登出流程完整，路由保护生效 |
| Phase 3 | 外链 CRUD 正常，自动同步到项目  |
| Phase 4 | 项目管理正常，自动关联外链      |
| Phase 5 | 状态跟踪正常，统计数据准确      |
