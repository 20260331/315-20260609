import axios from 'axios'

// 本地 API 优先，然后是备用服务器
// 注意：请确保 API 服务运行在 4000 端口（避免与前端 3000 端口冲突）
const API_SERVERS = [
    'http://localhost:4000',      // 本地部署的 API（优先）- 请用 PORT=4000 启动
    'http://127.0.0.1:4000',      // 备用地址
    'http://localhost:3000',      // 如果 API 在 3000 端口
    'https://netease-api.lxmusic.workers.dev',
    'https://music.ghxi.com',
    'https://api.injahow.cn/meting',
    'https://netease-cloud-music-api-rouge-six.vercel.app',
    'https://netease-cloud-music-api-psi-gray.vercel.app'
]

let currentApiIndex = 0

/**
 * 获取当前可用的 API 地址
 */
const getApiUrl = () => {
    return API_SERVERS[currentApiIndex % API_SERVERS.length]
}

/**
 * 切换到下一个 API 地址
 */
const switchToNextApi = () => {
    currentApiIndex++
    if (currentApiIndex < API_SERVERS.length) {
        console.log(`切换到备用 API (${currentApiIndex + 1}/${API_SERVERS.length}): ${getApiUrl()}`)
    }
}

/**
 * 搜索音乐
 * @param {string} keyword - 搜索关键词
 * @param {number} limit - 返回结果数量
 * @returns {Promise<Array>} 搜索结果
 */
export const searchMusic = async (keyword, limit = 30) => {
    console.log('========== 开始搜索 ==========')
    console.log('搜索关键词:', keyword)
    console.log('当前 API 服务器:', getApiUrl())

    if (!keyword || !keyword.trim()) {
        console.log('关键词为空，获取热门歌曲')
        return getHotSongs()
    }

    let lastError = null

    // 尝试所有 API 地址
    for (let i = 0; i < API_SERVERS.length; i++) {
        try {
            const apiUrl = getApiUrl()
            const requestUrl = `${apiUrl}/cloudsearch?keywords=${encodeURIComponent(keyword)}&limit=${limit}&type=1`

            console.log(`[尝试 ${i + 1}/${API_SERVERS.length}] 请求 URL:`, requestUrl)

            const response = await axios.get(requestUrl, {
                timeout: 15000,
                headers: {
                    'Content-Type': 'application/json'
                }
            })

            console.log('API 响应状态:', response.status)
            console.log('API 响应数据:', response.data)

            if (response.data && response.data.result && response.data.result.songs) {
                const songs = response.data.result.songs.map(song => {
                    // fee: 0=免费, 1=VIP, 4=购买专辑, 8=低音质免费
                    const fee = song.fee || 0
                    const isVip = fee === 1 || fee === 4
                    const isFree = fee === 0 || fee === 8

                    return {
                        id: song.id,
                        title: song.name,
                        artist: song.ar.map(a => a.name).join(' / '),
                        album: song.al.name,
                        duration: Math.floor(song.dt / 1000),
                        cover: song.al.picUrl + '?param=300y300',
                        source: 'netease',
                        artistId: song.ar[0].id,
                        albumId: song.al.id,
                        fee: fee,
                        isVip: isVip,
                        isFree: isFree,
                        vipBadge: isVip ? 'VIP' : (isFree ? '' : '付费')
                    }
                })

                console.log(`✅ 成功获取 ${songs.length} 首歌曲`)
                const freeCount = songs.filter(s => s.isFree).length
                const vipCount = songs.filter(s => s.isVip).length
                console.log(`   - 免费歌曲: ${freeCount} 首`)
                console.log(`   - VIP歌曲: ${vipCount} 首`)
                console.log('歌曲列表:', songs.map(s => `${s.title} - ${s.artist} ${s.vipBadge ? `[${s.vipBadge}]` : ''}`))
                return songs
            } else {
                console.warn('⚠️ API 返回数据格式不正确:', response.data)
            }

            // 如果没有结果，尝试下一个 API
            switchToNextApi()
        } catch (error) {
            console.error(`❌ API ${getApiUrl()} 请求失败:`)
            console.error('错误类型:', error.name)
            console.error('错误信息:', error.message)
            if (error.response) {
                console.error('响应状态:', error.response.status)
                console.error('响应数据:', error.response.data)
            }
            lastError = error
            switchToNextApi()
        }
    }

    // 所有 API 都失败
    console.error('========== 所有 API 都失败 ==========')
    console.error('最后的错误:', lastError)

    throw new Error(`无法连接到音乐 API 服务。请确保：
1. API 服务正在运行 (http://localhost:3000)
2. 没有防火墙阻止
3. 端口 3000 没有被占用

错误详情: ${lastError?.message || '未知错误'}`)
}

/**
 * 获取热门歌曲
 * @param {number} limit - 返回结果数量
 * @returns {Promise<Array>} 热门歌曲列表
 */
const getHotSongs = async (limit = 30) => {
    try {
        const apiUrl = getApiUrl()
        console.log('获取热门歌曲')

        const response = await axios.get(`${apiUrl}/top/song`, {
            params: {
                type: 0, // 0: 全部
                limit: limit
            },
            timeout: 10000
        })

        if (response.data && response.data.data) {
            const songs = response.data.data.map(song => ({
                id: song.id,
                title: song.name,
                artist: song.ar.map(a => a.name).join(' / '),
                album: song.al.name,
                duration: Math.floor(song.dt / 1000),
                cover: song.al.picUrl + '?param=300y300',
                source: 'netease',
                artistId: song.ar[0].id,
                albumId: song.al.id
            }))

            console.log(`成功获取 ${songs.length} 首热门歌曲`)
            return songs
        }
    } catch (error) {
        console.error('获取热门歌曲失败:', error.message)
    }

    // 失败时返回模拟数据
    return getMockSearchResults('')
}

/**
 * 获取音乐播放地址
 * @param {string|number} id - 音乐ID
 * @returns {Promise<string>} 播放地址
 */
export const getMusicUrl = async (id) => {
    console.log(`========== 获取播放地址 ==========`)
    console.log(`歌曲 ID: ${id}`)

    let lastError = null

    // 尝试所有 API 地址
    for (let i = 0; i < API_SERVERS.length; i++) {
        try {
            const apiUrl = getApiUrl()
            console.log(`[尝试 ${i + 1}/${API_SERVERS.length}] API 地址: ${apiUrl}`)

            const requestUrl = `${apiUrl}/song/url?id=${id}&br=320000`
            console.log(`请求 URL: ${requestUrl}`)

            const response = await axios.get(requestUrl, {
                timeout: 10000 // 缩短超时时间以便快速重试
            })

            console.log('API 响应状态:', response.status)

            if (response.data && response.data.data && response.data.data[0]) {
                const url = response.data.data[0].url
                if (url) {
                    console.log('✅ 获取播放地址成功:', url)
                    return url
                } else {
                    console.warn('⚠️ 播放地址为空，可能该 API 服务器无法解析此曲')
                    // 地址为空通常意味着该服务器无法解析，尝试下一个
                    switchToNextApi()
                }
            } else {
                console.warn('⚠️ API 返回数据格式不正确:', response.data)
                switchToNextApi()
            }
        } catch (error) {
            console.error(`❌ API ${getApiUrl()} 请求失败:`, error.message)
            lastError = error
            switchToNextApi()
        }
    }

    console.error('❌ 所有 API 都无法获取播放地址')
    return null
}

/**
 * 获取歌词
 * @param {string|number} id - 音乐ID
 * @returns {Promise<string>} 歌词内容
 */
export const getLyrics = async (id) => {
    try {
        const apiUrl = getApiUrl()
        console.log(`获取歌曲 ${id} 的歌词`)

        const response = await axios.get(`${apiUrl}/lyric`, {
            params: {
                id: id
            },
            timeout: 10000
        })

        if (response.data && response.data.lrc && response.data.lrc.lyric) {
            console.log('获取歌词成功')
            return response.data.lrc.lyric
        }

        console.warn('未获取到歌词')
        return ''
    } catch (error) {
        console.error('获取歌词失败:', error.message)
        return ''
    }
}

/**
 * 模拟搜索结果（备选方案）
 * 包含多个艺术家的热门歌曲
 */
const getMockSearchResults = (keyword) => {
    const mockData = [
        // 周杰伦
        {
            id: 'mock-1',
            title: '晴天',
            artist: '周杰伦',
            album: '叶惠美',
            duration: 269,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
            cover: 'https://picsum.photos/300/300?random=1',
            source: 'mock'
        },
        {
            id: 'mock-2',
            title: '七里香',
            artist: '周杰伦',
            album: '七里香',
            duration: 299,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
            cover: 'https://picsum.photos/300/300?random=2',
            source: 'mock'
        },
        {
            id: 'mock-3',
            title: '稻香',
            artist: '周杰伦',
            album: '魔杰座',
            duration: 223,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
            cover: 'https://picsum.photos/300/300?random=3',
            source: 'mock'
        },
        {
            id: 'mock-4',
            title: '青花瓷',
            artist: '周杰伦',
            album: '我很忙',
            duration: 228,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
            cover: 'https://picsum.photos/300/300?random=4',
            source: 'mock'
        },
        {
            id: 'mock-5',
            title: '夜曲',
            artist: '周杰伦',
            album: '十一月的萧邦',
            duration: 214,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
            cover: 'https://picsum.photos/300/300?random=5',
            source: 'mock'
        },
        // 林俊杰
        {
            id: 'mock-6',
            title: '江南',
            artist: '林俊杰',
            album: '第二天堂',
            duration: 248,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
            cover: 'https://picsum.photos/300/300?random=6',
            source: 'mock'
        },
        {
            id: 'mock-7',
            title: '曹操',
            artist: '林俊杰',
            album: '曹操',
            duration: 225,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
            cover: 'https://picsum.photos/300/300?random=7',
            source: 'mock'
        },
        {
            id: 'mock-8',
            title: '修炼爱情',
            artist: '林俊杰',
            album: '因你而在',
            duration: 267,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
            cover: 'https://picsum.photos/300/300?random=8',
            source: 'mock'
        },
        // 邓紫棋
        {
            id: 'mock-9',
            title: '泡沫',
            artist: '邓紫棋',
            album: 'Xposed',
            duration: 245,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
            cover: 'https://picsum.photos/300/300?random=9',
            source: 'mock'
        },
        {
            id: 'mock-10',
            title: '光年之外',
            artist: '邓紫棋',
            album: '光年之外',
            duration: 236,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
            cover: 'https://picsum.photos/300/300?random=10',
            source: 'mock'
        },
        // 薛之谦
        {
            id: 'mock-11',
            title: '演员',
            artist: '薛之谦',
            album: '绅士',
            duration: 261,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
            cover: 'https://picsum.photos/300/300?random=11',
            source: 'mock'
        },
        {
            id: 'mock-12',
            title: '丑八怪',
            artist: '薛之谦',
            album: '意外',
            duration: 274,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
            cover: 'https://picsum.photos/300/300?random=12',
            source: 'mock'
        },
        // 陈奕迅
        {
            id: 'mock-13',
            title: '十年',
            artist: '陈奕迅',
            album: '黑·白·灰',
            duration: 226,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
            cover: 'https://picsum.photos/300/300?random=13',
            source: 'mock'
        },
        {
            id: 'mock-14',
            title: '孤勇者',
            artist: '陈奕迅',
            album: '孤勇者',
            duration: 254,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
            cover: 'https://picsum.photos/300/300?random=14',
            source: 'mock'
        },
        // 毛不易
        {
            id: 'mock-15',
            title: '消愁',
            artist: '毛不易',
            album: '平凡的一天',
            duration: 267,
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
            cover: 'https://picsum.photos/300/300?random=15',
            source: 'mock'
        }
    ]

    // 简单的关键词过滤
    if (keyword && keyword.trim()) {
        const filtered = mockData.filter(track =>
            track.title.includes(keyword) ||
            track.artist.includes(keyword) ||
            track.album.includes(keyword)
        )

        // 如果有匹配结果，返回匹配的
        if (filtered.length > 0) {
            console.log(`模拟数据匹配到 ${filtered.length} 首歌曲`)
            return filtered
        }
    }

    // 没有关键词或没有匹配，返回所有歌曲
    console.log(`返回所有模拟数据 (${mockData.length} 首)`)
    return mockData
}

/**
 * 解析本地音乐文件
 * @param {File} file - 音乐文件
 * @returns {Promise<Object>} 音乐信息
 */
export const parseLocalMusic = async (file) => {
    return new Promise((resolve, reject) => {
        const readFileMetadata = () => {
            return new Promise((res) => {
                const reader = window.jsmediatags;
                if (reader) {
                    reader.read(file, {
                        onSuccess: (tag) => {
                            res(tag.tags);
                        },
                        onError: (error) => {
                            console.warn('Metadata parsing error:', error);
                            res(null);
                        }
                    });
                } else {
                    res(null);
                }
            });
        };

        const reader = new FileReader();

        reader.onload = async (e) => {
            try {
                const arrayBuffer = e.target.result;
                const blob = new Blob([arrayBuffer], { type: file.type });
                const url = URL.createObjectURL(blob);

                // 解析元数据
                const tags = await readFileMetadata();

                // 处理封面图
                let cover = '/default-cover.jpg';
                if (tags && tags.picture) {
                    const { data, format } = tags.picture;
                    let base64String = "";
                    for (let i = 0; i < data.length; i++) {
                        base64String += String.fromCharCode(data[i]);
                    }
                    cover = `data:${format};base64,${window.btoa(base64String)}`;
                }

                // 创建临时 audio 元素获取时长
                const audio = new Audio();
                audio.src = url;

                audio.addEventListener('loadedmetadata', () => {
                    const track = {
                        id: `local-${Date.now()}-${Math.random()}`,
                        title: tags?.title || file.name.replace(/\.[^/.]+$/, ''), // 优先使用标签中的标题
                        artist: tags?.artist || '本地音乐',
                        album: tags?.album || '本地专辑',
                        duration: audio.duration || 0,
                        url: url,
                        cover: cover,
                        source: 'local',
                        file: file
                    };

                    resolve(track);
                });

                audio.addEventListener('error', () => {
                    // 如果音频加载失败，仍然尝试返回元数据，但可能无法播放
                    const track = {
                        id: `local-${Date.now()}-${Math.random()}`,
                        title: tags?.title || file.name.replace(/\.[^/.]+$/, ''),
                        artist: tags?.artist || '本地音乐',
                        album: tags?.album || '本地专辑',
                        duration: 0,
                        url: url,
                        cover: cover,
                        source: 'local',
                        file: file
                    };
                    resolve(track);
                });
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = () => {
            reject(new Error('文件读取失败'));
        };

        reader.readAsArrayBuffer(file);
    });
}

/**
 * 格式化时间（秒转为 mm:ss）
 * @param {number} seconds - 秒数
 * @returns {string} 格式化后的时间
 */
export const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '00:00'

    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)

    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

/**
 * 验证音频文件格式
 * @param {File} file - 文件对象
 * @returns {boolean} 是否为支持的音频格式
 */
export const isValidAudioFile = (file) => {
    const validTypes = [
        'audio/mpeg',      // MP3
        'audio/mp3',       // MP3
        'audio/wav',       // WAV
        'audio/wave',      // WAV
        'audio/x-wav',     // WAV
        'audio/flac',      // FLAC
        'audio/x-flac',    // FLAC
        'audio/ogg',       // OGG
        'audio/aac',       // AAC
        'audio/m4a',       // M4A
        'audio/x-m4a'      // M4A
    ]

    const validExtensions = ['.mp3', '.wav', '.flac', '.ogg', '.aac', '.m4a']

    const hasValidType = validTypes.includes(file.type)
    const hasValidExtension = validExtensions.some(ext =>
        file.name.toLowerCase().endsWith(ext)
    )

    return hasValidType || hasValidExtension
}
