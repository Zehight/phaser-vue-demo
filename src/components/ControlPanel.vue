<script setup>
/**
 * ControlPanel.vue - 游戏控制面板
 * 
 * 从 Vue 控制 Phaser 游戏的示例
 * 演示了 Vue -> Phaser 的通信方式
 */

import { ref } from 'vue'

// ==================== 定义 Props ====================

const props = defineProps({
  /** Phaser 游戏实例 */
  game: {
    type: Object,
    default: null
  },
  /** 当前场景实例 */
  scene: {
    type: Object,
    default: null
  }
})

// ==================== 定义 Emits ====================

const emit = defineEmits(['action'])

// ==================== 响应式状态 ====================

/** 游戏是否暂停 */
const isPaused = ref(false)

/** 物理调试是否开启 */
const debugEnabled = ref(true)

/** 重力值 */
const gravityY = ref(300)

// ==================== 控制方法 ====================

/**
 * 暂停/恢复游戏
 * 
 * 演示：从 Vue 调用 Phaser 场景方法
 */
const togglePause = () => {
  if (!props.scene) return

  if (isPaused.value) {
    props.scene.scene.resume()
    emit('action', { type: '▶️ Vue控制', data: '恢复游戏' })
  } else {
    props.scene.scene.pause()
    emit('action', { type: '⏸️ Vue控制', data: '暂停游戏' })
  }
  isPaused.value = !isPaused.value
}

/**
 * 重置场景
 */
const resetScene = () => {
  if (!props.scene) return

  props.scene.resetScene()
  isPaused.value = false
  emit('action', { type: '🔄 Vue控制', data: '重置场景' })
}

/**
 * 切换物理调试显示
 */
const toggleDebug = () => {
  if (!props.scene) return

  debugEnabled.value = !debugEnabled.value
  props.scene.physics.world.debugGraphic.setVisible(debugEnabled.value)
  emit('action', {
    type: '🔧 Vue控制',
    data: `物理调试: ${debugEnabled.value ? '开启' : '关闭'}`
  })
}

/**
 * 修改重力
 */
const updateGravity = () => {
  if (!props.scene) return

  props.scene.physics.world.gravity.y = gravityY.value
  emit('action', { type: '🌍 Vue控制', data: `重力设为: ${gravityY.value}` })
}

/**
 * 添加随机球
 */
const addBall = () => {
  if (!props.scene) return

  props.scene.addRandomBall()
}

/**
 * 清空所有球
 */
const clearBalls = () => {
  if (!props.scene) return

  props.scene.clearBalls()
}

/**
 * 震屏效果
 * 
 * 演示：使用 Phaser 的相机效果
 */
const shakeCamera = () => {
  if (!props.scene) return

  // cameras.main 是主相机
  // shake(duration, intensity, force, callback, context)
  props.scene.cameras.main.shake(200, 0.01)
  emit('action', { type: '📷 Vue控制', data: '相机震动效果' })
}

/**
 * 闪屏效果
 */
const flashCamera = () => {
  if (!props.scene) return

  // flash(duration, red, green, blue, force, callback, context)
  props.scene.cameras.main.flash(300, 255, 255, 255)
  emit('action', { type: '📷 Vue控制', data: '相机闪光效果' })
}

/**
 * 淡入淡出效果
 */
const fadeCamera = () => {
  if (!props.scene) return

  // fadeOut 然后 fadeIn
  props.scene.cameras.main.fadeOut(500, 0, 0, 0)
  props.scene.time.delayedCall(500, () => {
    props.scene.cameras.main.fadeIn(500)
  })
  emit('action', { type: '📷 Vue控制', data: '相机淡入淡出效果' })
}
</script>

<template>
  <div class="control-panel">
    <h4>🎛️ Vue 控制面板</h4>
    <p class="hint">从 Vue 控制 Phaser 游戏</p>

    <!-- 游戏控制按钮 -->
    <div class="button-group">
      <button @click="togglePause" :class="{ active: isPaused }">
        {{ isPaused ? '▶️ 恢复' : '⏸️ 暂停' }}
      </button>
      <button @click="resetScene">🔄 重置</button>
      <button @click="toggleDebug" :class="{ active: debugEnabled }">
        🔧 调试: {{ debugEnabled ? 'ON' : 'OFF' }}
      </button>
    </div>

    <!-- 物体控制 -->
    <div class="button-group">
      <button @click="addBall">➕ 添加球</button>
      <button @click="clearBalls">🧹 清空球</button>
    </div>

    <!-- 相机效果 -->
    <div class="button-group">
      <button @click="shakeCamera">📳 震屏</button>
      <button @click="flashCamera">⚡ 闪光</button>
      <button @click="fadeCamera">🌑 淡出/入</button>
    </div>

    <!-- 重力滑块 -->
    <div class="slider-group">
      <label>🌍 重力: {{ gravityY }}</label>
      <input type="range" v-model.number="gravityY" min="-500" max="1000" step="50" @change="updateGravity" />
    </div>
  </div>
</template>

<style scoped>
.control-panel {
  background: rgba(0, 0, 0, 0.4);
  border-radius: 12px;
  padding: 15px 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.control-panel h4 {
  margin: 0 0 5px 0;
  color: #00ff88;
}

.hint {
  margin: 0 0 15px 0;
  font-size: 0.8rem;
  color: #666;
}

.button-group {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

button {
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
}

button:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
}

button.active {
  background: rgba(0, 217, 255, 0.3);
  border-color: rgba(0, 217, 255, 0.5);
  color: #00d9ff;
}

.slider-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.slider-group label {
  font-size: 0.85rem;
  color: #aaa;
}

.slider-group input[type="range"] {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  appearance: none;
  cursor: pointer;
}

.slider-group input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 16px;
  height: 16px;
  background: #00d9ff;
  border-radius: 50%;
  cursor: pointer;
}
</style>
