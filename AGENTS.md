# miniprogram-agent（小运助手）

基于 `unibest` 精简初始化的物流业务智能助手微信小程序（仅骨架，不含真实业务逻辑）。

## 技术栈
- 框架：uni-app + Vue 3 + TypeScript（`strict: true`）+ Vite
- UI 组件库：`wot-design-uni`（Wot UI）
- 样式：`UnoCSS` + `@uni-helper/unocss-preset-uni`
- 状态管理：`Pinia` + `pinia-plugin-persistedstate`
- 普通请求：`alova` + `@alova/adapter-uniapp`（`src/http/`）
- 流式对话：自研 `SseParser` + `Utf8StreamDecoder` + `streamChat()`（`src/agent/`，`uni.request` `enableChunked`）
- 路由与自动导入：`@uni-helper/vite-plugin-uni-pages`、`@uni-helper/vite-plugin-uni-manifest`、`@uni-helper/vite-plugin-uni-components`、`unplugin-auto-import`

## 目录结构
```text
miniprogram-agent/
├─ env/                      # .env / .env.development / .env.production
├─ src/
│  ├─ pages/
│  │  ├─ index/index.vue     # 唯一主页面（单屏、无 tabBar、自定义导航）
│  │  └─ login/index.vue     # 微信授权登录占位页
│  ├─ views/home/            # TodayCards.vue（办事卡区）、ChatStream.vue（对话流）
│  ├─ components/
│  │  ├─ layout/             # AgentHeader / BottomDock / ProfileSheet / HistoryDrawer
│  │  ├─ cards/              # ActionCard
│  │  └─ chat/               # MessageBubble / InlineActionCard
│  ├─ sheets/                # TaskSheet（半屏办事面板）、PhotoCheckSheet、FlowProgressBar
│  ├─ agent/                 # protocol.ts / sse-parser.ts / stream.ts / ui-action.ts
│  ├─ config/                # API_BASE_URL 与三个业务小程序 appId
│  ├─ http/                  # alova.ts / interceptors.ts
│  ├─ api/                   # auth.ts / session.ts（占位接口）
│  ├─ store/                 # user / role / cards / flow / chat
│  ├─ composables/           # useChatStream / useVoice
│  ├─ types/                 # 全局类型定义
│  └─ utils/                 # 工具函数
├─ manifest.config.ts        # 小程序配置（当前 appid 占位为 touristappid）
├─ pages.config.ts           # 全局样式与 easycom（无 tabBar）
└─ uno.config.ts             # UnoCSS 配置
```

## 常用命令
```bash
pnpm install                 # 安装依赖
pnpm dev:mp-weixin           # 微信小程序开发构建（监听模式）
pnpm build:mp-weixin         # 微信小程序生产构建，产物输出至 dist/build/mp-weixin
pnpm type-check              # TypeScript 严格类型检查（vue-tsc --noEmit）
pnpm lint                    # ESLint 检查
pnpm lint:fix                # ESLint 自动修复
```

## 核心产品与交互设计规则
1. **单屏无 Tab**：整个小程序只有一个主屏（`pages/index/index`），底部不设 Tab 栏；个人与角色设置收进顶部头像弹出的 `ProfileSheet`，历史会话收进左上角 `HistoryDrawer`。
2. **三区边界清晰**：
   - **办事卡（`TodayCards`）**：只做入口 + 状态提示，不承载办理过程；最多展示 3 张，超出折成「还有 N 件」，办完折成「今天已办 N 件」。
   - **半屏办事面板（`TaskSheet`）**：承载多步办理过程，停在底部交互条上方，不遮挡输入框。
   - **对话（`ChatStream`）**：只负责问答；回答中如需推进业务，附带内联小卡（`InlineActionCard`）打开同一个办事面板。
3. **今日 / 对话两种状态**：
   - `today`：办事卡铺满屏幕，对话收起仅露出最近一句预览。
   - `chat`：发消息或点击预览切入对话，办事卡收成顶部细栏「今天还有 N 件事 ▾」。
4. **单一进行中流程**：同一时间只允许一个 `activeFlow`（`useFlowStore`）。办理中用户发消息时，面板自动收成输入框上方的进度条（`FlowProgressBar`），可随时点回或暂停（灰色进度条）。
5. **重交互跳回原小程序**：凡涉及拍照、定位、扫码、人脸核验、电子签名等重交互环节，不在此小程序重写，通过 `ui_action`（`navigateToMiniProgram`）带上预填数据跳回司机端、送达宝或收货人原小程序。
6. **底部默认语音条，以说为主**：`BottomDock` 默认展示大号「按住说话」语音条（松开发送、上滑取消），左侧按钮切换为文本键盘输入，右侧 `+` 打开拍照/相册。
