<template>
  <div class="visualizer-container" ref="container">
    <canvas ref="canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useMusicStore } from '../stores/musicStore'

const musicStore = useMusicStore()
const container = ref(null)
const canvas = ref(null)

let animationId = null
let canvasContext = null
let dataArray = null
const bufferLength = 64 // 固定的模拟数据长度

const props = defineProps({
  type: {
    type: String,
    default: 'bars' // bars, wave, circular
  }
})

// 模拟数据生成器
let time = 0
const generateMockData = () => {
  if (!dataArray) dataArray = new Uint8Array(bufferLength)
  time += 0.05
  for (let i = 0; i < bufferLength; i++) {
    // 使用正弦函数加随机偏移模拟动感音频波形
    const base = Math.sin(time + i * 0.2) * 40 + 50
    const noise = Math.random() * 30
    const multiplier = 1 + Math.sin(time * 0.5) * 0.5
    dataArray[i] = (base + noise) * multiplier
  }
}

onMounted(() => {
  initCanvas()
  window.addEventListener('resize', handleResize)
  // 如果当前已经在播放，立即开始
  if (musicStore.isPlaying) {
    startVisualization()
  }
})

onUnmounted(() => {
  stopVisualization()
  window.removeEventListener('resize', handleResize)
})

watch(() => musicStore.isPlaying, (playing) => {
  if (playing) {
    if (!animationId) {
      startVisualization()
    }
  } else {
    // 渐隐动画而不是立即停止
    setTimeout(() => {
      if (!musicStore.isPlaying) stopVisualization()
    }, 500)
  }
})

const initCanvas = () => {
  if (!canvas.value || !container.value) return
  canvasContext = canvas.value.getContext('2d')
  handleResize()
}

const handleResize = () => {
  if (!canvas.value || !container.value) return
  canvas.value.width = container.value.clientWidth
  canvas.value.height = container.value.clientHeight
}

const startVisualization = () => {
  const draw = () => {
    animationId = requestAnimationFrame(draw)
    
    // 生成模拟数据
    if (musicStore.isPlaying) {
      generateMockData()
    } else {
      // 停止时慢慢降低数值
      if (dataArray) {
        for (let i = 0; i < bufferLength; i++) {
          dataArray[i] *= 0.9
        }
      }
    }
    
    if (props.type === 'bars') {
      drawBars()
    } else if (props.type === 'wave') {
      drawWave()
    } else if (props.type === 'circular') {
      drawCircular()
    }
  }
  draw()
}

const stopVisualization = () => {
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
  if (canvasContext && canvas.value) {
    canvasContext.clearRect(0, 0, canvas.value.width, canvas.value.height)
  }
}

const drawBars = () => {
  if (!canvasContext || !canvas.value || !dataArray) return
  const width = canvas.value.width
  const height = canvas.value.height
  canvasContext.clearRect(0, 0, width, height)
  
  const barWidth = (width / bufferLength) * 1.5
  let x = 0
  
  for (let i = 0; i < bufferLength; i++) {
    const barHeight = (dataArray[i] / 255) * height * 0.8
    const gradient = canvasContext.createLinearGradient(0, height, 0, height - barHeight)
    gradient.addColorStop(0, '#6366f1')
    gradient.addColorStop(0.5, '#8b5cf6')
    gradient.addColorStop(1, '#ec4899')
    
    canvasContext.fillStyle = gradient
    // 绘制圆角矩形
    const radius = 3
    const bx = x
    const by = height - barHeight
    const bw = barWidth
    const bh = barHeight
    
    canvasContext.beginPath()
    canvasContext.roundRect(bx, by, bw, bh, [radius, radius, 0, 0])
    canvasContext.fill()
    x += barWidth + 2
  }
}

const drawWave = () => {
  if (!canvasContext || !canvas.value || !dataArray) return
  const width = canvas.value.width
  const height = canvas.value.height
  canvasContext.clearRect(0, 0, width, height)
  
  canvasContext.lineWidth = 4
  const gradient = canvasContext.createLinearGradient(0, 0, width, 0)
  gradient.addColorStop(0, '#6366f1')
  gradient.addColorStop(1, '#ec4899')
  canvasContext.strokeStyle = gradient
  canvasContext.lineJoin = 'round'
  canvasContext.lineCap = 'round'
  
  canvasContext.beginPath()
  const sliceWidth = width / bufferLength
  let x = 0
  
  for (let i = 0; i < bufferLength; i++) {
    const v = dataArray[i] / 255.0
    const y = v * height / 1.5 + height / 4
    if (i === 0) canvasContext.moveTo(x, y)
    else canvasContext.lineTo(x, y)
    x += sliceWidth
  }
  canvasContext.stroke()
}

const drawCircular = () => {
  if (!canvasContext || !canvas.value || !dataArray) return
  const width = canvas.value.width
  const height = canvas.value.height
  const centerX = width / 2
  const centerY = height / 2
  const radius = Math.min(width, height) / 3.5
  canvasContext.clearRect(0, 0, width, height)
  
  const bars = bufferLength
  for (let i = 0; i < bars; i++) {
    const value = dataArray[i]
    const barHeight = (value / 255) * radius * 0.7
    const angle = (i / bars) * Math.PI * 2
    
    const x1 = centerX + Math.cos(angle) * radius
    const y1 = centerY + Math.sin(angle) * radius
    const x2 = centerX + Math.cos(angle) * (radius + barHeight)
    const y2 = centerY + Math.sin(angle) * (radius + barHeight)
    
    const gradient = canvasContext.createLinearGradient(x1, y1, x2, y2)
    gradient.addColorStop(0, '#6366f1')
    gradient.addColorStop(1, '#ec4899')
    
    canvasContext.strokeStyle = gradient
    canvasContext.lineWidth = 3
    canvasContext.lineCap = 'round'
    canvasContext.beginPath()
    canvasContext.moveTo(x1, y1)
    canvasContext.lineTo(x2, y2)
    canvasContext.stroke()
  }
}

defineExpose({ startVisualization, stopVisualization })
</script>

<style scoped>
.visualizer-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
canvas {
  width: 100%;
  height: 80%;
  display: block;
}
</style>
