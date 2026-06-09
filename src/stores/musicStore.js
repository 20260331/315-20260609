import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

export const useMusicStore = defineStore('music', () => {
    // ========== State ==========
    const currentTrack = ref(null)
    const playlist = ref([])
    const isPlaying = ref(false)
    const currentTime = ref(0)
    const duration = ref(0)
    const volume = ref(0.7)
    const playMode = ref('sequence') // sequence, loop, random
    const audioElement = ref(null)
    const isLoading = ref(false)
    const error = ref(null)

    // Playlists management
    const playlists = ref([
        { id: 'default', name: '默认播放列表', tracks: [] }
    ])
    const currentPlaylistId = ref('default')

    // Theme
    const theme = ref(localStorage.getItem('theme') || 'light')

    // Mini player mode
    const isMiniMode = ref(false)

    // Search results
    const searchResults = ref([])
    const isSearching = ref(false)

    // ========== Computed ==========
    const currentPlaylist = computed(() => {
        return playlists.value.find(p => p.id === currentPlaylistId.value) || playlists.value[0]
    })

    const currentIndex = computed(() => {
        if (!currentTrack.value || !currentPlaylist.value) return -1
        return currentPlaylist.value.tracks.findIndex(t => t.id === currentTrack.value.id)
    })

    const hasNext = computed(() => {
        if (playMode.value === 'loop') return true
        return currentIndex.value < currentPlaylist.value.tracks.length - 1
    })

    const hasPrevious = computed(() => {
        if (playMode.value === 'loop') return true
        return currentIndex.value > 0
    })

    const progress = computed(() => {
        if (!duration.value) return 0
        return (currentTime.value / duration.value) * 100
    })

    // ========== Actions ==========

    // Initialize audio element
    const initAudio = (audio) => {
        audioElement.value = audio

        audio.addEventListener('timeupdate', () => {
            currentTime.value = audio.currentTime
        })

        audio.addEventListener('loadedmetadata', () => {
            duration.value = audio.duration
        })

        audio.addEventListener('ended', () => {
            handleTrackEnd()
        })

        audio.addEventListener('error', (e) => {
            error.value = '播放失败，请检查文件格式或网络连接'
            isLoading.value = false
            console.error('Audio error:', e)
        })

        audio.addEventListener('loadstart', () => {
            isLoading.value = true
        })

        audio.addEventListener('canplay', () => {
            isLoading.value = false
        })

        // Set initial volume
        audio.volume = volume.value
    }

    // Play track
    const playTrack = async (track) => {
        if (!audioElement.value) {
            console.error('❌ Audio element 未初始化')
            return
        }

        console.log('========== 开始播放歌曲 ==========')
        console.log('歌曲信息:', {
            id: track.id,
            title: track.title,
            artist: track.artist,
            source: track.source
        })

        try {
            isLoading.value = true
            error.value = null

            // 如果是同一首歌且已经有音频源，则切换播放状态
            if (currentTrack.value?.id === track.id && audioElement.value.src) {
                console.log('相同歌曲，切换播放状态')
                await togglePlay()
                isLoading.value = false
                return
            }

            // 先设置当前歌曲，这样界面会立即更新
            currentTrack.value = track
            console.log('✅ 已设置 currentTrack:', currentTrack.value.title)

            // 如果是网易云音乐，需要先获取真实的播放 URL
            let playUrl = track.url
            if (track.source === 'netease' && track.id) {
                console.log('网易云音乐，需要获取真实播放地址...')
                const { getMusicUrl } = await import('../services/musicApi')
                const realUrl = await getMusicUrl(track.id)

                if (realUrl) {
                    playUrl = realUrl
                    console.log('✅ 使用真实播放地址')
                } else {
                    // VIP 歌曲或已下架，显示友好提示
                    const vipError = new Error('VIP_REQUIRED')
                    vipError.isVipError = true
                    vipError.trackTitle = track.title
                    throw vipError
                }
            } else {
                console.log('使用歌曲自带的 URL:', playUrl)
            }

            console.log('设置音频源:', playUrl)
            audioElement.value.src = playUrl
            audioElement.value.load() // 强制重新加载资源

            console.log('开始播放...')
            try {
                await audioElement.value.play()
                isPlaying.value = true
                console.log('✅ 播放成功')
            } catch (playErr) {
                if (playErr.name === 'NotAllowedError') {
                    throw new Error('播放被浏览器拦截，请先点击页面任意位置激活播放器')
                }
                throw playErr
            }

            // Save to history
            savePlayHistory(track)
        } catch (err) {
            // 特殊处理 VIP 错误
            if (err.isVipError) {
                error.value = `《${err.trackTitle}》需要VIP会员或已下架，请尝试其他歌曲`
                console.warn('⚠️ VIP 歌曲:', err.trackTitle)
            } else {
                error.value = '播放失败: ' + err.message
                console.error('❌ 播放错误:', err)
                console.error('错误详情:', {
                    name: err.name,
                    message: err.message,
                    stack: err.stack
                })
            }
            isPlaying.value = false

            // 清空当前歌曲，避免界面显示错误状态
            if (err.isVipError) {
                currentTrack.value = null
            }
        } finally {
            isLoading.value = false
            console.log('========== 播放流程结束 ==========')
        }
    }

    // Toggle play/pause
    const togglePlay = async () => {
        if (!audioElement.value || !currentTrack.value) return

        try {
            if (isPlaying.value) {
                audioElement.value.pause()
                isPlaying.value = false
            } else {
                await audioElement.value.play()
                isPlaying.value = true
            }
        } catch (err) {
            error.value = '播放控制失败: ' + err.message
            console.error('Toggle play error:', err)
        }
    }

    // Play next track
    const playNext = () => {
        if (!currentPlaylist.value.tracks.length) return

        let nextIndex

        if (playMode.value === 'random') {
            nextIndex = Math.floor(Math.random() * currentPlaylist.value.tracks.length)
        } else if (playMode.value === 'loop') {
            nextIndex = (currentIndex.value + 1) % currentPlaylist.value.tracks.length
        } else {
            nextIndex = currentIndex.value + 1
            if (nextIndex >= currentPlaylist.value.tracks.length) {
                // End of playlist
                isPlaying.value = false
                return
            }
        }

        playTrack(currentPlaylist.value.tracks[nextIndex])
    }

    // Play previous track
    const playPrevious = () => {
        if (!currentPlaylist.value.tracks.length) return

        let prevIndex

        if (playMode.value === 'random') {
            prevIndex = Math.floor(Math.random() * currentPlaylist.value.tracks.length)
        } else if (playMode.value === 'loop') {
            prevIndex = (currentIndex.value - 1 + currentPlaylist.value.tracks.length) % currentPlaylist.value.tracks.length
        } else {
            prevIndex = currentIndex.value - 1
            if (prevIndex < 0) return
        }

        playTrack(currentPlaylist.value.tracks[prevIndex])
    }

    // Handle track end
    const handleTrackEnd = () => {
        if (playMode.value === 'loop' && currentIndex.value === currentPlaylist.value.tracks.length - 1) {
            // Loop back to first track
            playTrack(currentPlaylist.value.tracks[0])
        } else if (hasNext.value) {
            playNext()
        } else {
            isPlaying.value = false
        }
    }

    // Seek to position
    const seek = (time) => {
        if (!audioElement.value) return
        audioElement.value.currentTime = time
        currentTime.value = time
    }

    // Set volume
    const setVolume = (val) => {
        volume.value = Math.max(0, Math.min(1, val))
        if (audioElement.value) {
            audioElement.value.volume = volume.value
        }
    }

    // Toggle play mode
    const togglePlayMode = () => {
        const modes = ['sequence', 'loop', 'random']
        const currentModeIndex = modes.indexOf(playMode.value)
        playMode.value = modes[(currentModeIndex + 1) % modes.length]
    }

    // Add track to playlist
    const addToPlaylist = (track, playlistId = currentPlaylistId.value) => {
        const playlist = playlists.value.find(p => p.id === playlistId)
        if (!playlist) return

        // Check if track already exists
        if (playlist.tracks.some(t => t.id === track.id)) {
            return
        }

        playlist.tracks.push(track)
        savePlaylists()
    }

    // Remove track from playlist
    const removeFromPlaylist = (trackId, playlistId = currentPlaylistId.value) => {
        const playlist = playlists.value.find(p => p.id === playlistId)
        if (!playlist) return

        playlist.tracks = playlist.tracks.filter(t => t.id !== trackId)
        savePlaylists()
    }

    // Create new playlist
    const createPlaylist = (name) => {
        const newPlaylist = {
            id: Date.now().toString(),
            name,
            tracks: []
        }
        playlists.value.push(newPlaylist)
        savePlaylists()
        return newPlaylist
    }

    // Delete playlist
    const deletePlaylist = (playlistId) => {
        if (playlistId === 'default') return // Can't delete default playlist

        playlists.value = playlists.value.filter(p => p.id !== playlistId)

        if (currentPlaylistId.value === playlistId) {
            currentPlaylistId.value = 'default'
        }

        savePlaylists()
    }

    // Rename playlist
    const renamePlaylist = (playlistId, newName) => {
        const playlist = playlists.value.find(p => p.id === playlistId)
        if (playlist) {
            playlist.name = newName
            savePlaylists()
        }
    }

    // Switch playlist
    const switchPlaylist = (playlistId) => {
        currentPlaylistId.value = playlistId
    }

    // Toggle theme
    const toggleTheme = () => {
        theme.value = theme.value === 'light' ? 'dark' : 'light'
        localStorage.setItem('theme', theme.value)
        document.documentElement.setAttribute('data-theme', theme.value)
    }

    // Toggle mini mode
    const toggleMiniMode = () => {
        isMiniMode.value = !isMiniMode.value
    }

    const isLocalTrack = (track) => {
        return track && track.source === 'local'
    }

    const sanitizeTrackForStorage = (track) => {
        if (isLocalTrack(track)) {
            return null
        }
        const { file, ...safeTrack } = track
        return safeTrack
    }

    const sanitizePlaylistForStorage = (playlist) => {
        return {
            ...playlist,
            tracks: playlist.tracks
                .map(sanitizeTrackForStorage)
                .filter(t => t !== null)
        }
    }

    // Save playlists to localStorage
    const savePlaylists = () => {
        const sanitizedPlaylists = playlists.value.map(sanitizePlaylistForStorage)
        localStorage.setItem('playlists', JSON.stringify(sanitizedPlaylists))
    }

    // Load playlists from localStorage
    const loadPlaylists = () => {
        const saved = localStorage.getItem('playlists')
        if (saved) {
            try {
                const loaded = JSON.parse(saved)
                playlists.value = loaded.map(pl => ({
                    ...pl,
                    tracks: pl.tracks.filter(t => !isLocalTrack(t))
                }))
            } catch (err) {
                console.error('Failed to load playlists:', err)
            }
        }
    }

    // Save play history
    const savePlayHistory = (track) => {
        if (isLocalTrack(track)) {
            return
        }
        const history = JSON.parse(localStorage.getItem('playHistory') || '[]')
        history.unshift({
            ...sanitizeTrackForStorage(track),
            playedAt: Date.now()
        })
        localStorage.setItem('playHistory', JSON.stringify(history.slice(0, 50)))
    }

    // Save current position for resume
    const savePosition = () => {
        if (currentTrack.value && !isLocalTrack(currentTrack.value)) {
            localStorage.setItem('lastTrack', JSON.stringify({
                track: sanitizeTrackForStorage(currentTrack.value),
                time: currentTime.value
            }))
        } else {
            localStorage.removeItem('lastTrack')
        }
    }

    // Load last position
    const loadLastPosition = () => {
        const saved = localStorage.getItem('lastTrack')
        if (saved) {
            try {
                const { track, time } = JSON.parse(saved)
                if (!isLocalTrack(track) && track.url) {
                    currentTrack.value = track
                    if (audioElement.value) {
                        audioElement.value.src = track.url
                        audioElement.value.currentTime = time
                    }
                } else {
                    localStorage.removeItem('lastTrack')
                }
            } catch (err) {
                console.error('Failed to load last position:', err)
                localStorage.removeItem('lastTrack')
            }
        }
    }

    const cleanupLegacyLocalData = () => {
        try {
            const historyStr = localStorage.getItem('playHistory')
            if (historyStr) {
                const history = JSON.parse(historyStr)
                const cleanedHistory = history.filter(t => !isLocalTrack(t))
                if (cleanedHistory.length !== history.length) {
                    localStorage.setItem('playHistory', JSON.stringify(cleanedHistory))
                }
            }
        } catch (err) {
            console.error('Failed to cleanup legacy history:', err)
        }
    }

    // Clear error
    const clearError = () => {
        error.value = null
    }

    // ========== Watchers ==========
    watch(currentTime, () => {
        if (Math.floor(currentTime.value) % 5 === 0) {
            savePosition()
        }
    })

    // Initialize theme
    document.documentElement.setAttribute('data-theme', theme.value)

    // Cleanup legacy data first
    cleanupLegacyLocalData()

    // Load saved data
    loadPlaylists()
    loadLastPosition()

    return {
        // State
        currentTrack,
        playlist,
        isPlaying,
        currentTime,
        duration,
        volume,
        playMode,
        isLoading,
        error,
        playlists,
        currentPlaylistId,
        theme,
        isMiniMode,
        searchResults,
        isSearching,

        // Computed
        currentPlaylist,
        currentIndex,
        hasNext,
        hasPrevious,
        progress,

        // Actions
        initAudio,
        playTrack,
        togglePlay,
        playNext,
        playPrevious,
        seek,
        setVolume,
        togglePlayMode,
        addToPlaylist,
        removeFromPlaylist,
        createPlaylist,
        deletePlaylist,
        renamePlaylist,
        switchPlaylist,
        toggleTheme,
        toggleMiniMode,
        clearError,

        // Audio element (for visualizer)
        audioElement
    }
})
