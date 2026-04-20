# Offer 帮选 Web 小程序版

一个面向年轻求职者的多页面 Web 决策工具。

它把“欢迎页 -> 偏好画像 -> Offer 录入 -> 结果分析 -> 进一步追问”拆成了更像小程序的连续流程，让用户不用在一个长页面里同时处理所有信息。

## 当前能力

- 欢迎页介绍价值并支持一键体验示例
- 偏好页生成实时画像和权重预览
- Offer 页支持 2-4 个机会录入、删除、清空、示例数据
- 结果页输出排序、匹配度、维度对比、推荐理由、风险提醒
- 结果页顶部「决策紧迫度」横幅，4 档色块直给结论
- 「换个人来劝你」5 视角 tab：AI / 爸妈 / 对象 / 学长 / 杠精
- 一键生成 3:4 分享卡（Canvas 绘制，含雷达图，可下载 PNG）
- 追问页基于当前分析结果给出规则式回答
- `localStorage` 持久化页面状态和分析结果

## 项目结构

```text
offer-helper/
├── index.html
├── style.css
├── pages/
│   ├── preferences.html
│   ├── offers.html
│   ├── result.html
│   └── qa.html
├── scripts/
│   ├── storage.js
│   ├── state.js
│   ├── copywriting.js
│   ├── scoring.js
│   ├── qa-rules.js
│   ├── shared-ui.js
│   ├── ai-reasoning.js      # 大模型生成推荐理由
│   ├── urgency.js           # 决策紧迫度横幅
│   ├── perspectives.js      # 5 种视角文案（AI/爸妈/对象/学长/杠精）
│   ├── share-card.js        # Canvas 3:4 分享卡
│   └── pages/
│       ├── landing.js
│       ├── preferences.js
│       ├── offers.js
│       ├── result.js
│       └── qa.js
├── PRD.md
├── ALGORITHM.md
├── TESTING.md
└── README.md
```

## 部署

本项目为纯静态站，无需构建流程。把整个 `offer-helper/` 文件夹直接上传到任意静态托管即可：

- **Netlify Drop**：打开 [app.netlify.com/drop](https://app.netlify.com/drop)，把 `offer-helper/` 整个拖进去
- **Vercel**：`vercel offer-helper/` 或在 Dashboard 导入
- **Cloudflare Pages**：新建项目指向包含此文件夹的仓库，构建命令留空，输出目录填 `offer-helper`
- **GitHub Pages**：把该文件夹内容作为仓库根推送到 `gh-pages` 分支

本地预览：

```bash
cd offer-helper
python -m http.server 8000
# 或 npx serve .
```

## 页面说明

### `index.html`

- 欢迎页
- 说明产品价值
- 作为主流程和示例体验入口

### `pages/preferences.html`

- 采集用户偏好
- 实时渲染偏好画像
- 生成权重预览

### `pages/offers.html`

- 录入多个 Offer
- 查看每张卡片完整度
- 管理新增、删除和示例数据

### `pages/result.html`

- 基于偏好和 Offer 生成排序
- 展示维度分数、推荐理由、风险和问题

### `pages/qa.html`

- 提供规则式追问 chips
- 输出更结构化的决策补充建议

## 共享模块说明

### `scripts/storage.js`

- 负责 `localStorage` 读写
- 分离会话数据和分析结果缓存

### `scripts/state.js`

- 定义默认偏好、空 Offer、示例数据
- 负责会话数据标准化和最少 Offer 约束

### `scripts/scoring.js`

- 计算偏好权重
- 计算各 Offer 五个维度分数
- 汇总分析模型、理由、风险和问题

### `scripts/copywriting.js`

- 统一维度文案
- 生成人设标题和偏好摘要

### `scripts/qa-rules.js`

- 定义追问页的问题模板
- 基于当前分析结果生成回答

### `scripts/shared-ui.js`

- 提供转义、权重渲染、列表渲染、跳转和复制等通用能力

## 数据流

1. 偏好页保存 `preferences`
2. Offer 页保存 `offers`
3. 结果页读取会话并生成 `analysis`
4. 追问页读取 `analysis` 继续解释

## 设计目标

- 每页只做一件核心事
- 更强的流程感
- 更贴近移动端卡片式体验
- 不只给分数，还给解释和下一步动作

## 后续可扩展方向

- 保存多次分析历史
- 分享结果卡片
- 增加岗位类型模板
- 接入 AI 提炼 JD 信息
