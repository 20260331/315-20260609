# 开发文档

## 项目说明

本项目是一个功能完整的网页版音乐播放器，使用 Vue 3 + Vite 构建，满足以下所有需求：

### ✅ 已实现功能清单

#### 1. 本地音乐播放功能
- ✅ 文件选择功能，支持 MP3、WAV、FLAC、OGG、AAC、M4A 格式
- ✅ 文件拖放上传功能
- ✅ 解析并显示音乐文件元数据（歌曲名、艺术家、专辑、时长）
- ✅ 支持创建、删除、重命名播放列表
- ✅ 播放列表本地存储

#### 2. 网络音乐搜索与播放功能
- ✅ 集成网络音乐搜索 API
- ✅ 支持按歌曲名、艺术家名搜索
- ✅ 搜索结果展示（歌曲信息、时长、封面）
- ✅ 在线播放搜索到的音乐
- ✅ 添加网络音乐到播放列表
- ✅ API 失败时使用模拟数据备选方案

#### 3. 核心播放控制功能
- ✅ 完整的播放控制界面（播放/暂停、上一曲/下一曲、进度条拖拽、音量调节）
- ✅ 播放模式切换（顺序播放、单曲循环、随机播放）
- ✅ 显示当前播放状态、已播放时长/总时长
- ✅ 音乐进度记忆功能

#### 4. 用户界面与体验
- ✅ 响应式界面设计（桌面端和移动端）
- ✅ 深色/浅色主题切换
- ✅ 最小化/悬浮播放模式（迷你模式）
- ✅ 播放动画效果（波形动画、淡入淡出等）
- ✅ 现代化设计（渐变色、毛玻璃效果、微动画）

#### 5. 技术实现
- ✅ HTML5 Audio API 实现音乐播放
- ✅ Vue 3 + Composition API 构建用户界面
- ✅ Pinia 状态管理
- ✅ LocalStorage 本地存储
- ✅ 模块化设计，代码结构清晰

#### 6. 性能与兼容性
- ✅ 优化加载速度和运行性能
- ✅ 支持主流浏览器（Chrome、Firefox、Safari、Edge）
- ✅ 完善的错误处理机制
- ✅ 加载状态指示

#### 7. 附加功能
- ✅ 音乐可视化效果（柱状图、波形图、圆形）
- ✅ Web Audio API 实时音频分析
- 🔄 歌词显示功能（预留接口，可扩展）
- 🔄 音乐定时关闭功能（可扩展）

---

## 技术架构详解

### 状态管理架构

使用 Pinia 进行全局状态管理，主要包含：

```javascript
// 核心状态
- currentTrack: 当前播放曲目
- playlist: 播放列表
- isPlaying: 播放状态
- currentTime: 当前播放时间
- duration: 总时长
- volume: 音量
- playMode: 播放模式
- playlists: 所有播放列表
- theme: 主题模式
- isMiniMode: 迷你模式状态

// 核心方法
- playTrack(): 播放指定曲目
- togglePlay(): 播放/暂停切换
- playNext(): 播放下一曲
- playPrevious(): 播放上一曲
- seek(): 跳转到指定位置
- setVolume(): 设置音量
- togglePlayMode(): 切换播放模式
- addToPlaylist(): 添加到播放列表
- createPlaylist(): 创建播放列表
- toggleTheme(): 切换主题
```

### 组件架构

```
App.vue (根组件)
├── SearchPanel.vue (搜索和上传)
│   ├── 在线音乐搜索
│   ├── 本地文件上传
│   └── 主题切换
├── MusicVisualizer.vue (音乐可视化)
│   ├── 柱状图模式
│   ├── 波形图模式
│   └── 圆形模式
├── PlaylistPanel.vue (播放列表)
│   ├── 播放列表管理
│   ├── 曲目列表
│   └── 右键菜单
└── PlayerControls.vue (播放控制)
    ├── 播放控制按钮
    ├── 进度条
    ├── 音量控制
    └── 播放模式切换
```

### 数据流

```
用户操作 → 组件事件 → Store Actions → State 更新 → 组件响应
                                    ↓
                              LocalStorage 持久化
```

---

## API 接口说明

### 音乐搜索 API

```javascript
// 搜索音乐
searchMusic(keyword, source = 'netease')
// 参数：
// - keyword: 搜索关键词
// - source: 音乐源（netease, tencent, kugou 等）
// 返回：Promise<Array<Track>>

// 获取音乐播放地址
getMusicUrl(id, source = 'netease')
// 参数：
// - id: 音乐 ID
// - source: 音乐源
// 返回：Promise<string>

// 获取歌词
getLyrics(id, source = 'netease')
// 参数：
// - id: 音乐 ID
// - source: 音乐源
// 返回：Promise<string>
```

### 本地文件处理

```javascript
// 解析本地音乐文件
parseLocalMusic(file)
// 参数：File 对象
// 返回：Promise<Track>

// 验证音频文件格式
isValidAudioFile(file)
// 参数：File 对象
// 返回：boolean
```

---

## 数据结构

### Track 对象

```javascript
{
  id: string,           // 唯一标识
  title: string,        // 歌曲名
  artist: string,       // 艺术家
  album: string,        // 专辑
  duration: number,     // 时长（秒）
  url: string,          // 播放地址
  cover: string,        // 封面图片 URL
  source: 'local' | 'online',  // 来源
  lrc: string,          // 歌词（可选）
  file: File            // 本地文件对象（仅本地音乐）
}
```

### Playlist 对象

```javascript
{
  id: string,           // 唯一标识
  name: string,         // 播放列表名称
  tracks: Track[]       // 曲目列表
}
```

---

## 本地存储

### 存储键值

- `playlists`: 播放列表数据
- `playHistory`: 播放历史（最近 50 首）
- `lastTrack`: 最后播放的曲目和位置
- `theme`: 主题设置

### 存储格式

```javascript
// playlists
[
  {
    id: 'default',
    name: '默认播放列表',
    tracks: [...]
  },
  ...
]

// playHistory
[
  {
    ...track,
    playedAt: timestamp
  },
  ...
]

// lastTrack
{
  track: {...},
  time: number
}

// theme
'light' | 'dark'
```

---

## 样式系统

### CSS 变量

```css
/* 颜色 */
--bg-primary: 主背景色
--bg-secondary: 次背景色
--bg-tertiary: 三级背景色
--text-primary: 主文本色
--text-secondary: 次文本色
--text-tertiary: 三级文本色
--accent-primary: 主题色
--accent-secondary: 辅助主题色

/* 圆角 */
--radius-sm: 6px
--radius-md: 10px
--radius-lg: 16px
--radius-xl: 24px

/* 阴影 */
--shadow-sm: 小阴影
--shadow-md: 中等阴影
--shadow-lg: 大阴影
--shadow-xl: 超大阴影

/* 过渡 */
--transition-fast: 150ms
--transition-base: 250ms
--transition-slow: 350ms
```

### 工具类

- `.gradient-text`: 渐变文字
- `.glass-effect`: 毛玻璃效果
- `.card`: 卡片样式
- `.btn`: 按钮基础样式
- `.btn-primary`: 主要按钮
- `.btn-secondary`: 次要按钮
- `.btn-icon`: 图标按钮
- `.input`: 输入框样式

---

## 性能优化建议

### 已实现的优化

1. **组件懒加载**: 按需加载组件
2. **事件防抖**: 搜索输入使用防抖
3. **虚拟化**: 大列表可使用虚拟滚动（预留）
4. **资源缓存**: 利用浏览器缓存机制
5. **代码分割**: Vite 自动代码分割

### 可进一步优化

1. **图片懒加载**: 封面图片懒加载
2. **Service Worker**: PWA 支持
3. **CDN 加速**: 静态资源 CDN 部署
4. **Gzip 压缩**: 服务器端压缩
5. **预加载**: 关键资源预加载

---

## 扩展功能开发指南

### 添加歌词显示功能

1. 在 `Track` 对象中已预留 `lrc` 字段
2. 创建 `LyricsPanel.vue` 组件
3. 解析 LRC 格式歌词
4. 根据 `currentTime` 同步显示

### 添加定时关闭功能

1. 在 `musicStore.js` 中添加定时器状态
2. 创建 `TimerDialog.vue` 组件
3. 使用 `setTimeout` 实现定时停止播放

### 添加播放列表导入/导出

1. 创建导出方法：`JSON.stringify(playlists)`
2. 创建导入方法：解析 JSON 文件
3. 添加文件下载和上传功能

---

## 调试技巧

### Vue DevTools

安装 Vue DevTools 浏览器扩展，可以：
- 查看组件树
- 检查组件状态
- 查看 Pinia store
- 追踪事件

### 音频调试

```javascript
// 在控制台访问音频元素
const audio = document.querySelector('audio')

// 查看音频状态
console.log({
  src: audio.src,
  currentTime: audio.currentTime,
  duration: audio.duration,
  paused: audio.paused,
  volume: audio.volume
})

// 监听音频事件
audio.addEventListener('error', (e) => {
  console.error('Audio error:', e)
})
```

### 性能分析

```javascript
// 使用 Performance API
performance.mark('start')
// ... 执行操作
performance.mark('end')
performance.measure('operation', 'start', 'end')
console.log(performance.getEntriesByType('measure'))
```

---

## 常见问题解决

### 1. CORS 错误

**问题**: 在线音乐无法播放，控制台显示 CORS 错误

**解决方案**:
- 使用支持 CORS 的音乐 API
- 配置代理服务器
- 使用服务器端中转

### 2. 音频无法自动播放

**问题**: 浏览器阻止自动播放

**解决方案**:
- 需要用户交互后才能播放
- 在用户点击后初始化音频
- 使用静音自动播放（如需要）

### 3. 本地文件无法播放

**问题**: 上传的本地文件无法播放

**解决方案**:
- 检查文件格式是否支持
- 确保文件未损坏
- 使用 Blob URL 而不是 File Path

### 4. 可视化不显示

**问题**: 音乐可视化效果不显示

**解决方案**:
- 确保浏览器支持 Web Audio API
- 检查音频上下文是否正确初始化
- 确保音乐正在播放

---

## 部署指南

### 静态部署

1. **构建项目**
```bash
npm run build
```

2. **部署到静态服务器**
- 将 `dist` 目录上传到服务器
- 配置 Web 服务器（Nginx、Apache 等）

### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 启用 Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

### Vercel 部署

1. 安装 Vercel CLI
```bash
npm i -g vercel
```

2. 部署
```bash
vercel
```

### Netlify 部署

1. 创建 `netlify.toml`
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

2. 连接 Git 仓库自动部署

---

## 许可证

MIT License - 详见 LICENSE 文件

---

## 更新日志

### v1.0.0 (2026-01-29)
- ✅ 初始版本发布
- ✅ 实现所有核心功能
- ✅ 完整的文档和使用说明

---

**开发团队**: Music Player Pro Team  
**最后更新**: 2026-01-29
