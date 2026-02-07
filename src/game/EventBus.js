/**
 * EventBus.js - Vue 与 Phaser 之间的事件通信桥梁
 * 
 * 增强版功能：
 * 1. 命名空间支持
 * 2. 事件类型常量
 * 3. 调试模式
 * 4. 事件历史记录
 */

import Phaser from 'phaser'

class GameEventBus extends Phaser.Events.EventEmitter {
  constructor() {
    super()

    /** @type {boolean} 是否开启调试模式 */
    this.debug = false

    /** @type {Array} 事件历史（调试用） */
    this.history = []

    /** @type {number} 历史记录最大长度 */
    this.maxHistory = 100
  }

  /**
   * 发送事件（带调试支持）
   * @override
   */
  emit(event, ...args) {
    if (this.debug) {
      const entry = {
        time: Date.now(),
        event,
        args: args.length === 1 ? args[0] : args
      }
      this.history.unshift(entry)
      if (this.history.length > this.maxHistory) {
        this.history.pop()
      }
      console.log(`[EventBus] ${event}`, ...args)
    }
    return super.emit(event, ...args)
  }

  /**
   * 开启/关闭调试模式
   */
  setDebug(enabled) {
    this.debug = enabled
    return this
  }

  /**
   * 获取事件历史
   */
  getHistory() {
    return [...this.history]
  }

  /**
   * 清空历史
   */
  clearHistory() {
    this.history = []
    return this
  }

  // ==================== 便捷方法 ====================

  /**
   * 发送游戏事件到 Vue
   * @param {string} type - 事件类型
   * @param {any} data - 事件数据
   */
  toVue(type, data) {
    return this.emit('game-event', { type, data, timestamp: Date.now() })
  }

  /**
   * 从 Vue 发送命令到 Phaser
   * @param {string} command - 命令名
   * @param {any} payload - 命令参数
   */
  toPhaser(command, payload) {
    return this.emit(`command:${command}`, payload)
  }

  /**
   * 监听 Phaser 命令
   * @param {string} command - 命令名
   * @param {Function} callback - 回调
   * @param {any} context - 上下文
   */
  onCommand(command, callback, context) {
    return this.on(`command:${command}`, callback, context)
  }
}

// 单例实例
const EventBus = new GameEventBus()

// ==================== 事件类型常量 ====================

/**
 * 预定义的事件类型
 * 使用常量避免拼写错误
 */
export const GameEvents = {
  // 场景生命周期
  SCENE_INIT: 'scene:init',
  SCENE_READY: 'scene:ready',
  SCENE_PAUSE: 'scene:pause',
  SCENE_RESUME: 'scene:resume',
  SCENE_SHUTDOWN: 'scene:shutdown',
  SCENE_TRANSITION: 'scene:transition',

  // 加载
  LOAD_PROGRESS: 'load:progress',
  LOAD_COMPLETE: 'load:complete',

  // 游戏状态
  GAME_START: 'game:start',
  GAME_OVER: 'game:over',
  GAME_PAUSE: 'game:pause',
  GAME_RESUME: 'game:resume',

  // 玩家
  PLAYER_SPAWN: 'player:spawn',
  PLAYER_DEATH: 'player:death',
  PLAYER_DAMAGE: 'player:damage',
  PLAYER_SCORE: 'player:score',

  // 输入
  INPUT_MOVE: 'input:move',
  INPUT_ACTION: 'input:action',

  // 物理
  COLLISION: 'physics:collision',
  OVERLAP: 'physics:overlap',

  // UI
  UI_CLICK: 'ui:click',
  UI_HOVER: 'ui:hover',

  // 音频
  AUDIO_PLAY: 'audio:play',
  AUDIO_STOP: 'audio:stop',
}

/**
 * Vue -> Phaser 命令常量
 */
export const GameCommands = {
  PAUSE: 'pause',
  RESUME: 'resume',
  RESTART: 'restart',
  GOTO_SCENE: 'gotoScene',
  SET_VOLUME: 'setVolume',
  TOGGLE_DEBUG: 'toggleDebug',
}

export default EventBus
