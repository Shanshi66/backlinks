# Instructions

## 需求

平时我会做多个网站，需要不断发外链来提高网站的排名。我自己会维护一个外链库，没新建一个网站，我都会按照这个外链库来发布外链。当网站多了之后，我不清楚每个网站都提交了哪些外链。我想做一个工具来记录每个网站外链发布情况。

这个工具是一个网站，支持以下功能：

- 支持邮箱密码登录，由于只有我一个人在使用，可以通过环境变量注入固定的邮箱密码，验证的时候匹配环境变量中的邮箱密码即可
- 有个全局外链库，可以进行增、删、改、查，每个外链有几个属性：DR、URL、标题、分类、价格、备注等字段
- 每新建一个项目，创建一个外链发布跟踪表，记录每一个全局外链是否提交状态，默认未提交，提交后需要手动更新为提交
- 在全局外链库中新增一个外链，所有项目同步这个外链，初始为未提交

计划有如下几个页面：

1. 认证页面，只需要邮箱密码登录，不需要支持修改密码等操作
2. 控制台页面：左右结构，左边为导航栏，右边为内容区
3. 导航栏有如下几个标签页：
   1. Library：全局外链库
   2. Projects：项目列表，每个项目是一个子标签
4. Library 页面：顶部有一个导航栏，包括标题、搜索框和新增按钮。内容区，首先有一个筛选栏，支持按 DR、分类、价格筛选，然后是一个大表格
5. Project 页面：顶部有一个导航栏，包括标题和删除按钮。内容区，首先是一个优先提交列表，然后是所有待提交列表及筛选栏。

按照这个想法，帮我生成详细的需求和设计文档，放在 @specs/001-mvp-design.md 文件中，输出为中文。

技术栈：

1. tanstack start, react
2. tailwind css
3. shadcn/ui
4. tanstack form
5. tanstack query
6. 数据库：cloudflare d1 + drizzle orm
7. 部署 cloudflare workers

## 制定实施计划

根据需求设计文档 @specs/001-mvp-design.md 制定实施计划，输出为 @specs/002-implementation.md 文件。因为项目比较简单，最多不超过 5 个 phases。

## phase 实现

实现 @specs/002-implementation.md 中的 phase 1

实现 @specs/002-implementation.md 中的 phase 2

实现 @specs/002-implementation.md 中的 phase 3

实现 @specs/002-implementation.md 中的 phase 4

实现 @specs/002-implementation.md 中的 phase 5

## sidebar 优化

使用 shadcn/ui 的 sidebar 优化当前的 dashboard 侧边栏，将 header 内容移到 sidebar 中，用户信息和登出按钮放到 sidebar 下方。使用 Ref mcp 查看 shadcn 文档。

## 删除项目后，侧边栏的项目列表不会自动更新

删除项目后，侧边栏的项目列表不会自动更新

## 新增单元测试

使用 vitest 为所有工具类函数增加单元测试，文档请参考 https://developers.cloudflare.com/workers/testing/

## 增加 priceType 字段

增加 priceType 字段，为枚举类型，包括：Free、Mixed、Paid。需要把这个字段添加到筛选栏中，列表展示也需要这个字段。

## 使用 tanstack form 和 table

使用 tanstack form 和 table 替换目前的 form 和 table 组件，使用 ref mcp 查看文档

## 增加 traffic 字段

在 backlink 数据库中增加 traffic 字段，用于记录外链的流量情况，类型为 integer，默认值为 0。支持排序。显示的时候如果不超过 1000，显示具体数字，如果超过 1000 但不超过 1 million，显示具体数字并添加 K 后缀，如果超过 1 million 但不超过 1 billion，显示具体数字并添加 M 后缀，如果超过 1 billion，显示具体数字并添加 B 后缀。

## 增加 dofollow 字段和 account 字段

增加 dofollow 字段，用于记录外链是否是 dofollow 外链，类型为 boolean，默认值为 false。支持筛选。

增加 account 字段，用于记录是否需要账号才能提交外链，枚举值：required 和 optional。支持筛选。

## category 字段修改类型

backlink schema 中category 字段改为枚举类型，枚举值可以为：Open Source, Dev Tool, AI Tool, Boilerplates, Anything, Directories

## 增加 backlink 导入导出功能

对于 backlink Library， 支持批量导入导出，导入导出格式为 json，在 Add Backlink 按钮旁边新增导入导出按钮。

## 增加 waiting 状态

projectBacklinks 表中的 status 字段增加 waiting 状态，表示外链已经提交了，但是可能还没有被收录，等待验证。

状态流转:

1. 正常:pending -> waiting -> submitted
2. 跳过:pending -> skipped

## 增加 coverage test

使用 ref 查看 vitest 文档，特别是 coverage 相关文档，给目前的代码库增加 coverage test

## 增加 failed 状态

projectBacklinks 表中的 status 字段增加 failed 字段，waiting 之后如果没有被接受，则状态为 failed.

状态流转:

1. 正常:pending -> waiting -> submitted
2. 失败:pending -> waiting -> failed
3. 跳过:pending -> skipped

## project backlinks status 默认只显示 pending 和 waiting

project backlinks status 默认只显示 pending 和 waiting，不显示 submitted、skipped 和 failed 状态。

## fail count 字段

backlinks table 中增加一个 fail_count 字段，用于记录外链失败次数，类型为 integer，默认值为 0。在 Project 页面提交外链时，每失败一次，fail_count 增加 1。在 library 和 Project 页面展示时，显示 fail_count 字段，并且支持排序。
