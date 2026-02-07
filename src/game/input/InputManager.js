/**
 * InputManager.js - 输入管理器
 * 
 * 功能：
 * 1. 动作映射：将按键映射到游戏动作
 * 2. 支持多按键绑定同一动作
 * 3. 支持玩家自定义按键
 * 4. 自动保存/加载配置
 */

import Phaser from 'phaser'
import { defaultBindings, Actions, keyNames } from './defaultBindings'

const STORAGE_KEY = 'game_keybindings'

export default class InputManager {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   */
  constructor(scene) {
    /** @type {Phaser.Scene} */
    this.scene = scene

    /** @type {Object} 动作 → 按键码数组 */
    this.bindings = {}

    /** @type {Object} 按键码 → Phaser.Key 对象 */
    this.keys = {}

    /** @type {Object} 动作的 JustDown 状态缓存 */
    this.justDownCache = {}

    /** @type {boolean} 是否已初始化 */
    this.initialized = false
  }

  /**
   * 初始化输入管理器
   * @param {Object} customBindings - 可选的自定义绑定
   */
  init(customBindings = null) {
    // 加载键位配置（优先级：参数 > localStorage > 默认）
    this.bindings = customBindings || this.loadFromStorage() || { ...defaultBindings }

    // 注册所有用到的按键
    this.registerAllKeys()

    this.initialized = true
    return this
  }

  /**
   * 注册所有绑定中用到的按键
   */
  registerAllKeys() {
    // 收集所有用到的按键码
    const allKeyCodes = new Set()
    Object.values(this.bindings).forEach(keyCodes => {
      keyCodes.forEach(code => allKeyCodes.add(code))
    })

    // 注册到 Phaser
    allKeyCodes.forEach(keyCode => {
      if (!this.keys[keyCode]) {
        this.keys[keyCode] = this.scene.input.keyboard.addKey(keyCode)
      }
    })
  }

  // ==================== 动作检测 ====================

  /**
   * 检测动作是否按下（持续检测，适合移动）
   * @param {string} action - 动作名称
   * @returns {boolean}
   */
  isDown(action) {
    if (!this.initialized) return false

    const keyCodes = this.bindings[action]
    if (!keyCodes) return false

    return keyCodes.some(code => this.keys[code]?.isDown)
  }

  /**
   * 检测动作是否刚按下（单次检测，适合跳跃/攻击）
   * @param {string} action - 动作名称
   * @returns {boolean}
   */
  isJustDown(action) {
    if (!this.initialized) return false

    const keyCodes = this.bindings[action]
    if (!keyCodes) return false

    return keyCodes.some(code =>
      Phaser.Input.Keyboard.JustDown(this.keys[code])
    )
  }

  /**
   * 检测动作是否刚释放
   * @param {string} action - 动作名称
   * @returns {boolean}
   */
  isJustUp(action) {
    if (!this.initialized) return false

    const keyCodes = this.bindings[action]
    if (!keyCodes) return false

    return keyCodes.some(code =>
      Phaser.Input.Keyboard.JustUp(this.keys[code])
    )
  }

  /**
   * 获取水平输入值（-1, 0, 1）
   * @returns {number}
   */
  getHorizontal() {
    if (this.isDown(Actions.MOVE_LEFT)) return -1
    if (this.isDown(Actions.MOVE_RIGHT)) return 1
    return 0
  }

  /**
   * 获取垂直输入值（-1, 0, 1）
   * @returns {number}
   */
  getVertical() {
    if (this.isDown(Actions.MOVE_UP)) return -1
    if (this.isDown(Actions.MOVE_DOWN)) return 1
    return 0
  }

  /**
   * 获取移动向量
   * @returns {{ x: number, y: number }}
   */
  getMovement() {
    return {
      x: this.getHorizontal(),
      y: this.getVertical()
    }
  }

  // ==================== 键位管理 ====================

  /**
   * 重新绑定某个动作的按键
   * @param {string} action - 动作名称
   * @param {number[]} keyCodes - 新的按键码数组
   */
  rebind(action, keyCodes) {
    this.bindings[action] = keyCodes

    // 注册新按键
    keyCodes.forEach(code => {
      if (!this.keys[code]) {
        this.keys[code] = this.scene.input.keyboard.addKey(code)
      }
    })

    this.saveToStorage()
    return this
  }

  /**
   * 添加按键到某个动作
   * @param {string} action - 动作名称
   * @param {number} keyCode - 要添加的按键码
   */
  addKey(action, keyCode) {
    if (!this.bindings[action]) {
      this.bindings[action] = []
    }

    if (!this.bindings[action].includes(keyCode)) {
      this.bindings[action].push(keyCode)

      if (!this.keys[keyCode]) {
        this.keys[keyCode] = this.scene.input.keyboard.addKey(keyCode)
      }

      this.saveToStorage()
    }
    return this
  }

  /**
   * 从某个动作移除按键
   * @param {string} action - 动作名称
   * @param {number} keyCode - 要移除的按键码
   */
  removeKey(action, keyCode) {
    if (this.bindings[action]) {
      this.bindings[action] = this.bindings[action].filter(code => code !== keyCode)
      this.saveToStorage()
    }
    return this
  }

  /**
   * 重置为默认键位
   */
  resetToDefault() {
    this.bindings = { ...defaultBindings }
    this.registerAllKeys()
    this.saveToStorage()
    return this
  }

  /**
   * 应用预设方案
   * @param {Object} preset - 预设配置
   */
  applyPreset(preset) {
    this.bindings = { ...preset }
    this.registerAllKeys()
    this.saveToStorage()
    return this
  }

  // ==================== 存储 ====================

  /**
   * 保存到 localStorage
   */
  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.bindings))
    } catch (e) {
      console.warn('无法保存键位配置:', e)
    }
    return this
  }

  /**
   * 从 localStorage 加载
   * @returns {Object|null}
   */
  loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : null
    } catch (e) {
      console.warn('无法加载键位配置:', e)
      return null
    }
  }

  /**
   * 清除保存的配置
   */
  clearStorage() {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (e) {
      console.warn('无法清除键位配置:', e)
    }
    return this
  }

  // ==================== 工具方法 ====================

  /**
   * 获取动作绑定的按键名称（用于显示）
   * @param {string} action - 动作名称
   * @returns {string[]}
   */
  getKeyNames(action) {
    const keyCodes = this.bindings[action] || []
    return keyCodes.map(code => keyNames[code] || `Key${code}`)
  }

  /**
   * 获取动作绑定的按键名称字符串
   * @param {string} action - 动作名称
   * @param {string} separator - 分隔符
   * @returns {string}
   */
  getKeyNamesString(action, separator = ' / ') {
    return this.getKeyNames(action).join(separator)
  }

  /**
   * 获取所有绑定（用于设置界面）
   * @returns {Object}
   */
  getAllBindings() {
    return { ...this.bindings }
  }

  /**
   * 等待玩家按键（用于自定义按键界面）
   * @returns {Promise<number>} 返回按下的按键码
   */
  waitForKeyPress() {
    return new Promise(resolve => {
      const handler = (event) => {
        this.scene.input.keyboard.off('keydown', handler)
        resolve(event.keyCode)
      }
      this.scene.input.keyboard.on('keydown', handler)
    })
  }

  /**
   * 销毁
   */
  destroy() {
    this.bindings = {}
    this.keys = {}
    this.initialized = false
  }
}

// 导出动作常量，方便使用
export { Actions }
