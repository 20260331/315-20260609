<template>
  <div class="app-container">
    <!-- Header -->
    <header class="app-header">
      <div class="header-left">
        <div class="logo">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="14" stroke="url(#gradient)" stroke-width="2"/>
            <path d="M16 8V16L22 22" stroke="url(#gradient)" stroke-width="2" stroke-linecap="round"/>
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="32" y2="32">
                <stop offset="0%" stop-color="#6366f1"/>
                <stop offset="100%" stop-color="#8b5cf6"/>
              </linearGradient>
            </defs>
          </svg>
          <h1 class="gradient-text">Music Player Pro</h1>
        </div>
      </div>
      
      <div class="header-right">
        <button 
          class="btn-icon"
          @click="toggleMiniMode"
          :title="isMiniMode ? '退出迷你模式' : '迷你模式'"
        >
          <svg v-if="!isMiniMode" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M4 14H8V18M16 6H12V2M4 18L8 14M16 2L12 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M14 10H18V14M6 10H2V6M14 10L18 6M6 10L2 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </header>
    
    <!-- Main Content -->
    <main class="app-main" :class="{ 'mini-mode': isMiniMode }">
      <div v-if="!isMiniMode" class="main-grid">
        <!-- Left Panel: Search & Upload -->
        <aside class="left-panel">
          <SearchPanel />
        </aside>
        
        <!-- Center Panel: Visualizer & Current Track -->
        <section class="center-panel">
          <div class="visualizer-section">
            <MusicVisualizer :type="visualizerType" />
            
            <!-- Visualizer Controls -->
            <div class="visualizer-controls">
              <button 
                v-for="type in ['bars', 'wave', 'circular']" 
                :key="type"
                class="btn-icon"
                :class="{ active: visualizerType === type }"
                @click="visualizerType = type"
                :title="visualizerLabels[type]"
              >
                <svg v-if="type === 'bars'" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M3 17V10M10 17V3M17 17V7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                <svg v-else-if="type === 'wave'" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M2 10C2 10 4 6 6 6C8 6 8 14 10 14C12 14 12 6 14 6C16 6 18 10 18 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="2"/>
                  <circle cx="10" cy="10" r="3" fill="currentColor"/>
                </svg>
              </button>
            </div>
          </div>
          
          <!-- Current Track Display -->
          <div class="current-track-display" v-if="currentTrack">
            <div class="track-cover-large">
              <img :src="currentTrack.cover" :alt="currentTrack.title" @error="handleImageError" />
              <div class="cover-glow" :style="{ backgroundImage: `url(${currentTrack.cover})` }"></div>
            </div>
            <div class="track-info-large">
              <h2 class="track-title-large">{{ currentTrack.title }}</h2>
              <p class="track-artist-large">{{ currentTrack.artist }}</p>
              <p class="track-album-large">{{ currentTrack.album }}</p>
            </div>
          </div>
          
          <div v-else class="no-track-display">
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
              <circle cx="60" cy="60" r="50" stroke="currentColor" stroke-width="2" opacity="0.2"/>
              <path d="M60 30V60L80 80" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.2"/>
            </svg>
            <h3>未播放音乐</h3>
            <p>选择一首歌曲开始播放</p>
          </div>
        </section>
        
        <!-- Right Panel: Playlist -->
        <aside class="right-panel">
          <PlaylistPanel />
        </aside>
      </div>
      
      <!-- Mini Mode Display -->
      <div v-else class="mini-display">
        <div class="mini-track-info">
          <div class="mini-cover">
            <img :src="currentTrack?.cover || '/default-cover.jpg'" :alt="currentTrack?.title" @error="handleImageError" />
          </div>
          <div class="mini-details">
            <div class="mini-title">{{ currentTrack?.title || '未播放' }}</div>
            <div class="mini-artist">{{ currentTrack?.artist || '-' }}</div>
          </div>
        </div>
      </div>
    </main>
    
    <!-- Player Controls (Always Visible) -->
    <footer class="app-footer">
      <PlayerControls />
    </footer>
    
    <!-- Hidden Audio Element -->
    <audio ref="audioElement" @loadedmetadata="handleAudioReady"></audio>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useMusicStore } from './stores/musicStore'
import SearchPanel from './components/SearchPanel.vue'
import PlaylistPanel from './components/PlaylistPanel.vue'
import PlayerControls from './components/PlayerControls.vue'
import MusicVisualizer from './components/MusicVisualizer.vue'

const musicStore = useMusicStore()

// 使用 storeToRefs 保持响应式
const { currentTrack, isMiniMode } = storeToRefs(musicStore)
const { toggleMiniMode } = musicStore

const audioElement = ref(null)
const visualizerType = ref('bars')

const visualizerLabels = {
  bars: '柱状图',
  wave: '波形图',
  circular: '圆形'
}

onMounted(() => {
  if (audioElement.value) {
    musicStore.initAudio(audioElement.value)
  }
})

const handleAudioReady = () => {
  console.log('Audio ready')
}

const handleImageError = (e) => {
  e.target.src = '/default-cover.jpg'
}
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 32px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo h1 {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-main {
  flex: 1;
  overflow: hidden;
  background: var(--bg-primary);
}

.main-grid {
  display: grid;
  grid-template-columns: 380px 1fr 380px;
  height: 100%;
  gap: 1px;
  background: var(--border-color);
}

.left-panel,
.center-panel,
.right-panel {
  background: var(--bg-secondary);
  overflow: hidden;
}

.center-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px;
  gap: 32px;
  background: var(--bg-primary);
}

.visualizer-section {
  position: relative;
  width: 100%;
  max-width: 600px;
  height: 300px;
  background: var(--bg-secondary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.visualizer-controls {
  position: absolute;
  bottom: 16px;
  right: 16px;
  display: flex;
  gap: 8px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  padding: 8px;
  border-radius: var(--radius-md);
}

.visualizer-controls .btn-icon {
  color: white;
}

.visualizer-controls .btn-icon.active {
  background: var(--accent-gradient);
}

.current-track-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  text-align: center;
  max-width: 500px;
}

.track-cover-large {
  position: relative;
  width: 280px;
  height: 280px;
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-xl);
  animation: fadeIn 0.5s ease-out;
}

.track-cover-large img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: relative;
  z-index: 1;
}

.cover-glow {
  position: absolute;
  inset: -50%;
  background-size: cover;
  background-position: center;
  filter: blur(60px);
  opacity: 0.3;
  z-index: 0;
}

.track-info-large {
  animation: fadeIn 0.5s ease-out 0.1s backwards;
}

.track-title-large {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 12px 0;
  color: var(--text-primary);
}

.track-artist-large {
  font-size: 20px;
  color: var(--text-secondary);
  margin: 0 0 8px 0;
}

.track-album-large {
  font-size: 16px;
  color: var(--text-tertiary);
  margin: 0;
}

.no-track-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: var(--text-tertiary);
  text-align: center;
}

.no-track-display h3 {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  color: var(--text-secondary);
}

.no-track-display p {
  font-size: 16px;
  margin: 0;
}

.mini-display {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 32px;
}

.mini-track-info {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 32px;
  background: var(--bg-secondary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
}

.mini-cover {
  width: 120px;
  height: 120px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.mini-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mini-details {
  max-width: 300px;
}

.mini-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-artist {
  font-size: 18px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-footer {
  background: var(--bg-secondary);
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
  z-index: 10;
}

/* Responsive Design */
@media (max-width: 1400px) {
  .main-grid {
    grid-template-columns: 320px 1fr 320px;
  }
}

@media (max-width: 1024px) {
  .main-grid {
    grid-template-columns: 1fr;
  }
  
  .left-panel,
  .right-panel {
    display: none;
  }
  
  .center-panel {
    padding: 24px;
  }
  
  .track-cover-large {
    width: 220px;
    height: 220px;
  }
  
  .track-title-large {
    font-size: 28px;
  }
}

@media (max-width: 768px) {
  .app-header {
    padding: 12px 16px;
  }
  
  .logo h1 {
    font-size: 18px;
  }
  
  .center-panel {
    padding: 16px;
    gap: 24px;
  }
  
  .visualizer-section {
    height: 200px;
  }
  
  .track-cover-large {
    width: 180px;
    height: 180px;
  }
  
  .track-title-large {
    font-size: 24px;
  }
  
  .track-artist-large {
    font-size: 18px;
  }
  
  .mini-track-info {
    padding: 24px;
  }
  
  .mini-cover {
    width: 80px;
    height: 80px;
  }
  
  .mini-title {
    font-size: 20px;
  }
  
  .mini-artist {
    font-size: 16px;
  }
}
</style>
