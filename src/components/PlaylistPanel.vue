<template>
  <div class="playlist-panel">
    <div class="playlist-header">
      <h2>播放列表</h2>
      <button class="btn-icon" @click="showCreateDialog = true" title="创建新播放列表">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 4V16M4 10H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
    
    <!-- Playlist Tabs -->
    <div class="playlist-tabs">
      <button 
        v-for="playlist in playlists" 
        :key="playlist.id"
        class="playlist-tab"
        :class="{ active: currentPlaylistId === playlist.id }"
        @click="switchPlaylist(playlist.id)"
        @contextmenu.prevent="showPlaylistMenu(playlist, $event)"
      >
        <span>{{ playlist.name }}</span>
        <span class="track-count">{{ playlist.tracks.length }}</span>
      </button>
    </div>
    
    <!-- Track List -->
    <div class="track-list">
      <div v-if="currentPlaylist.tracks.length === 0" class="empty-state">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <path d="M32 56C45.2548 56 56 45.2548 56 32C56 18.7452 45.2548 8 32 8C18.7452 8 8 18.7452 8 32C8 45.2548 18.7452 56 32 56Z" stroke="currentColor" stroke-width="2"/>
          <path d="M32 20V32L40 40" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <p>播放列表为空</p>
        <p class="hint">添加本地音乐或搜索在线音乐</p>
      </div>
      
      <div 
        v-for="(track, index) in currentPlaylist.tracks" 
        :key="track.id"
        class="track-item"
        :class="{ 
          active: currentTrack?.id === track.id,
          playing: currentTrack?.id === track.id && isPlaying
        }"
        @click="playTrack(track)"
        @contextmenu.prevent="showTrackMenu(track, $event)"
      >
        <div class="track-index">
          <span v-if="currentTrack?.id !== track.id">{{ index + 1 }}</span>
          <div v-else class="playing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
        
        <div class="track-cover-small">
          <img :src="track.cover" :alt="track.title" @error="handleImageError" />
        </div>
        
        <div class="track-info-list" :title="`${track.title} - ${track.artist}`">
          <div class="track-title-list">{{ track.title }}</div>
          <div class="track-artist-list">{{ track.artist }}</div>
        </div>
        
        <div class="track-duration">{{ formatTime(track.duration) }}</div>
        
        <button 
          class="btn-icon track-action"
          @click.stop="removeFromPlaylist(track.id)"
          title="从播放列表移除"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M14 4L4 14M4 4L14 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </div>
    
    <!-- Create Playlist Dialog -->
    <transition name="fade">
      <div v-if="showCreateDialog" class="dialog-overlay" @click="showCreateDialog = false">
        <div class="dialog" @click.stop>
          <h3>创建新播放列表</h3>
          <input 
            v-model="newPlaylistName"
            type="text" 
            class="input"
            placeholder="输入播放列表名称"
            @keyup.enter="handleCreatePlaylist"
            ref="playlistNameInput"
          />
          <div class="dialog-actions">
            <button class="btn btn-secondary" @click="showCreateDialog = false">取消</button>
            <button class="btn btn-primary" @click="handleCreatePlaylist">创建</button>
          </div>
        </div>
      </div>
    </transition>
    
    <!-- Context Menu -->
    <transition name="fade">
      <div 
        v-if="contextMenu.show" 
        class="context-menu"
        :style="{ top: contextMenu.y + 'px', left: contextMenu.x + 'px' }"
        @click="contextMenu.show = false"
      >
        <button 
          v-if="contextMenu.type === 'playlist' && contextMenu.item.id !== 'default'"
          @click="handleRenamePlaylist"
        >
          重命名
        </button>
        <button 
          v-if="contextMenu.type === 'playlist' && contextMenu.item.id !== 'default'"
          @click="handleDeletePlaylist"
          class="danger"
        >
          删除
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { storeToRefs } from 'pinia'
import { useMusicStore } from '../stores/musicStore'
import { formatTime } from '../services/musicApi'

const musicStore = useMusicStore()

// 使用 storeToRefs 保持响应式
const {
  playlists,
  currentPlaylistId,
  currentTrack,
  isPlaying
} = storeToRefs(musicStore)

// 方法直接解构
const {
  playTrack,
  removeFromPlaylist,
  createPlaylist,
  deletePlaylist,
  renamePlaylist,
  switchPlaylist
} = musicStore

const currentPlaylist = computed(() => musicStore.currentPlaylist)

const showCreateDialog = ref(false)
const newPlaylistName = ref('')
const playlistNameInput = ref(null)

const contextMenu = ref({
  show: false,
  x: 0,
  y: 0,
  type: null,
  item: null
})

watch(showCreateDialog, async (val) => {
  if (val) {
    await nextTick()
    playlistNameInput.value?.focus()
  }
})

const handleCreatePlaylist = () => {
  if (newPlaylistName.value.trim()) {
    createPlaylist(newPlaylistName.value.trim())
    newPlaylistName.value = ''
    showCreateDialog.value = false
  }
}

const showPlaylistMenu = (playlist, event) => {
  contextMenu.value = {
    show: true,
    x: event.clientX,
    y: event.clientY,
    type: 'playlist',
    item: playlist
  }
}

const showTrackMenu = (track, event) => {
  contextMenu.value = {
    show: true,
    x: event.clientX,
    y: event.clientY,
    type: 'track',
    item: track
  }
}

const handleRenamePlaylist = () => {
  const newName = prompt('输入新名称:', contextMenu.value.item.name)
  if (newName && newName.trim()) {
    renamePlaylist(contextMenu.value.item.id, newName.trim())
  }
  contextMenu.value.show = false
}

const handleDeletePlaylist = () => {
  if (confirm(`确定要删除播放列表"${contextMenu.value.item.name}"吗？`)) {
    deletePlaylist(contextMenu.value.item.id)
  }
  contextMenu.value.show = false
}

const handleImageError = (e) => {
  e.target.src = '/default-cover.jpg'
}

// Close context menu when clicking outside
document.addEventListener('click', () => {
  contextMenu.value.show = false
})
</script>

<style scoped>
.playlist-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--bg-secondary);
}

.playlist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
}

.playlist-header h2 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
  color: var(--text-primary);
}

.playlist-tabs {
  display: flex;
  gap: 8px;
  padding: 16px 24px;
  border-bottom: 1px solid var(--border-color);
  overflow-x: auto;
}

.playlist-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--bg-tertiary);
  border: none;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
}

.playlist-tab:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.playlist-tab.active {
  background: var(--accent-gradient);
  color: white;
}

.track-count {
  font-size: 12px;
  padding: 2px 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
}

.track-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px 24px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-tertiary);
  text-align: center;
  gap: 16px;
}

.empty-state svg {
  opacity: 0.3;
}

.empty-state p {
  margin: 0;
  font-size: 16px;
}

.empty-state .hint {
  font-size: 14px;
  opacity: 0.7;
}

.track-item {
  display: grid;
  grid-template-columns: 32px 40px 1fr 60px 40px; /* Removed fixed album column */
  gap: 12px;
  align-items: center;
  padding: 10px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  width: 100%;
  box-sizing: border-box;
}

.track-album {
  display: none; /* Hide album in the list to save space, it's shown in the main area anyway */
}

.track-item:hover {
  background: var(--bg-hover);
}

.track-item.active {
  background: var(--bg-active);
}

.track-index {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: var(--text-tertiary);
  font-weight: 500;
}

.playing-indicator {
  display: flex;
  gap: 3px;
  align-items: flex-end;
  height: 16px;
}

.playing-indicator span {
  width: 3px;
  background: var(--accent-primary);
  border-radius: 2px;
  animation: wave 1s ease-in-out infinite;
}

.playing-indicator span:nth-child(1) {
  animation-delay: 0s;
}

.playing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.playing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

.track-cover-small {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  overflow: hidden;
  flex-shrink: 0;
}

.track-cover-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.track-info-list {
  min-width: 0;
}

.track-title-list {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.track-artist-list {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track-album {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track-duration {
  font-size: 13px;
  color: var(--text-tertiary);
  text-align: right;
}

.track-action {
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.track-item:hover .track-action {
  opacity: 1;
}

.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.dialog {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 24px;
  width: 90%;
  max-width: 400px;
  box-shadow: var(--shadow-xl);
}

.dialog h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.dialog-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 20px;
}

.context-menu {
  position: fixed;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  padding: 8px;
  z-index: 1001;
  min-width: 150px;
}

.context-menu button {
  width: 100%;
  padding: 10px 16px;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  text-align: left;
  font-size: 14px;
  color: var(--text-primary);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.context-menu button:hover {
  background: var(--bg-hover);
}

.context-menu button.danger {
  color: var(--error);
}

.fade-enter-active, .fade-leave-active {
  transition: opacity var(--transition-base);
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .track-item {
    grid-template-columns: 40px 48px 1fr 60px 40px;
  }
  
  .track-album {
    display: none;
  }
}

@media (max-width: 768px) {
  .playlist-header,
  .playlist-tabs,
  .track-list {
    padding-left: 16px;
    padding-right: 16px;
  }
  
  .track-item {
    grid-template-columns: 32px 40px 1fr 40px;
    gap: 12px;
  }
  
  .track-duration {
    display: none;
  }
  
  .track-cover-small {
    width: 40px;
    height: 40px;
  }
}
</style>
