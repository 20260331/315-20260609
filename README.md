# Music Player Pro

![Music Player Pro](https://img.shields.io/badge/Music-Player-6366f1?style=for-the-badge)
![Vue 3](https://img.shields.io/badge/Vue-3.4-42b883?style=for-the-badge&logo=vue.js)
![Vite](https://img.shields.io/badge/Vite-5.0-646cff?style=for-the-badge&logo=vite)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**功能强大的现代化网页版音乐播放器 - 支持本地音乐、在线搜索、智能 API 重试与精美模拟可视化**

[功能特性](#✨-功能特性) | [项目架构](#📁-项目结构) | [实现细节](#🧩-实现细节) | [快速开始](#🚀-快速开始)

</div>

---

## ✨ 功能特性

### 🎵 核心播放功能
- ✅ **全功能播放控制** - 播放/暂停、上一曲/下一曲、进度条跳转、音量/静音管理。
- ✅ **智能播放模式** - 列表循环、单曲循环、随机播放模式自由切换。
- ✅ **状态持久化** - 自动保持播放列表及进度，刷新页面后可继续听歌。
- ✅ **VIP/付费识别** - 自动识别受限歌曲，提供清晰的角标与用户友好的错误提示。

### 📁 本地音乐管理
- ✅ **本地上传测试** - **`public` 目录下已内置测试音频文件：`no-sleep-hiphop-music-473847.mp3`**，可用于直接测试播放或重命名后测试上传。
- ✅ **多方式上传** - 支持批量点击上传及窗口拖拽上传。
- ✅ **元数据读取** - 基于 `jsmediatags` 的深度解析。不仅支持获取音频时长，还能抓取音频文件内置的 **歌曲名、艺术家、专辑名称** 以及 **内嵌封面图**。

### 🔍 在线音乐系统 (Netease API)
- ✅ **高可用 API 系统** - 独有的 **故障转移机制**。内置 8 个 API 服务节点，当主节点连接超时或无法解析时，系统将自动依次重试。
- ✅ **极致搜索体验** - 毫秒级在线搜索，支持歌手、歌名、专辑多维度检索。

---

## 📁 项目结构

```text
315/
├── public/                 # 静态资源目录
│   ├── default-cover.jpg   # 默认专辑封面
│   └── no-sleep-hiphop-music-473847.mp3 # 【测试文件】本地方便测试
├── src/
│   ├── main.js             # 应用入口，挂载 Pinia 和组件
│   ├── App.vue             # 顶层容器，处理全局布局与 Audio 实例
│   ├── components/         # 核心组件库
│   │   ├── PlayerControls.vue    # 底部控制栏（进度、模式、音量）
│   │   ├── SearchPanel.vue       # 左侧面板（搜索、本地上传、主题切换）
│   │   ├── PlaylistPanel.vue     # 右侧面板（列表管理、播放历史）
│   │   └── MusicVisualizer.vue   # 中央可视化器（基于 Canvas 的模拟算法）
│   ├── stores/             # 状态管理
│   │   └── musicStore.js         # 全局音乐核心状态逻辑
│   ├── services/           # 外部服务
│   │   └── musicApi.js           # 封装的 Netease 接口与重试机制
│   └── styles/             # 全局样式主题定义
├── index.html              # HTML 模板
├── package.json            # 依赖管理
└── vite.config.js          # 构建工具配置
```

---

## 🧩 实现细节

### 1. 响应式系统 (Pinia & Vue 3)
为了保证组件间状态的绝对同步且不丢失响应性（Reactivity），我们使用了 `storeToRefs` 对 Pinia Store 进行解构。这意味着当播放状态在 `musicStore` 中改变时，`SearchPanel`、`PlayerControls` 和 `App.vue` 会同时更新 UI，无需手动刷新。

### 2. 音频故障转移与重试逻辑
接口调用封装在 `musicApi.js` 中。对于获取播放 URL (`getMusicUrl`) 和搜索 (`searchMusic`)，我们设计了一套**轮序重试算法**：
```javascript
for (let i = 0; i < API_SERVERS.length; i++) {
    try {
        const response = await axios.get(...)
        if (isValid(response)) return data;
    } catch (err) {
        switchToNextApi(); // 内部自动切换下标
    }
}
```
这确保了即使本地 API 暂时不稳定，用户依然能从在线备用节点获取数据。

### 3. 本地音乐元数据解析 (ID3 Tags)
为了实现“解析并显示本地音乐文件的元数据”这一核心需求，项目引入了 `jsmediatags` 库：
- **解析流程**：当用户上传文件时，系统会启动一个 Promise 包装的解析器。
- **信息提取**：
  - **Text Tags**: 优先读取 ID3 标签中的 `title`, `artist`, `album`。若标签缺失，则回退至文件名。
  - **Cover Art**: 如果音频内嵌了图片数据（APIC 帧），解析器会将其转换为 Base64 格式，生成即时可用的 `data:image` URL。
- **健壮性**：即使文件损坏或标签无法解析，系统也会通过 `try...catch` 保证文件依然能加入列表（使用默认文件名和封面），不会阻塞用户操作。

### 4. Canvas 模拟可视化算法
受限于浏览器安全策略（CORS），第三方音频流（如网易云）无法直接进行 Web Audio 频谱分析。
本项目开发了一套**智能模拟算法**：
- 当识别到 `isPlaying` 为真时，根据时间步长和随机函数生成正弦波形。
- 提供 `bars` (柱状图)、`wave` (波形图)、`circular` (环形图) 三种模式。
- 保证了在没有任何分析报错的前提下，依然能提供随旋律“跳动”的视觉反馈。

---

## 🚀 快速开始

### 1. 环境准备
- Node.js >= 16.0.0
- NeteaseCloudMusicApi (建议运行在本地 4000 端口)

### 2. 部署详细步骤
```bash
# 1. 启动 API (在独立窗口运行)
PORT=4000 npx NeteaseCloudMusicApi@latest

# 2. 启动前端项目 (在 315 目录下)
npm install
npm run dev
```

### 3. 测试文件说明
你可以通过以下方式快速测试：
- **在线播放**: 搜索“周杰伦”或任何歌手开始。
- **本地测试**: 导航到浏览器的上传区域，点击并选择 `/public/no-sleep-hiphop-music-473847.mp3` 即可立即播放本地文件。

---

## 📄 许可证
本项目采用 MIT 许可证。

---

**Made with ❤️ and 🎵 by Antigravity**

⭐ 如果这个项目对你有帮助，请给个星标支持一下！

</div>
