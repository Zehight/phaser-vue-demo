<script setup>
/**
 * PhaserGame.vue - Phaser 游戏容器组件
 * 
 * 这个组件的职责：
 * 1. 提供游戏画布的 DOM 容器
 * 2. 初始化 Phaser 游戏实例
 * 3. 桥接 Phaser 事件到 Vue
 * 4. 在组件卸载时销毁游戏实例
 */

import { ref, onMounted, onUnmounted } from 'vue'
import Phaser from 'phaser'
import config from '../game/config'
import EventBus from '../game/EventBus'

// ==================== 定义事件 ====================

/**
 * defineEmits - 定义组件可以发出的事件
 * 
 * game-event: 游戏内部事件（碰撞、输入等）
 * game-ready: 游戏实例创建完成
 */
const emit = defineEmits(['game-event', 'game-ready'])

// ==================== 响应式引用 ====================

/** 游戏实例引用 */
const game = ref(null)

/** 当前场景引用 */
const currentScene = ref(null)

// ==================== 生命周期 ====================

/**
 * onMounted - Vue 组件挂载完成后
 * 
 * 在这里初始化 Phaser 游戏
 * 必须等 DOM 渲染完成后才能创建游戏
 */
onMounted(() => {
  // ==================== 创建 Phaser 游戏实例 ====================

  /**
   * new Phaser.Game(config) 
   * 
   * 这是创建 Phaser 游戏的核心调用
   * 传入配置对象，返回游戏实例
   */
  game.value = new Phaser.Game(config)

  // ==================== 监听游戏级别事件 ====================

  /**
   * game.events - 游戏级别的事件系统
   * 
   * 与场景事件的区别：
   * - 游戏事件是全局的
   * - 场景事件只在特定场景内有效
   */

  /**
   * ready 事件 - 游戏启动完成
   * 所有初始场景都已创建
   */
  game.value.events.on('ready', () => {
    emit('game-event', { type: '🎮 Game.ready', data: 'Phaser 游戏引擎就绪' })
  })

  /**
   * blur 事件 - 游戏失去焦点
   * 用户点击了游戏画布外
   */
  game.value.events.on('blur', () => {
    emit('game-event', { type: '👁️ Game.blur', data: '游戏失去焦点' })
  })

  /**
   * focus 事件 - 游戏获得焦点
   * 用户点击了游戏画布
   */
  game.value.events.on('focus', () => {
    emit('game-event', { type: '👁️ Game.focus', data: '游戏获得焦点' })
  })

  /**
   * pause 事件 - 游戏暂停
   * 可以通过 game.pause() 触发
   */
  game.value.events.on('pause', () => {
    emit('game-event', { type: '⏸️ Game.pause', data: '游戏暂停' })
  })

  /**
   * resume 事件 - 游戏恢复
   * 可以通过 game.resume() 触发
   */
  game.value.events.on('resume', () => {
    emit('game-event', { type: '▶️ Game.resume', data: '游戏恢复' })
  })

  /**
   * hidden 事件 - 浏览器标签页隐藏
   * 用户切换到其他标签页时触发
   */
  game.value.events.on('hidden', () => {
    emit('game-event', { type: '🙈 Game.hidden', data: '标签页隐藏' })
  })

  /**
   * visible 事件 - 浏览器标签页可见
   * 用户切回游戏标签页时触发
   */
  game.value.events.on('visible', () => {
    emit('game-event', { type: '👀 Game.visible', data: '标签页可见' })
  })

  /**
   * step 事件 - 每一帧（游戏主循环）
   * 注意：这个事件每帧都触发，不要在这里做重操作
   */
  // game.value.events.on('step', (time, delta) => {
  //   // 每帧触发，一般不需要监听
  // })

  /**
   * prestep 事件 - 每帧开始前
   * postrender 事件 - 每帧渲染后
   */

  // ==================== 监听 EventBus 事件 ====================

  /**
   * 监听从 Phaser 场景发来的事件
   * 转发到 Vue 父组件
   */
  EventBus.on('game-event', (eventData) => {
    emit('game-event', eventData)
  })

  /**
   * 监听场景就绪事件
   * 场景创建完成后会发送这个事件
   */
  EventBus.on('scene-ready', (scene) => {
    currentScene.value = scene
    emit('game-ready', { game: game.value, scene: scene })
  })
})

/**
 * onUnmounted - Vue 组件卸载时
 * 
 * 必须销毁 Phaser 游戏实例
 * 否则会造成内存泄漏和事件残留
 */
onUnmounted(() => {
  // 移除 EventBus 监听
  EventBus.removeAllListeners()

  // 销毁游戏实例
  if (game.value) {
    game.value.destroy(true)
    game.value = null
  }
})

// ==================== 暴露方法给父组件 ====================

/**
 * defineExpose - 暴露方法给父组件
 * 父组件可以通过 ref 调用这些方法
 */
defineExpose({
  /** 获取游戏实例 */
  getGame: () => game.value,

  /** 获取当前场景 */
  getScene: () => currentScene.value,

  /** 重启场景 */
  restartScene: () => {
    if (currentScene.value) {
      currentScene.value.resetScene()
    }
  }
})
</script>

<template>
  <!-- 
    游戏容器
    id 必须与 config.parent 匹配
    Phaser 会在这个元素内创建 canvas
  -->
  <div id="game-container" class="game-container"></div>
</template>

<style scoped>
.game-container {
  /* 容器样式 */
  border-radius: 12px;
  overflow: hidden;
  box-shadow:
    0 10px 40px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 255, 255, 0.1);

  /* 确保容器大小固定 */
  width: 800px;
  height: 600px;

  /* 背景色（在游戏加载前显示） */
  background: #2d2d44;
}

/* 确保 canvas 正确填充容器 */
.game-container :deep(canvas) {
  display: block;
}
</style>
