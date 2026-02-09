/**
 * InputManager.js - 输入管理器
 * 
 * 动作映射：将按键映射到游戏动作，支持多按键绑定
 */

import Phaser from 'phaser'
import { defaultBindings, Actions, keyNames } from './defaultBindings'

const STORAGE_KEY = 'game_keybindings'

export default class InputManager {
  constructor(scene) {
    this.scene = scene
    this.bindings = {}
    this.keys = {}
    this.initialized = false
  }

  init(customBindings = null) {
    this.bindings = customBindings || this.loadFromStorage() || { ...defaultBindings }
    this.registerAllKeys()
    this.initialized = true
    return this
  }

  registerAllKeys() {
    const allKeyCodes = new Set()
    Object.values(this.bindings).forEach(keyCodes => {
      keyCodes.forEach(code => allKeyCodes.add(code))
    })

    allKeyCodes.forEach(keyCode => {
      if (!this.keys[keyCode]) {
        this.keys[keyCode] = this.scene.input.keyboard.addKey(keyCode)
      }
    })
  }

  /**
   * 检测动作是否按下（持续检测，适合移动）
   */
  isDown(action) {
    if (!this.initialized) return false
    const keyCodes = this.bindings[action]
    if (!keyCodes) return false
    return keyCodes.some(code => this.keys[code]?.isDown)
  }

  /**
   * 检测动作是否刚按下（单次检测，适合跳跃/攻击）
   */
  isJustDown(action) {
    if (!this.initialized) return false
    const keyCodes = this.bindings[action]
    if (!keyCodes) return false
    return keyCodes.some(code => Phaser.Input.Keyboard.JustDown(this.keys[code]))
  }

  /**
   * 获取水平输入值（-1, 0, 1）
   */
  getHorizontal() {
    if (this.isDown(Actions.MOVE_LEFT)) return -1
    if (this.isDown(Actions.MOVE_RIGHT)) return 1
    return 0
  }

  /**
   * 获取垂直输入值（-1, 0, 1）
   */
  getVertical() {
    if (this.isDown(Actions.MOVE_UP)) return -1
    if (this.isDown(Actions.MOVE_DOWN)) return 1
    return 0
  }

  /**
   * 重新绑定按键
   */
  rebind(action, keyCodes) {
    this.bindings[action] = keyCodes
    keyCodes.forEach(code => {
      if (!this.keys[code]) {
        this.keys[code] = this.scene.input.keyboard.addKey(code)
      }
    })
    this.saveToStorage()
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

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.bindings))
    } catch (e) {
      console.warn('无法保存键位配置:', e)
    }
    return this
  }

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
   * 获取动作绑定的按键名称字符串
   */
  getKeyNamesString(action, separator = ' / ') {
    const keyCodes = this.bindings[action] || []
    return keyCodes.map(code => keyNames[code] || `Key${code}`).join(separator)
  }

  destroy() {
    this.bindings = {}
    this.keys = {}
    this.initialized = false
  }
}

export { Actions }
