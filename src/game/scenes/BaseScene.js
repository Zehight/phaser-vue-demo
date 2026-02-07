/**
 * BaseScene.js - 场景基类
 * 
 * 所有游戏场景都应该继承这个基类
 * 封装了通用功能，让子类专注于游戏逻辑
 */

import Phaser from 'phaser'
import EventBus from '../EventBus'
import { InputManager, Actions } from '../input'

export default class BaseScene extends Phaser.Scene {
  constructor(key) {
    super({ key })

    /** @type {string} 场景标识 */
    this.sceneKey = key

    /** @type {number} 帧计数器 */
    this.frameCount = 0

    /** @type {boolean} 是否开启调试日志 */
    this.debugLog = false

    /** @type {InputManager} 输入管理器 */
    this.input_ = null
  }

  // ==================== 输入管理器访问 ====================

  /**
   * 获取输入管理器
   * @returns {InputManager}
   */
  get inputManager() {
    return this.input_
  }

  /**
   * 动作常量快捷访问
   */
  get Actions() {
    return Actions
  }

  // ==================== 生命周期钩子 ====================

  /**
   * 初始化 - 子类重写 onInit 而非 init
   */
  init(data) {
    this.frameCount = 0
    this.emitVue('scene:init', { scene: this.sceneKey, data })
    this.onInit(data)
  }

  /**
   * 预加载 - 子类重写 onPreload 而非 preload
   */
  preload() {
    this.setupLoadEvents()
    this.onPreload()
  }

  /**
   * 创建 - 子类重写 onCreate 而非 create
   */
  create(data) {
    // 初始化输入管理器
    this.input_ = new InputManager(this).init()

    this.setupSceneEvents()
    this.onCreate(data)

    // 通知 Vue 场景已就绪
    EventBus.emit('scene-ready', this)
    this.emitVue('scene:ready', { scene: this.sceneKey })
  }

  /**
   * 更新 - 子类重写 onUpdate 而非 update
   */
  update(time, delta) {
    this.frameCount++
    this.onUpdate(time, delta)
  }

  // ==================== 子类重写的钩子方法 ====================

  /** @virtual 子类重写：初始化 */
  onInit(data) { }

  /** @virtual 子类重写：预加载资源 */
  onPreload() { }

  /** @virtual 子类重写：创建游戏对象 */
  onCreate(data) { }

  /** @virtual 子类重写：每帧更新 */
  onUpdate(time, delta) { }

  /** @virtual 子类重写：场景关闭时清理 */
  onShutdown() { }

  // ==================== Vue 通信 ====================

  /**
   * 发送事件到 Vue
   * @param {string} type - 事件类型
   * @param {any} data - 事件数据
   */
  emitVue(type, data) {
    EventBus.emit('game-event', { type, data, scene: this.sceneKey })
  }

  /**
   * 监听来自 Vue 的事件
   * @param {string} event - 事件名
   * @param {Function} callback - 回调函数
   */
  onVue(event, callback) {
    EventBus.on(event, callback, this)
    // 场景关闭时自动清理
    this.events.on('shutdown', () => {
      EventBus.off(event, callback, this)
    })
  }

  /**
   * 一次性监听 Vue 事件
   */
  onceVue(event, callback) {
    EventBus.once(event, callback, this)
  }

  // ==================== 场景导航 ====================

  /**
   * 切换到另一个场景
   * @param {string} key - 目标场景 key
   * @param {Object} data - 传递的数据
   */
  goTo(key, data = {}) {
    this.emitVue('scene:transition', { from: this.sceneKey, to: key })
    this.scene.start(key, data)
  }

  /**
   * 启动并行场景（如 UI 层）
   * @param {string} key - 场景 key
   * @param {Object} data - 传递的数据
   */
  launchParallel(key, data = {}) {
    this.scene.launch(key, data)
  }

  /**
   * 停止并行场景
   */
  stopParallel(key) {
    this.scene.stop(key)
  }

  /**
   * 重启当前场景
   */
  restart(data = {}) {
    this.scene.restart(data)
  }

  // ==================== 便捷工具方法 ====================

  /**
   * 创建矩形纹理
   */
  createRectTexture(key, color, width, height) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    graphics.fillStyle(color, 1)
    graphics.fillRect(0, 0, width, height)
    graphics.generateTexture(key, width, height)
    graphics.destroy()
  }

  /**
   * 创建圆形纹理
   */
  createCircleTexture(key, color, radius) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    graphics.fillStyle(color, 1)
    graphics.fillCircle(radius, radius, radius)
    graphics.generateTexture(key, radius * 2, radius * 2)
    graphics.destroy()
  }

  /**
   * 延迟执行
   * @param {number} delay - 延迟毫秒数
   * @param {Function} callback - 回调
   * @returns {Phaser.Time.TimerEvent}
   */
  delay(delay, callback) {
    return this.time.delayedCall(delay, callback, [], this)
  }

  /**
   * 循环定时器
   * @param {number} interval - 间隔毫秒数
   * @param {Function} callback - 回调
   * @param {number} repeat - 重复次数，-1 为无限
   * @returns {Phaser.Time.TimerEvent}
   */
  interval(interval, callback, repeat = -1) {
    return this.time.addEvent({
      delay: interval,
      callback,
      callbackScope: this,
      loop: repeat === -1,
      repeat: repeat === -1 ? undefined : repeat
    })
  }

  /**
   * 相机震动
   */
  shake(duration = 200, intensity = 0.01) {
    this.cameras.main.shake(duration, intensity)
  }

  /**
   * 相机闪光
   */
  flash(duration = 300, r = 255, g = 255, b = 255) {
    this.cameras.main.flash(duration, r, g, b)
  }

  /**
   * 相机淡出淡入
   */
  fade(duration = 500, callback) {
    this.cameras.main.fadeOut(duration)
    if (callback) {
      this.delay(duration, () => {
        callback()
        this.cameras.main.fadeIn(duration)
      })
    }
  }

  // ==================== 内部方法 ====================

  /**
   * 设置加载事件监听
   */
  setupLoadEvents() {
    this.load.on('progress', (value) => {
      this.emitVue('load:progress', { progress: value, scene: this.sceneKey })
    })

    this.load.on('complete', () => {
      this.emitVue('load:complete', { scene: this.sceneKey })
    })
  }

  /**
   * 设置场景事件监听
   */
  setupSceneEvents() {
    this.events.on('pause', () => this.emitVue('scene:pause', { scene: this.sceneKey }))
    this.events.on('resume', () => this.emitVue('scene:resume', { scene: this.sceneKey }))
    this.events.on('sleep', () => this.emitVue('scene:sleep', { scene: this.sceneKey }))
    this.events.on('wake', () => this.emitVue('scene:wake', { scene: this.sceneKey }))

    this.events.on('shutdown', () => {
      this.emitVue('scene:shutdown', { scene: this.sceneKey })
      this.onShutdown()

      // 清理输入管理器
      if (this.input_) {
        this.input_.destroy()
        this.input_ = null
      }
    })
  }

  /**
   * 节流日志（避免刷屏）
   */
  logThrottled(type, data, frames = 60) {
    if (this.frameCount % frames === 0) {
      this.emitVue(type, data)
    }
  }
}
