<template>
  <div class="player-controls" :class="{ 'mini-mode': isMiniMode }">
    <!-- Error Toast -->
    <transition name="fade">
      <div v-if="error" class="error-toast" @click="clearError">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 18C14.4183 18 18 14.4183 18 10C18 5.58172 14.4183 2 10 2C5.58172 2 2 5.58172 2 10C2 14.4183 5.58172 18 10 18Z" stroke="currentColor" stroke-width="2"/>
          <path d="M10 6V10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M10 14H10.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span>{{ error }}</span>
      </div>
    </transition>
    
    <!-- Current Track Info -->
    <div class="track-info">
      <div class="track-cover">
        <img 
          :src="currentTrack?.cover || '/default-cover.jpg'" 
          :alt="currentTrack?.title || '未播放'"
          @error="handleImageError"
        />
        <div v-if="isLoading" class="loading-overlay">
          <div class="spinner"></div>
        </div>
      </div>
      <div class="track-details">
        <h3 class="track-title">{{ currentTrack?.title || '未播放' }}</h3>
        <p class="track-artist">{{ currentTrack?.artist || '-' }}</p>
      </div>
    </div>
    
    <!-- Progress Bar -->
    <div class="progress-section">
      <div class="progress-bar-container">
        <input 
          type="range" 
          class="progress-bar"
          :value="currentTime"
          :max="duration || 100"
          @input="handleSeek"
          :disabled="!currentTrack"
        />
        <div class="progress-fill" :style="{ width: progress + '%' }"></div>
      </div>
      <div class="time-display">
        <span class="current-time">{{ formatTime(currentTime) }}</span>
        <span class="duration">{{ formatTime(duration) }}</span>
      </div>
    </div>
    
    <!-- Control Buttons -->
    <div class="control-buttons">
      <button 
        class="btn-icon control-btn"
        @click="togglePlayMode"
        :title="playModeText"
      >
        <!-- 顺序播放 -->
        <svg v-if="playMode === 'sequence'" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M3 7L21 7M3 12L21 12M3 17L21 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M17 3L21 7L17 11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <!-- 循环播放 -->
        <svg v-else-if="playMode === 'loop'" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M17 1L21 5L17 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M3 11V9C3 7.93913 3.42143 6.92172 4.17157 6.17157C4.92172 5.42143 5.93913 5 7 5H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M7 23L3 19L7 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M21 13V15C21 16.0609 20.5786 17.0783 19.8284 17.8284C19.0783 18.5786 18.0609 19 17 19H3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <!-- 随机播放 -->
        <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M18 3L22 7L18 11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M18 13L22 17L18 21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M2 7H8C9.06087 7 10.0783 7.42143 10.8284 8.17157C11.5786 8.92172 12 9.93913 12 11V13C12 14.0609 12.4214 15.0783 13.1716 15.8284C13.9217 16.5786 14.9391 17 16 17H22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M2 17H8C9.06087 17 10.0783 16.5786 10.8284 15.8284C11.5786 15.0783 12 14.0609 12 13V11C12 9.93913 12.4214 8.92172 13.1716 8.17157C13.9217 7.42143 14.9391 7 16 7H22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      
      <button 
        class="btn-icon control-btn"
        @click="playPrevious"
        :disabled="!hasPrevious"
        title="上一曲"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M19 20L9 12L19 4V20Z" fill="currentColor"/>
          <path d="M5 19V5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      
      <button 
        class="btn-icon play-btn"
        @click="togglePlay"
        :disabled="!currentTrack || isLoading"
        title="播放/暂停"
      >
        <svg v-if="!isPlaying" width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M10 8L24 16L10 24V8Z" fill="currentColor"/>
        </svg>
        <svg v-else width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M10 8H14V24H10V8Z" fill="currentColor"/>
          <path d="M18 8H22V24H18V8Z" fill="currentColor"/>
        </svg>
      </button>
      
      <button 
        class="btn-icon control-btn"
        @click="playNext"
        :disabled="!hasNext"
        title="下一曲"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M5 4L15 12L5 20V4Z" fill="currentColor"/>
          <path d="M19 5V19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      
      <div class="volume-control">
        <button class="btn-icon control-btn" @click="toggleMute" title="音量">
          <svg v-if="volume > 0.5" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M11 5L6 9H2V15H6L11 19V5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M15.54 8.46C16.4774 9.39764 17.0039 10.6692 17.0039 11.995C17.0039 13.3208 16.4774 14.5924 15.54 15.53M19.07 4.93C20.9447 6.80528 21.9979 9.34836 21.9979 12C21.9979 14.6516 20.9447 17.1947 19.07 19.07" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <svg v-else-if="volume > 0" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M11 5L6 9H2V15H6L11 19V5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M15.54 8.46C16.4774 9.39764 17.0039 10.6692 17.0039 11.995C17.0039 13.3208 16.4774 14.5924 15.54 15.53" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M11 5L6 9H2V15H6L11 19V5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M23 9L17 15M17 9L23 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <input 
          type="range" 
          class="volume-slider"
          :value="volume * 100"
          @input="handleVolumeChange"
          min="0"
          max="100"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useMusicStore } from '../stores/musicStore'
import { formatTime } from '../services/musicApi'

const musicStore = useMusicStore()

// 使用 storeToRefs 保持响应式
const {
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  playMode,
  isLoading,
  error,
  progress,
  hasNext,
  hasPrevious,
  isMiniMode
} = storeToRefs(musicStore)

// 方法直接解构
const {
  togglePlay,
  playNext,
  playPrevious,
  seek,
  setVolume,
  togglePlayMode,
  clearError
} = musicStore

const playModeText = computed(() => {
  const modes = {
    sequence: '顺序播放',
    loop: '循环播放',
    random: '随机播放'
  }
  return modes[playMode.value] || '顺序播放'
})

const handleSeek = (e) => {
  seek(parseFloat(e.target.value))
}

const handleVolumeChange = (e) => {
  setVolume(parseFloat(e.target.value) / 100)
}

const toggleMute = () => {
  if (volume > 0) {
    setVolume(0)
  } else {
    setVolume(0.7)
  }
}

const handleImageError = (e) => {
  e.target.src = '/default-cover.jpg'
}
</script>

<style scoped>
.player-controls {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  gap: 24px;
  padding: 20px 32px;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
  align-items: center;
  position: relative;
}

.error-toast {
  position: absolute;
  top: -60px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: var(--error);
  color: white;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  z-index: 1000;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.track-info {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.track-cover {
  position: relative;
  width: 64px;
  height: 64px;
  border-radius: var(--radius-md);
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: var(--shadow-md);
}

.track-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.loading-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.track-details {
  min-width: 0;
  flex: 1;
}

.track-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track-artist {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.progress-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-bar-container {
  position: relative;
  height: 6px;
  background: var(--bg-tertiary);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: var(--accent-gradient);
  border-radius: 3px;
  transition: width 0.1s linear;
  pointer-events: none;
}

.progress-bar {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
}

.progress-bar::-webkit-slider-thumb {
  opacity: 1;
  width: 14px;
  height: 14px;
  background: white;
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.time-display {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-tertiary);
  padding: 0 4px;
}

.control-buttons {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.control-btn {
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}

.control-btn:hover:not(:disabled) {
  color: var(--text-primary);
  background: var(--bg-hover);
  transform: scale(1.1);
}

.control-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.play-btn {
  width: 56px;
  height: 56px;
  background: var(--accent-gradient);
  color: white;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.play-btn:hover:not(:disabled) {
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
  transform: scale(1.05);
}

.play-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.volume-slider {
  width: 100px;
  height: 4px;
  background: var(--bg-tertiary);
  border-radius: 2px;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  background: var(--accent-primary);
  border-radius: 50%;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.volume-slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.volume-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  background: var(--accent-primary);
  border-radius: 50%;
  cursor: pointer;
  border: none;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .player-controls {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .control-buttons {
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .player-controls {
    padding: 16px;
  }
  
  .track-cover {
    width: 48px;
    height: 48px;
  }
  
  .volume-control {
    display: none;
  }
}
</style>
