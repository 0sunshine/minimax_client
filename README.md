# MiniMax 音乐生成工作台

基于 [MiniMax API](https://platform.minimaxi.com/) 构建的桌面音乐创作工具，支持歌词生成、AI 音乐生成、翻唱、文件管理与音色管理。

技术栈：**Tauri 2.x + React 18 + TypeScript + Tailwind CSS**

---

## 功能一览

| 模块 | 功能 |
|------|------|
| 🎵 音乐生成 | 文字→歌曲、纯音乐、一步翻唱、两步翻唱 |
| 📝 歌词生成 | AI 生成完整歌词，自动填入编辑器 |
| 🎤 翻唱前处理 | 提取原曲歌词 + cover_feature_id，24h 倒计时 |
| 📁 文件管理 | 上传/查看/删除音频文件，一键注入翻唱 |
| 🔊 音色管理 | 音色复刻、音色设计、分组查看全部音色 |
| 🔑 安全存储 | API Key 由 Rust 层持久化，不暴露给前端 |

---

## 环境要求

### 通用
- [Node.js](https://nodejs.org/) ≥ 18
- [Rust](https://rustup.rs/) stable（通过 `rustup` 安装）

### Windows
- **Microsoft C++ 生成工具**（Visual Studio Build Tools 2019+）
  - 需勾选：「C++ 桌面开发」工作负载
  - 下载：https://visualstudio.microsoft.com/visual-cpp-build-tools/
- WebView2（Windows 10 1803+ 已预装；旧版/Server 需手动安装）
  - 下载：https://developer.microsoft.com/microsoft-edge/webview2/

### macOS
- Xcode Command Line Tools：`xcode-select --install`

### Linux（Ubuntu/Debian）
```bash
sudo apt update
sudo apt install -y libwebkit2gtk-4.1-dev libappindicator3-dev \
  librsvg2-dev patchelf build-essential curl wget libssl-dev \
  libgtk-3-dev libayatana-appindicator3-dev
```

---

## 快速开始

### 1. 克隆仓库

```bash
git clone <repo-url>
cd minmax_cli
```

### 2. 安装前端依赖

```bash
npm install
```

### 3. 开发模式运行

```bash
npm run tauri dev
```

> 首次运行会编译 Rust 依赖，耗时约 3~5 分钟，后续增量编译约 10~30 秒。

---

## 编译打包

### 生成安装包

```bash
npm run tauri build
```

构建产物位于 `src-tauri/target/release/bundle/`：

| 平台 | 产物路径 | 格式 |
|------|----------|------|
| Windows | `bundle/msi/*.msi` | MSI 安装包 |
| Windows | `bundle/nsis/*.exe` | NSIS 安装程序 |
| macOS | `bundle/macos/*.app` | 应用程序包 |
| macOS | `bundle/dmg/*.dmg` | 磁盘镜像 |
| Linux | `bundle/deb/*.deb` | Debian 包 |
| Linux | `bundle/appimage/*.AppImage` | AppImage |

> **注意**：Tauri 只能在当前平台生成对应平台的安装包（Windows 机器无法交叉编译出 macOS 包）。

### 仅构建前端（调试用）

```bash
npm run build        # 输出到 dist/
npm run preview      # 本地预览 dist/
```

### 仅编译 Rust（调试用）

```bash
cargo build --manifest-path src-tauri/Cargo.toml
cargo build --release --manifest-path src-tauri/Cargo.toml
```

---

## 首次使用配置

### 1. 获取 API Key

前往 [MiniMax 开放平台](https://platform.minimaxi.com/) 注册并创建 API Key。

有两类 Key，功能有所不同：

| Key 类型 | 前缀 | 支持模型 |
|----------|------|----------|
| Token Plan（订阅制） | `sk-cp-` | `music-2.6`、`music-cover` |
| 按量付费 | `sk-api-` | 全部模型，含 `music-2.6-free`、`music-cover-free` |

> Token Plan Key 使用 `-free` 后缀模型会返回错误 2061，请选对模型。

### 2. 填入 API Key

启动应用后，点击右上角 **「API Key」** 按钮，在弹出对话框中填入 Key，点击保存。

Key 存储在系统本地（通过 `tauri-plugin-store`），关闭应用后仍然保留。

---

## 使用说明

### 🎵 音乐生成

顶部有四种模式，点击标签页切换：

#### 模式一：文字→歌曲

1. **（可选）生成歌词**：在「歌词生成」区输入主题，点击「生成歌词」，AI 生成的歌词会自动填入下方编辑器
2. **编辑歌词**：在歌词编辑器中修改，支持 `[verse]`、`[chorus]`、`[bridge]` 等段落标签
3. **选择模型与音频参数**：选择 `music-2.6` 或 `music-2.6-free`（按量付费 Key），配置采样率、码率、格式
4. **生成**：点击「开始生成」，完成后在右侧结果面板播放

#### 模式二：纯音乐

输入风格描述（可留空），勾选 `is_instrumental`，直接生成无人声背景音乐。

#### 模式三：一步翻唱

1. 提供参考音频（上传本地文件 **或** 直接输入 URL）
2. 填入目标风格描述（可选）
3. 点击「开始翻唱」

> 上传本地文件时，应用会自动通过 `retrieve_file_content` 获取文件字节并以 `audio_base64` 方式传给 API。

#### 模式四：两步翻唱（推荐，效果更好）

1. **Step 1 — 翻唱前处理（免费）**：提供参考音频，点击「翻唱前处理」，API 自动 ASR 识别歌词并返回 `cover_feature_id`
2. **Step 2 — 编辑歌词**：可修改 ASR 识别的歌词；`cover_feature_id` 24 小时有效，界面显示倒计时
3. **Step 3 — 翻唱生成**：输入目标风格，点击「开始翻唱」，`cover_feature_id` 与歌词自动携带

---

### 📁 文件管理

- **上传**：点击「上传文件」选择本地音频（支持 mp3/wav/m4a/ogg/flac）
- **筛选**：顶部 Purpose 下拉可按用途过滤（`voice_clone` / 全部）
- **用作翻唱**：每行操作区点击「用作翻唱」，选择「一步翻唱」或「两步翻唱」，应用自动获取文件内容并跳转到音乐页对应模式
- **删除**：点击垃圾桶图标删除文件

---

### 🔊 音色管理

#### 音色复刻（Voice Clone）

1. 在文件管理页上传参考音频（purpose: voice_clone）
2. 在音色管理页左侧「音色复刻」区：
   - 填入自定义 Voice ID（如 `my_voice_001`）
   - 从下拉选择已上传的参考音频文件
   - 选择模型（推荐 `speech-2.8-hd`）
3. 点击「开始复刻」

> **注意**：音色复刻需要账户完成实名认证，否则返回错误 2038。

#### 音色设计（Voice Design）

1. 在左侧「音色设计」区描述音色特征，例如：`年轻女声，温柔，略带磁性`
2. 选择模型，点击「设计音色」

> **注意**：音色设计需要账户开通对应权限。

#### 音色列表

右侧按四个分组展示：
- **系统音色**：MiniMax 内置音色（不可删除）
- **克隆音色**：通过音色复刻创建（可删除）
- **设计音色**：通过音色设计创建（可删除）
- **音乐音色**：音乐生成接口专用音色

每个音色提供：**试听 / 复制 ID / 删除** 操作。

---

## 项目结构

```
minmax_cli/
├── src-tauri/                  # Rust 后端
│   ├── src/
│   │   ├── lib.rs              # Tauri 入口，注册所有命令
│   │   └── commands/
│   │       ├── mod.rs          # 公共 load_api_key / load_api_host
│   │       ├── settings.rs     # get/set api_key, api_host
│   │       ├── music.rs        # generate_lyrics, generate_music, preprocess_cover
│   │       ├── files.rs        # upload/list/retrieve/retrieve_content/delete
│   │       └── voice.rs        # clone/design/list/delete voice
│   ├── Cargo.toml
│   └── tauri.conf.json
│
├── src/                        # React 前端
│   ├── api/                    # Tauri invoke 封装 + TypeScript 类型
│   │   ├── types.ts
│   │   ├── music.ts
│   │   ├── files.ts
│   │   └── voice.ts
│   ├── store/
│   │   ├── appStore.ts         # API Key、全局设置
│   │   └── musicStore.ts       # 工作区跨步骤状态（含翻唱音频注入）
│   ├── hooks/                  # TanStack Query mutations/queries
│   ├── components/
│   │   ├── layout/             # AppShell、Sidebar
│   │   ├── music/              # 四种模式面板
│   │   ├── settings/           # ApiKeyDialog
│   │   └── shared/             # AudioPlayer、LyricsEditor、FileUploader 等
│   └── pages/
│       ├── MusicPage.tsx
│       ├── FilesPage.tsx
│       └── VoicePage.tsx
│
├── package.json
└── README.md
```

---

## API 接口说明

所有 API 请求由 **Rust 层**代理，前端通过 `invoke()` 调用 Tauri 命令，API Key 不经过 WebView。

| Tauri 命令 | HTTP 接口 | 说明 |
|-----------|-----------|------|
| `generate_lyrics` | `POST /v1/lyrics_generation` | 生成/编辑歌词 |
| `generate_music` | `POST /v1/music_generation` | 生成音乐（流式/非流式） |
| `preprocess_cover` | `POST /v1/music_cover_preprocess` | 翻唱前处理（免费） |
| `upload_file` | `POST /v1/files/upload` | 上传音频文件（multipart） |
| `list_files` | `GET /v1/files/list` | 获取文件列表 |
| `retrieve_file` | `GET /v1/files/retrieve` | 获取文件元数据 |
| `retrieve_file_content` | `GET /v1/files/retrieve_content` | 获取文件字节流（base64） |
| `delete_file` | `POST /v1/files/delete` | 删除文件 |
| `clone_voice` | `POST /v1/voice_clone` | 音色复刻 |
| `design_voice` | `POST /v1/voice_design` | 音色设计 |
| `list_voices` | `POST /v1/get_voice` | 获取全部音色 |
| `delete_voice` | `POST /v1/delete_voice` | 删除音色 |

---

## 常见问题

**Q: 生成时报错 2013**
音乐生成返回 2013 通常是参数组合不合法，检查 `mode`、`lyrics`、`prompt` 是否符合对应接口要求；歌词生成的 `continue` 模式已被移除（API 不支持）。

**Q: 生成时报错 2061**
当前 API Key 为 Token Plan（`sk-cp-*`），不支持 `-free` 后缀模型。请在模型选择器中选择 `music-2.6` 或 `music-cover`。

**Q: 音色复刻报错 2038**
账户需要完成实名认证后才能使用音色复刻功能，请登录 MiniMax 平台完成认证。

**Q: 音色设计报错 2013**
账户可能未开通音色设计权限，请联系 MiniMax 平台客服。

**Q: 文件上传后无法获取下载链接**
MiniMax `/v1/files/retrieve` 接口**不返回** `download_url`，文件内容通过 `/v1/files/retrieve_content` 获取字节流。应用已自动处理，上传后会显示「base64 就绪」，直接用于翻唱生成。

**Q: Windows 上 `npm run tauri dev` 报找不到 linker**
需要安装 Microsoft C++ 生成工具，参见[环境要求](#windows)。

**Q: WebView2 相关错误**
在 Windows Server 或旧版 Windows 上，需手动安装 WebView2 运行时：https://developer.microsoft.com/microsoft-edge/webview2/

---

## 开发指南

### 添加新的 API 命令

1. 在 `src-tauri/src/commands/` 对应文件中添加 `#[tauri::command]` 函数
2. 在 `src-tauri/src/lib.rs` 的 `generate_handler![]` 中注册
3. 在 `src/api/` 对应文件中添加 `invoke()` 封装函数
4. 在 `src/api/types.ts` 中添加请求/响应类型定义

### 运行类型检查

```bash
npx tsc --noEmit
```

### 代码格式化

```bash
# 前端
npx prettier --write src/

# Rust
cd src-tauri && cargo fmt
```

---

## 许可证

MIT
