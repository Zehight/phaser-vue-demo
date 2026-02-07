<script setup>
/**
 * EventLog.vue - 事件日志面板
 * 
 * 显示从 Phaser 传来的所有事件
 * 帮助理解事件触发的时机和顺序
 */

import { computed } from 'vue'

// ==================== 定义 Props ====================

const props = defineProps({
  /**
   * logs - 事件日志数组
   * 每个日志对象包含：id, time, type, data
   */
  logs: {
    type: Array,
    required: true,
    default: () => []
  }
})

// ==================== 定义 Emits ====================

const emit = defineEmits(['clear'])

// ==================== 计算属性 ====================

/**
 * 统计各类事件的数量
 */
const eventStats = computed(() => {
  const stats = {}
  props.logs.forEach(log => {
    // 提取事件类型（去掉 emoji）
    const type = log.type.replace(/[\u{1F300}-\u{1F9FF}]/gu, '').trim()
    stats[type] = (stats[type] || 0) + 1
  })
  return stats
})

/**
 * 事件总数
 */
const totalEvents = computed(() => props.logs.length)

// ==================== 方法 ====================

/**
 * 清空日志
 */
const handleClear = () => {
  emit('clear')
}

/**
 * 根据事件类型返回对应的颜色
 */
const getTypeColor = (type) => {
  if (type.includes('Input') || type.includes('Keyboard')) return '#00d9ff'
  if (type.includes('Physics')) return '#ff6b6b'
  if (type.includes('Scene')) return '#51cf66'
  if (type.includes('Game')) return '#ffd43b'
  if (type.includes('Load')) return '#cc5de8'
  if (type.includes('Object')) return '#ff922b'
  if (type.includes('Time')) return '#20c997'
  return '#adb5bd'
}
</script>

<template>
  <div class="event-log">
    <!-- 头部：标题 + 统计 + 清空按钮 -->
    <div class="log-header">
      <div class="header-left">
        <h3>📋 事件日志</h3>
        <span class="event-count">{{ totalEvents }} 条记录</span>
      </div>
      <button @click="handleClear" class="clear-btn">
        🗑️ 清空
      </button>
    </div>

    <!-- 日志列表 -->
    <div class="log-list">
      <TransitionGroup name="log">
        <div v-for="log in logs" :key="log.id" class="log-item">
          <!-- 时间戳 -->
          <span class="log-time">{{ log.time }}</span>

          <!-- 事件类型 -->
          <span class="log-type" :style="{ color: getTypeColor(log.type) }">
            {{ log.type }}
          </span>

          <!-- 事件数据 -->
          <span class="log-data">{{ log.data }}</span>
        </div>
      </TransitionGroup>

      <!-- 空状态 -->
      <div v-if="logs.length === 0" class="empty-state">
        <p>🎮 在游戏画布中进行操作</p>
        <p>事件将显示在这里</p>
      </div>
    </div>

    <!-- 底部：事件分类统计 -->
    <div class="log-footer" v-if="Object.keys(eventStats).length > 0">
      <div class="stats-title">事件统计</div>
      <div class="stats-grid">
        <div v-for="(count, type) in eventStats" :key="type" class="stat-item">
          <span class="stat-type">{{ type }}</span>
          <span class="stat-count">{{ count }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.event-log {
  width: 400px;
  max-height: 600px;
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

/* 头部 */
.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.log-header h3 {
  margin: 0;
  font-size: 1rem;
}

.event-count {
  font-size: 0.8rem;
  color: #888;
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 8px;
  border-radius: 10px;
}

.clear-btn {
  padding: 6px 12px;
  background: rgba(255, 107, 107, 0.2);
  border: 1px solid rgba(255, 107, 107, 0.3);
  color: #ff6b6b;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.clear-btn:hover {
  background: rgba(255, 107, 107, 0.3);
}

/* 日志列表 */
.log-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  min-height: 300px;
}

.log-item {
  display: flex;
  flex-direction: column;
  padding: 8px 10px;
  margin-bottom: 6px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 6px;
  border-left: 3px solid rgba(0, 217, 255, 0.5);
  font-size: 0.85rem;
}

.log-time {
  font-size: 0.7rem;
  color: #666;
  margin-bottom: 2px;
}

.log-type {
  font-weight: 600;
  margin-bottom: 2px;
}

.log-data {
  color: #aaa;
  font-size: 0.8rem;
  word-break: break-all;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #666;
  text-align: center;
}

.empty-state p {
  margin: 5px 0;
}

/* 底部统计 */
.log-footer {
  padding: 12px 15px;
  background: rgba(255, 255, 255, 0.03);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.stats-title {
  font-size: 0.75rem;
  color: #666;
  margin-bottom: 8px;
}

.stats-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  font-size: 0.7rem;
}

.stat-type {
  color: #888;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat-count {
  color: #00d9ff;
  font-weight: 600;
}

/* 列表动画 */
.log-enter-active {
  transition: all 0.3s ease-out;
}

.log-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

/* 滚动条样式 */
.log-list::-webkit-scrollbar {
  width: 6px;
}

.log-list::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.log-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.log-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}
</style>
