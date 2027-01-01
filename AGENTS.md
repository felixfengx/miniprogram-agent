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
│  ├─ views/home/            # ChatStream.vue（统一滚动流：今日清单 + 对话消息）
│  ├─ components/
│  │  ├─ layout/             # AgentHeader / BottomDock / ProfileSheet / HistoryDrawer
│  │  ├─ cards/              # TodayChecklist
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
1. **单屏无 Tab**：整个小程序只有一个主屏（`pages/index/index`），底部不设 Tab 栏。顶部 `AgentHeader` 左侧是纯图标「历史」，右侧是纯图标「新对话」，两者与微信胶囊对齐并避开胶囊；中间纵向排列小运头像、名字和角色标签，点击头像或角色标签打开 `ProfileSheet`（个人设置与角色切换），历史会话收进 `HistoryDrawer`。
2. **统一对话流**：首页只有一个可滚动的 `ChatStream`，不再切换今日/对话状态。
   - 顶部是小运的简洁今日清单卡片（`TodayChecklist`），按当前角色显示 2–3 行。每行左侧只有一句简短描述，右侧一个简短的胶囊按钮，行间用细线分隔。办完后该行留在原位，显示勾选和置灰删除线，并隐藏按钮。
   - 清单下方直接显示对话消息（`MessageBubble`、`InlineActionCard`）。发送文字或语音后，消息追加到同一滚动流并滚动到底部。
3. **办事过程在半屏面板**：清单行只作为入口；多步办理过程在半屏办事面板（`TaskSheet`）中进行，面板停在底部交互条上方，不遮挡输入框。对话负责问答，需要推进业务时附带内联小卡（`InlineActionCard`）。间距和分隔线直接写在元素上，不依赖自定义组件无法生效的 `space-y` / `divide-y`。
4. **单一进行中流程**：同一时间只允许一个 `activeFlow`（`useFlowStore`）。办理中用户发消息时，面板自动收成输入框上方的进度条（`FlowProgressBar`），可随时点回或暂停（灰色进度条）。
5. **重交互跳回原小程序**：凡涉及拍照、定位、扫码、人脸核验、电子签名等重交互环节，不在此小程序重写，通过 `ui_action`（`navigateToMiniProgram`）带上预填数据跳回司机端、送达宝或收货人原小程序。
6. **底部默认语音条，以说为主**：`BottomDock` 默认展示大号「按住说话」语音条（松开发送、上滑取消），左侧按钮切换为文本键盘输入，右侧 `+` 打开拍照/相册。
