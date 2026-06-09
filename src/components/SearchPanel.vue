<template>
  <div class="search-panel">
    <div class="search-header">
      <h2>音乐库</h2>
      <button class="btn-icon" @click="toggleTheme" title="切换主题">
        <svg v-if="theme === 'light'" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 3V1M10 19V17M17 10H19M1 10H3M15.657 15.657L17.071 17.071M2.929 2.929L4.343 4.343M15.657 4.343L17.071 2.929M2.929 17.071L4.343 15.657M14 10C14 12.2091 12.2091 14 10 14C7.79086 14 6 12.2091 6 10C6 7.79086 7.79086 6 10 6C12.2091 6 14 7.79086 14 10Z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M17 11.5C16.1 12.3 14.9 12.8 13.5 12.8C10.5 12.8 8 10.3 8 7.3C8 5.9 8.5 4.7 9.3 3.8C5.8 4.3 3 7.3 3 11C3 15.1 6.4 18.5 10.5 18.5C14.2 18.5 17.2 15.7 17.7 12.2C17.5 12 17.3 11.7 17 11.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
    
    <!-- Search Bar -->
    <div class="search-bar">
      <svg class="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" stroke="currentColor" stroke-width="2"/>
        <path d="M19 19L14.65 14.65" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <input 
        v-model="searchQuery"
        type="text" 
        class="search-input"
        placeholder="搜索歌曲、艺术家..."
        @keyup.enter="handleSearch"
      />
      <button 
        v-if="searchQuery"
        class="btn-icon clear-btn"
        @click="clearSearch"
        title="清除"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
    
    <!-- Upload Section -->
    <div 
      class="upload-section"
      :class="{ 'drag-over': isDragging }"
      @drop.prevent="handleDrop"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
    >
      <input 
        ref="fileInput"
        type="file" 
        accept="audio/*,.mp3,.wav,.flac,.ogg,.aac,.m4a"
        multiple
        @change="handleFileSelect"
        style="display: none;"
      />
      
      <div class="upload-content" @click="$refs.fileInput.click()">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <path d="M24 32V16M16 24L24 16L32 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M40 32V40C40 41.1046 39.1046 42 38 42H10C8.89543 42 8 41.1046 8 40V32" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <p class="upload-title">上传本地音乐</p>
        <p class="upload-hint">点击或拖拽文件到此处</p>
        <p class="upload-formats">支持 MP3, WAV, FLAC, OGG, AAC, M4A</p>
      </div>
    </div>
    
    <!-- Search Results / Recent Uploads -->
    <div class="results-section">
      <div v-if="isSearching" class="loading-state">
        <div class="spinner-large"></div>
        <p>搜索中...</p>
      </div>
      
      <div v-else-if="searchResults.length > 0" class="results-list">
        <div class="results-header">
          <h3>搜索结果</h3>
          <span class="results-count">{{ searchResults.length }} 首歌曲</span>
        </div>
        
        <div 
          v-for="track in searchResults" 
          :key="track.id"
          class="result-item card"
          :class="{ 'vip-track': track.isVip }"
          @click="handlePlayOnlineTrack(track)"
        >
          <div class="result-cover">
            <img :src="track.cover" :alt="track.title" @error="handleImageError" />
            <!-- VIP 标记 -->
            <div v-if="track.vipBadge" class="vip-badge">{{ track.vipBadge }}</div>
            <div class="play-overlay">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="16" fill="rgba(99, 102, 241, 0.9)"/>
                <path d="M12 10L22 16L12 22V10Z" fill="white"/>
              </svg>
            </div>
          </div>
          
          <div class="result-info">
            <div class="result-title">
              {{ track.title }}
              <span v-if="track.isVip" class="vip-icon" title="需要VIP会员">👑</span>
            </div>
            <div class="result-artist">{{ track.artist }}</div>
          </div>
          
          <div class="result-actions">
            <button 
              class="btn-icon"
              @click.stop="addToPlaylist(track)"
              title="添加到播放列表"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 4V16M4 10H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      <div v-else-if="searchQuery && !isSearching" class="empty-results">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <path d="M28 52C41.2548 52 52 41.2548 52 28C52 14.7452 41.2548 4 28 4C14.7452 4 4 14.7452 4 28C4 41.2548 14.7452 52 28 52Z" stroke="currentColor" stroke-width="2"/>
          <path d="M60 60L45.3 45.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <p>未找到相关音乐</p>
        <p class="hint">尝试其他关键词</p>
      </div>
      
      <div v-else class="welcome-state">
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
          <path d="M40 70C56.5685 70 70 56.5685 70 40C70 23.4315 56.5685 10 40 10C23.4315 10 10 23.4315 10 40C10 56.5685 23.4315 70 40 70Z" stroke="currentColor" stroke-width="2"/>
          <path d="M50 30C50 30 45 35 40 35C35 35 30 30 30 30M30 50C30 50 35 45 40 45C45 45 50 50 50 50" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <h3>开始探索音乐</h3>
        <p>搜索在线音乐或上传本地文件</p>
      </div>
    </div>
    
    <!-- Toast Notification -->
    <transition name="slide-up">
      <div v-if="toast.show" class="toast" :class="toast.type">
        <svg v-if="toast.type === 'success'" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M16.667 5L7.5 14.167L3.333 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 18C14.4183 18 18 14.4183 18 10C18 5.58172 14.4183 2 10 2C5.58172 2 2 5.58172 2 10C2 14.4183 5.58172 18 10 18Z" stroke="currentColor" stroke-width="2"/>
          <path d="M10 6V10M10 14H10.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span>{{ toast.message }}</span>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useMusicStore } from '../stores/musicStore'
import { searchMusic, parseLocalMusic, isValidAudioFile } from '../services/musicApi'

const musicStore = useMusicStore()

// 使用 storeToRefs 保持响应式
const { theme, searchResults, isSearching } = storeToRefs(musicStore)
const { toggleTheme, addToPlaylist, playTrack } = musicStore

const searchQuery = ref('')
const isDragging = ref(false)
const fileInput = ref(null)

const toast = ref({
  show: false,
  message: '',
  type: 'success'
})

// 不再自动加载，等待用户搜索

const handleSearch = async () => {
  if (!searchQuery.value.trim()) return
  
  console.log('开始搜索:', searchQuery.value.trim())
  
  try {
    musicStore.isSearching = true
    const results = await searchMusic(searchQuery.value.trim())
    console.log('搜索结果:', results)
    musicStore.searchResults = results
    console.log('已更新 store.searchResults:', musicStore.searchResults)
  } catch (error) {
    console.error('搜索错误:', error)
    showToast('搜索失败，请稍后重试', 'error')
  } finally {
    musicStore.isSearching = false
  }
}

const clearSearch = () => {
  searchQuery.value = ''
  musicStore.searchResults = []
}

const handleFileSelect = async (event) => {
  const files = Array.from(event.target.files)
  await processFiles(files)
  event.target.value = '' // Reset input
}

const handleDrop = async (event) => {
  isDragging.value = false
  const files = Array.from(event.dataTransfer.files)
  await processFiles(files)
}

const processFiles = async (files) => {
  const validFiles = files.filter(isValidAudioFile)
  
  if (validFiles.length === 0) {
    showToast('请选择有效的音频文件', 'error')
    return
  }
  
  let successCount = 0
  
  for (const file of validFiles) {
    try {
      const track = await parseLocalMusic(file)
      addToPlaylist(track)
      successCount++
    } catch (error) {
      console.error('Failed to parse file:', file.name, error)
    }
  }
  
  if (successCount > 0) {
    showToast(`成功添加 ${successCount} 首歌曲`, 'success')
  } else {
    showToast('添加失败，请检查文件格式', 'error')
  }
}

const handlePlayOnlineTrack = (track) => {
  playTrack(track)
  showToast('开始播放', 'success')
}

const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

const handleImageError = (e) => {
  e.target.src = '/default-cover.jpg'
}
</script>

<style scoped>
.search-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--bg-secondary);
}

.search-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
}

.search-header h2 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
  color: var(--text-primary);
}

.search-bar {
  position: relative;
  padding: 16px 24px;
  border-bottom: 1px solid var(--border-color);
}

.search-icon {
  position: absolute;
  left: 40px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 12px 40px 12px 48px;
  background: var(--bg-tertiary);
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: 14px;
  transition: all var(--transition-fast);
  outline: none;
}

.search-input:focus {
  border-color: var(--accent-primary);
  background: var(--bg-secondary);
}

.clear-btn {
  position: absolute;
  right: 32px;
  top: 50%;
  transform: translateY(-50%);
}

.upload-section {
  margin: 16px 24px;
  padding: 32px;
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-lg);
  background: var(--bg-tertiary);
  transition: all var(--transition-base);
  cursor: pointer;
}

.upload-section:hover,
.upload-section.drag-over {
  border-color: var(--accent-primary);
  background: var(--bg-hover);
  transform: scale(1.02);
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--text-secondary);
}

.upload-content svg {
  opacity: 0.5;
}

.upload-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.upload-hint {
  font-size: 14px;
  margin: 0;
}

.upload-formats {
  font-size: 12px;
  color: var(--text-tertiary);
  margin: 0;
}

.results-section {
  flex: 1;
  overflow-y: auto;
  padding: 16px 24px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
  color: var(--text-tertiary);
}

.spinner-large {
  width: 48px;
  height: 48px;
  border: 4px solid var(--bg-tertiary);
  border-top-color: var(--accent-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.results-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.results-header h3 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: var(--text-primary);
}

.results-count {
  font-size: 14px;
  color: var(--text-tertiary);
}

.results-list {
  display: grid;
  gap: 12px;
}

.result-item {
  display: grid;
  grid-template-columns: 80px 1fr auto;
  gap: 16px;
  align-items: center;
  padding: 12px;
  cursor: pointer;
  transition: all var(--transition-base);
}

.result-item:hover {
  transform: translateY(-2px);
}

.result-cover {
  position: relative;
  width: 80px;
  height: 80px;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.result-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.vip-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  color: #000;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  z-index: 2;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.play-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3);
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.result-item:hover .play-overlay {
  opacity: 1;
}

.vip-track {
  border: 1px solid rgba(255, 215, 0, 0.3);
}

.vip-track:hover {
  border-color: rgba(255, 215, 0, 0.5);
  box-shadow: 0 4px 12px rgba(255, 215, 0, 0.2);
}

.result-info {
  min-width: 0;
}

.result-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 6px;
}

.vip-icon {
  font-size: 14px;
  flex-shrink: 0;
  animation: shine 2s ease-in-out infinite;
}

@keyframes shine {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.result-artist {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-actions {
  display: flex;
  gap: 8px;
}

.empty-results,
.welcome-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-tertiary);
  text-align: center;
  gap: 16px;
}

.empty-results svg,
.welcome-state svg {
  opacity: 0.3;
}

.empty-results p,
.welcome-state p {
  margin: 0;
  font-size: 16px;
}

.welcome-state h3 {
  margin: 0;
  font-size: 20px;
  color: var(--text-primary);
}

.hint {
  font-size: 14px;
  opacity: 0.7;
}

.toast {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  z-index: 1000;
  color: white;
}

.toast.success {
  background: var(--success);
}

.toast.error {
  background: var(--error);
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all var(--transition-base);
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}

/* Responsive Design */
@media (max-width: 768px) {
  .search-header,
  .search-bar,
  .upload-section,
  .results-section {
    padding-left: 16px;
    padding-right: 16px;
  }
  
  .upload-section {
    padding: 24px 16px;
  }
  
  .result-item {
    grid-template-columns: 60px 1fr auto;
  }
  
  .result-cover {
    width: 60px;
    height: 60px;
  }
}
</style>
