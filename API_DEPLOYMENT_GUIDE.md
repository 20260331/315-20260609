# 网易云音乐 API 部署指南

## 问题说明

公开的第三方 API 服务经常不稳定，会出现以下问题：
- ❌ 404 错误（服务不存在）
- ❌ CORS 错误（跨域限制）
- ❌ 超时错误（服务响应慢）
- ❌ 限流错误（请求过多）

## 🎯 推荐解决方案

### 方案一：本地部署 API 服务（推荐）⭐

这是最稳定的方案，完全掌控 API 服务。

#### 步骤 1: 安装 Node.js
确保已安装 Node.js (>= 14.0.0)

#### 步骤 2: 使用 npx 快速启动
```bash
# 在新的终端窗口运行
npx NeteaseCloudMusicApi@latest
```

API 服务将运行在 `http://localhost:3000`

#### 步骤 3: 修改项目配置
修改 `src/services/musicApi.js`，将 API 地址改为本地：

```javascript
const API_SERVERS = [
    'http://localhost:3000',  // 本地 API
    // ... 其他备用地址
]
```

#### 步骤 4: 配置 CORS
在 API 服务启动时添加参数：
```bash
npx NeteaseCloudMusicApi@latest --port 3000 --host 0.0.0.0
```

---

### 方案二：使用 Docker 部署

#### 步骤 1: 拉取镜像
```bash
docker pull binaryify/netease_cloud_music_api
```

#### 步骤 2: 运行容器
```bash
docker run -d -p 3000:3000 --name netease-api binaryify/netease_cloud_music_api
```

#### 步骤 3: 访问 API
API 地址: `http://localhost:3000`

---

### 方案三：使用 Vercel 部署（免费）

#### 步骤 1: Fork 项目
访问: https://github.com/Binaryify/NeteaseCloudMusicApi
点击右上角 Fork

#### 步骤 2: 导入到 Vercel
1. 访问 https://vercel.com
2. 注册/登录账号
3. 点击 "New Project"
4. 导入你 Fork 的仓库
5. 点击 "Deploy"

#### 步骤 3: 获取部署地址
部署完成后，Vercel 会给你一个地址，如：
`https://your-project.vercel.app`

#### 步骤 4: 修改项目配置
```javascript
const API_SERVERS = [
    'https://your-project.vercel.app',
    // ... 其他备用地址
]
```

---

### 方案四：使用增强的模拟数据（当前方案）

如果暂时无法部署 API，我可以为您创建更丰富的模拟数据。

#### 优点
- ✅ 无需部署，立即可用
- ✅ 完全离线工作
- ✅ 无限制，无延迟

#### 缺点
- ❌ 数据固定，不会更新
- ❌ 歌曲数量有限
- ❌ 无法搜索真实歌曲

---

## 🔧 快速测试本地 API

### 1. 启动 API 服务
```bash
# 新终端窗口
npx NeteaseCloudMusicApi@latest
```

### 2. 测试 API
在浏览器访问：
```
http://localhost:3000/cloudsearch?keywords=周杰伦&limit=10&type=1
```

应该看到 JSON 格式的搜索结果。

### 3. 修改项目配置
编辑 `src/services/musicApi.js`:
```javascript
const API_SERVERS = [
    'http://localhost:3000',
    // 保留其他备用地址
]
```

### 4. 重启开发服务器
```bash
# 在项目目录
npm run dev
```

---

## 📊 API 接口说明

### 搜索音乐
```
GET /cloudsearch?keywords={关键词}&limit=30&type=1
```

### 获取歌曲 URL
```
GET /song/url?id={歌曲ID}&br=320000
```

### 获取热门歌曲
```
GET /top/song?type=0&limit=30
```

### 获取歌词
```
GET /lyric?id={歌曲ID}
```

---

## ⚠️ 注意事项

### 版权问题
- 仅供个人学习和研究使用
- 不要用于商业用途
- 尊重音乐版权

### 网络问题
- 本地部署需要访问网易云音乐服务器
- 可能需要良好的网络环境
- 部分地区可能需要代理

### 稳定性
- 本地部署最稳定
- 公开服务可能随时失效
- 建议使用自己部署的服务

---

## 🎯 我的建议

### 短期方案（立即可用）
使用增强的模拟数据，我可以为您添加更多歌曲和艺术家。

### 长期方案（最佳体验）
本地部署 API 服务，只需要一行命令：
```bash
npx NeteaseCloudMusicApi@latest
```

---

## 💡 需要帮助？

请告诉我您想选择哪个方案：

1. **本地部署** - 我帮您配置本地 API
2. **Vercel 部署** - 我提供详细步骤
3. **增强模拟数据** - 我添加更多测试歌曲
4. **其他方案** - 告诉我您的想法

---

**推荐**: 如果您有 Node.js，强烈建议使用本地部署方案！
只需一行命令，就能获得完整的音乐 API 功能。
