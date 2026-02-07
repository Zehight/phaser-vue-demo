<script setup>
/**
 * App.vue - 主应用组件
 * 
 * 这个组件负责：
 * 1. 挂载 Phaser 游戏画布
 * 2. 显示事件日志面板
 * 3. 提供 Vue 与 Phaser 的交互按钮
 */
import { ref, onMounted } from 'vue'
import PhaserGame from './components/PhaserGame.vue'
import EventLog from './components/EventLog.vue'
import ControlPanel from './components/ControlPanel.vue'

// ==================== 响应式状态 ====================

// 事件日志数组，用于展示 Phaser 触发的各种事件
const eventLogs = ref([])

// 游戏实例引用，用于从 Vue 控制 Phaser
const gameRef = ref(null)

// 当前场景引用
const currentScene = ref(null)

// ==================== 事件处理函数 ====================

/**
 * 处理从 Phaser 传来的事件
 * @param {Object} event - 事件对象 { type: string, data: any }
 */
const handleGameEvent = (event) => {
  // 添加时间戳
  const timestamp = new Date().toLocaleTimeString()
  eventLogs.value.unshift({
    id: Date.now(),
    time: timestamp,
    type: event.type,
    data: event.data
  })

  // 保持日志数量在 50 条以内，避免内存问题
  if (eventLogs.value.length > 50) {
    eventLogs.value.pop()
  }
}

/**
 * 清空事件日志
 */
const clearLogs = () => {
  eventLogs.value = []
}

/**
 * 当游戏实例创建完成时的回调
 * @param {Object} payload - { game, scene }
 */
const onGameReady = (payload) => {
  gameRef.value = payload.game
  currentScene.value = payload.scene
  handleGameEvent({ type: '🎮 游戏就绪', data: '游戏实例已创建' })
}
</script>

<template>
  <div class="app-container">
    <!-- 标题 -->
    <h1 class="title">🎮 Phaser 3 + Vue 3 事件学习 Demo</h1>
    <p class="subtitle">在游戏画布中进行各种操作，观察右侧事件日志</p>

    <div class="main-content">
      <!-- 左侧：游戏画布 + 控制面板 -->
      <div class="game-section">
        <PhaserGame @game-event="handleGameEvent" @game-ready="onGameReady" />
        <ControlPanel :game="gameRef" :scene="currentScene" @action="handleGameEvent" />
      </div>

      <!-- 右侧：事件日志面板 -->
      <EventLog :logs="eventLogs" @clear="clearLogs" />
    </div>

    <!-- 操作提示 -->
    <div class="tips">
      <h3>📝 操作提示：</h3>
      <ul>
        <li><strong>鼠标移动</strong> - 触发 pointermove 事件</li>
        <li><strong>鼠标点击</strong> - 触发 pointerdown/pointerup 事件，并在点击位置创建物体</li>
        <li><strong>键盘 WASD/方向键</strong> - 控制玩家移动</li>
        <li><strong>空格键</strong> - 玩家跳跃</li>
        <li><strong>鼠标悬停物体</strong> - 触发 pointerover/pointerout 事件</li>
        <li><strong>拖拽物体</strong> - 触发 drag 系列事件</li>
        <li><strong>物体碰撞</strong> - 触发物理碰撞事件</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.app-container {
  max-width: 1400px;
  margin: 0 auto;
}

.title {
  font-size: 2rem;
  text-align: center;
  margin-bottom: 10px;
  background: linear-gradient(90deg, #00d9ff, #00ff88);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  text-align: center;
  color: #888;
  margin-bottom: 20px;
}

.main-content {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.game-section {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.tips {
  margin-top: 30px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.tips h3 {
  margin-bottom: 15px;
  color: #00d9ff;
}

.tips ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 10px;
  list-style: none;
}

.tips li {
  padding: 8px 12px;
  background: rgba(0, 217, 255, 0.1);
  border-radius: 6px;
  font-size: 0.9rem;
}

.tips li strong {
  color: #00ff88;
}
</style>
