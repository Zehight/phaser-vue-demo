/**
 * BaseScene.js - 场景基类
 * 
 * ===== Phaser 3 场景系统核心概念 =====
 * 
 * 【什么是场景 Scene？】
 * 场景是 Phaser 游戏的基本组织单元，类似于游戏中的"关卡"或"界面"
 * 一个游戏通常由多个场景组成：
 * - Boot: 启动场景，加载最基础的资源
 * - Preloader: 预加载场景，加载所有游戏资源并显示进度条
 * - MainMenu: 主菜单场景
 * - Game: 主游戏场景
 * - GameOver: 游戏结束场景
 * - UI: UI 层场景（可与其他场景并行运行）
 * 
 * 【场景生命周期】
 * 1. init(data)    - 初始化，接收传入的数据，重置状态
 * 2. preload()     - 加载资源
 * 3. create(data)  - 创建游戏对象，资源加载完成后调用
 * 4. update(time, delta) - 每帧调用的更新循环
 * 5. shutdown()    - 场景关闭时的清理
 * 
 * 【场景运行模式】
 * - start: 停止当前场景，启动新场景
 * - launch: 启动新场景，但当前场景继续运行（并行场景）
 * - pause/resume: 暂停/恢复场景
 * - sleep/wake: 休眠/唤醒场景（更轻量的暂停）
 * - stop: 完全停止场景
 * 
 * 【场景间通信】
 * 1. 通过 start/launch 传递数据: this.scene.start('NextScene', { score: 100 })
 * 2. 通过 Registry（全局数据存储）: this.registry.set('highscore', 999)
 * 3. 通过事件系统: this.scene.get('OtherScene').events.emit('custom-event', data)
 */

import Phaser from 'phaser'
import EventBus from '../EventBus'
import { InputManager, Actions } from '../input'
import { DPR, DESIGN_WIDTH, DESIGN_HEIGHT } from '../config'

export default class BaseScene extends Phaser.Scene {
  /**
   * 场景构造函数
   * 
   * @param {string} key - 场景的唯一标识符
   *                       用于场景切换：this.scene.start(key)
   * 
   * 【构造函数 vs init()】
   * - 构造函数：只在游戏启动时执行一次，放不变的配置
   * - init()：每次场景启动都会执行，放需要重置的状态
   * 
   * 常见错误：把 score = 0 放在构造函数里，导致重启场景时分数没有重置
   */
  constructor(key) {
    // 调用父类构造函数，传入场景配置
    // 可以传入更多配置，如 { key, active, visible, physics }
    super({ key })

    /** @type {string} 场景标识 */
    this.sceneKey = key

    /** @type {number} 场景运行时间（毫秒），基于 delta 累加，不受帧率影响 */
    this.elapsedTime = 0

    /** @type {Map<string, number>} 节流计时器（用于 logThrottled） */
    this._throttleTimers = new Map()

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

  // ==================== DPR 感知的响应式布局 API ====================
  //
  // 【为什么需要这些 helpers？】
  //
  // 为了在高清屏上渲染清晰，游戏 canvas 实际像素 = 设计尺寸 × DPR
  // 例如 DPR=2 时，800×600 的设计分辨率变成了 1600×1200 的游戏坐标
  //
  // 开发者可以用"设计值"思考布局，然后通过 s() 转为游戏坐标
  // 或直接用百分比定位 relX/relY，天然与 DPR 无关
  //
  // 【使用示例】
  //
  // // 用设计值定位（推荐用于固定偏移）
  // this.add.text(this.cx, this.s(40), '标题', { fontSize: this.fontSize(36) })
  //
  // // 用百分比定位（推荐用于自适应布局）
  // this.add.text(this.relX(0.5), this.relY(0.07), '标题', { fontSize: this.fontSize(36) })
  //
  // // 从边缘偏移
  // this.createButton(this.fromRight(10), this.fromBottom(10), '按钮', callback)

  /**
   * 设备像素比
   * @returns {number}
   */
  get dpr() {
    return DPR
  }

  /**
   * 游戏坐标系宽度（= DESIGN_WIDTH × DPR）
   * @returns {number}
   */
  get gw() {
    return DESIGN_WIDTH * DPR
  }

  /**
   * 游戏坐标系高度（= DESIGN_HEIGHT × DPR）
   * @returns {number}
   */
  get gh() {
    return DESIGN_HEIGHT * DPR
  }

  /**
   * 游戏画布水平中心
   * @returns {number}
   */
  get cx() {
    return this.gw / 2
  }

  /**
   * 游戏画布垂直中心
   * @returns {number}
   */
  get cy() {
    return this.gh / 2
  }

  /**
   * 将设计值缩放到游戏坐标（design value → game coordinate）
   *
   * 命名为 s (scale) 便于高频使用
   *
   * @param {number} designValue - 以设计分辨率 (800×600) 为基准的值
   * @returns {number} 游戏坐标系中的值
   *
   * 【示例】
   * this.s(100)  // DPR=1 → 100,  DPR=2 → 200
   * this.s(40)   // DPR=1 → 40,   DPR=2 → 80
   */
  s(designValue) {
    return designValue * DPR
  }

  /**
   * 将设计字号转为游戏字号字符串
   *
   * @param {number} designPx - 以设计分辨率为基准的字号（px）
   * @returns {string} 游戏坐标系中的字号字符串，如 '48px'
   *
   * 【示例】
   * this.fontSize(24)  // DPR=1 → '24px',  DPR=2 → '48px'
   *
   * 【用法】
   * this.add.text(x, y, '文本', { fontSize: this.fontSize(24) })
   */
  fontSize(designPx) {
    return Math.round(designPx * DPR) + 'px'
  }

  /**
   * 百分比 → 水平游戏坐标（天然 DPR 安全）
   *
   * @param {number} pct - 百分比 (0-1)，0.5 = 50% 位置
   * @returns {number} 游戏坐标
   *
   * 【示例】
   * this.relX(0.5)  // 水平正中间
   * this.relX(0.1)  // 距左 10%
   */
  relX(pct) {
    return this.gw * pct
  }

  /**
   * 百分比 → 垂直游戏坐标（天然 DPR 安全）
   *
   * @param {number} pct - 百分比 (0-1)
   * @returns {number} 游戏坐标
   */
  relY(pct) {
    return this.gh * pct
  }

  /**
   * 从右边缘向左偏移（设计值）
   *
   * @param {number} designOffset - 设计像素偏移量
   * @returns {number} 游戏坐标
   *
   * 【示例】
   * this.fromRight(10)  // 距右边缘 10 设计像素
   */
  fromRight(designOffset) {
    return this.gw - designOffset * DPR
  }

  /**
   * 从底部向上偏移（设计值）
   *
   * @param {number} designOffset - 设计像素偏移量
   * @returns {number} 游戏坐标
   *
   * 【示例】
   * this.fromBottom(10)  // 距底部 10 设计像素
   */
  fromBottom(designOffset) {
    return this.gh - designOffset * DPR
  }

  // ==================== 生命周期钩子 ====================
  // 
  // 【设计说明】
  // 基类重写 Phaser 的生命周期方法（init/preload/create/update）
  // 子类通过重写 onInit/onPreload/onCreate/onUpdate 来实现自己的逻辑
  // 这样基类可以在前后添加通用逻辑（如事件发送、输入初始化等）

  /**
   * 初始化 - Phaser 生命周期第一步
   * 
   * 【何时调用】
   * - 场景首次启动时
   * - 场景重启时 (this.scene.restart())
   * - 从其他场景切换过来时 (this.scene.start('ThisScene', data))
   * 
   * @param {Object} data - 从上一个场景传递过来的数据
   * 
   * 【使用场景】
   * - 重置游戏状态（分数、生命值等）
   * - 接收上一场景传递的数据
   * - 根据传入数据决定场景行为
   * 
   * 【示例】
   * // 从主菜单进入游戏
   * this.scene.start('Game', { level: 1, difficulty: 'hard' })
   * 
   * // Game 场景的 init
   * init(data) {
   *   this.currentLevel = data.level || 1
   *   this.difficulty = data.difficulty || 'normal'
   *   this.score = 0  // 每次进入都重置
   * }
   */
  init(data) {
    this.elapsedTime = 0
    this._throttleTimers.clear()
    this.emitVue('scene:init', { scene: this.sceneKey, data })
    this.onInit(data)  // 子类重写这个方法
  }

  /**
   * 预加载 - Phaser 生命周期第二步
   * 
   * 【何时调用】
   * - init() 之后，create() 之前
   * - 只有当需要加载资源时才有意义
   * 
   * 【资源加载 API】
   * 
   * // 图片
   * this.load.image('key', 'path/to/image.png')
   * 
   * // 精灵图（帧动画用）
   * this.load.spritesheet('player', 'path/to/spritesheet.png', {
   *   frameWidth: 32,   // 每帧宽度
   *   frameHeight: 48,  // 每帧高度
   *   startFrame: 0,    // 起始帧
   *   endFrame: 7       // 结束帧
   * })
   * 
   * // 纹理图集（推荐，性能更好）
   * this.load.atlas('key', 'path/to/atlas.png', 'path/to/atlas.json')
   * 
   * // 音频（多格式兼容不同浏览器）
   * this.load.audio('bgm', ['audio/bgm.ogg', 'audio/bgm.mp3'])
   * 
   * // Tilemap
   * this.load.tilemapTiledJSON('map', 'path/to/map.json')
   * 
   * // JSON 数据
   * this.load.json('config', 'path/to/config.json')
   * 
   * // 字体
   * this.load.bitmapFont('font', 'fonts/font.png', 'fonts/font.xml')
   * 
   * 【加载进度监听】
   * this.load.on('progress', (value) => { console.log(value) })  // 0-1
   * this.load.on('complete', () => { console.log('加载完成') })
   * 
   * 【最佳实践】
   * - 在 Boot 场景加载最少的资源（Logo、进度条背景）
   * - 在 Preloader 场景加载所有游戏资源
   * - 显示加载进度条提升用户体验
   */
  preload() {
    this.setupLoadEvents()
    this.onPreload()  // 子类重写这个方法
  }

  /**
   * 创建 - Phaser 生命周期第三步
   * 
   * 【何时调用】
   * - preload() 中所有资源加载完成后
   * - 如果 preload() 为空，立即调用
   * 
   * @param {Object} data - 与 init() 接收的相同数据
   * 
   * 【主要职责】
   * - 创建游戏对象（精灵、文本、UI 等）
   * - 设置物理碰撞
   * - 绑定输入事件
   * - 创建动画（如果没有在 Preloader 中创建）
   * - 设置相机
   * 
   * 【创建游戏对象 API】
   * 
   * // 图片和精灵
   * this.add.image(x, y, 'key')                    // 静态图片
   * this.add.sprite(x, y, 'key')                   // 可动画精灵
   * this.physics.add.sprite(x, y, 'key')           // 物理精灵
   * this.physics.add.image(x, y, 'key')            // 物理图片
   * 
   * // 图形
   * this.add.rectangle(x, y, width, height, color) // 矩形
   * this.add.circle(x, y, radius, color)           // 圆形
   * this.add.graphics()                            // 自定义图形
   * 
   * // 文本
   * this.add.text(x, y, 'Hello', { 
   *   fontSize: '32px', 
   *   fill: '#fff',
   *   fontFamily: 'Arial'
   * })
   * 
   * // 组
   * this.add.group()                               // 普通组
   * this.physics.add.group()                       // 物理组
   * this.physics.add.staticGroup()                 // 静态物理组（不动的物体）
   * 
   * // 容器（用于组织复杂 UI）
   * this.add.container(x, y, [child1, child2])
   * 
   * // Tilemap
   * const map = this.make.tilemap({ key: 'map' })
   * 
   * 【物理碰撞设置】
   * 
   * // collider: 物理碰撞（会阻挡）
   * this.physics.add.collider(player, platforms)
   * this.physics.add.collider(player, enemies, this.onHit, null, this)
   * 
   * // overlap: 重叠检测（不阻挡，用于触发）
   * this.physics.add.overlap(player, coins, this.collectCoin, null, this)
   * 
   * // 碰撞回调参数: callback(object1, object2)
   * // processCallback: 可选，返回 false 则忽略此次碰撞
   * 
   * 【输入设置】
   * 
   * // 键盘
   * this.cursors = this.input.keyboard.createCursorKeys()  // 方向键
   * this.spacebar = this.input.keyboard.addKey('SPACE')    // 单个按键
   * 
   * // 鼠标/触摸
   * this.input.on('pointerdown', (pointer) => { })
   * this.input.on('pointermove', (pointer) => { })
   * this.input.on('pointerup', (pointer) => { })
   * 
   * // 游戏对象交互
   * sprite.setInteractive()
   * sprite.on('pointerdown', () => { })
   * 
   * 【相机设置】
   * 
   * this.cameras.main.setBounds(0, 0, mapWidth, mapHeight)  // 相机边界
   * this.cameras.main.startFollow(player)                    // 跟随玩家
   * this.cameras.main.setZoom(2)                             // 缩放
   * this.cameras.main.fadeIn(1000)                           // 淡入
   * 
   * 【动画创建】
   * 
   * this.anims.create({
   *   key: 'walk',                                   // 动画名称
   *   frames: this.anims.generateFrameNumbers('player', {
   *     start: 0, end: 3                             // 帧范围
   *   }),
   *   frameRate: 10,                                 // 帧率
   *   repeat: -1                                     // -1 = 无限循环
   * })
   */
  create(data) {
    // 初始化输入管理器
    this.input_ = new InputManager(this).init()

    this.setupSceneEvents()
    this.onCreate(data)  // 子类重写这个方法

    // 通知 Vue 场景已就绪
    EventBus.emit('scene-ready', this)
    this.emitVue('scene:ready', { scene: this.sceneKey })
  }

  /**
   * 更新 - Phaser 生命周期第四步（每帧调用）
   * 
   * 【何时调用】
   * - 每一帧都会调用（通常 60fps）
   * - create() 之后开始调用
   * - 场景暂停时不调用
   * 
   * @param {number} time - 游戏启动至今的总时间（毫秒）
   * @param {number} delta - 距离上一帧的时间差（毫秒）
   * 
   * 【time vs delta】
   * - time: 绝对时间，用于判断"游戏进行了多久"
   * - delta: 帧间隔，用于帧率无关的运动计算
   * 
   * 【帧率无关的移动计算】
   * 
   * // 错误示范：速度依赖帧率
   * this.player.x += 5  // 60fps 时每秒移动 300 像素，30fps 时每秒移动 150 像素
   * 
   * // 正确示范：使用 delta
   * const speed = 300  // 像素/秒
   * this.player.x += speed * (delta / 1000)  // 无论帧率如何，每秒移动 300 像素
   * 
   * 【常见 update 模式】
   * 
   * update(time, delta) {
   *   // 游戏结束时跳过更新
   *   if (this.gameOver) return
   *   
   *   // 处理输入
   *   if (this.cursors.left.isDown) {
   *     this.player.setVelocityX(-200)
   *   }
   *   
   *   // 单次按键检测（用于跳跃等）
   *   if (Phaser.Input.Keyboard.JustDown(this.spacebar)) {
   *     this.player.setVelocityY(-400)
   *   }
   *   
   *   // 边界检查
   *   if (this.player.y > this.cameras.main.height) {
   *     this.gameOver = true
   *     this.scene.start('GameOver')
   *   }
   * }
   * 
   * 【性能优化】
   * - 避免在 update 中创建对象（使用对象池）
   * - 避免频繁的字符串操作
   * - 使用事件驱动而非轮询检测
   * - 对不需要每帧更新的逻辑使用定时器
   */
  update(time, delta) {
    // 使用 delta 累加时间，不依赖帧率
    this.elapsedTime += delta
    this.onUpdate(time, delta)  // 子类重写这个方法
  }

  // ==================== 子类重写的钩子方法 ====================
  // 
  // 子类应该重写这些 on* 方法，而不是直接重写 Phaser 的生命周期方法
  // 这样基类的通用逻辑（事件发送、输入初始化等）能正常工作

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
  // 
  // 【Phaser 与 Vue 通信】
  // 使用 EventBus（事件总线）模式进行双向通信
  // - Phaser -> Vue: this.emitVue('event', data)
  // - Vue -> Phaser: EventBus.emit('event', data)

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
    // 场景关闭时自动清理（防止内存泄漏）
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
  // 
  // 【场景切换 API】
  // 
  // this.scene.start('key', data)    // 停止当前场景，启动目标场景
  // this.scene.launch('key', data)   // 启动目标场景，当前场景继续运行（并行）
  // this.scene.stop('key')           // 停止指定场景
  // this.scene.pause('key')          // 暂停指定场景
  // this.scene.resume('key')         // 恢复指定场景
  // this.scene.sleep('key')          // 休眠场景（比 pause 更轻量）
  // this.scene.wake('key')           // 唤醒休眠的场景
  // this.scene.restart(data)         // 重启当前场景
  // this.scene.get('key')            // 获取场景实例
  // this.scene.bringToTop('key')     // 将场景移到最上层
  // this.scene.sendToBack('key')     // 将场景移到最下层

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
   * 
   * 【并行场景典型用法】
   * - 主游戏场景 + UI 场景（HUD、暂停菜单等）
   * - 背景场景 + 主游戏场景
   * - 对话框场景覆盖在游戏场景上
   * 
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
   * 创建矩形纹理（动态生成纹理，无需加载图片）
   * 
   * 【使用场景】
   * - 快速原型开发
   * - 简单的占位图形
   * - 调试用碰撞框显示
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
   * 
   * 【Phaser 定时器 vs setTimeout】
   * 推荐使用 Phaser 的定时器，因为：
   * - 场景暂停时自动暂停
   * - 场景销毁时自动清理
   * - 与游戏循环同步
   * 
   * @param {number} delay - 延迟毫秒数
   * @param {Function} callback - 回调
   * @returns {Phaser.Time.TimerEvent} 定时器事件，可用于取消
   * 
   * 【取消定时器】
   * const timer = this.delay(1000, callback)
   * timer.remove()  // 取消
   */
  delay(delay, callback) {
    return this.time.delayedCall(delay, callback, [], this)
  }

  /**
   * 循环定时器
   * 
   * @param {number} interval - 间隔毫秒数
   * @param {Function} callback - 回调
   * @param {number} repeat - 重复次数，-1 为无限
   * @returns {Phaser.Time.TimerEvent}
   * 
   * 【定时器 API】
   * 
   * // 一次性定时器
   * this.time.delayedCall(1000, callback)
   * 
   * // 循环定时器
   * this.time.addEvent({
   *   delay: 1000,           // 间隔
   *   callback: callback,
   *   callbackScope: this,
   *   loop: true,            // 无限循环
   *   // 或者
   *   repeat: 5              // 重复 5 次
   * })
   * 
   * // 暂停/恢复定时器
   * timer.paused = true
   * timer.paused = false
   * 
   * // 移除定时器
   * timer.remove()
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
   * 
   * 【相机效果 API】
   * 
   * // 震动
   * this.cameras.main.shake(duration, intensity)
   * 
   * // 闪光（受击、获得道具等）
   * this.cameras.main.flash(duration, r, g, b)
   * 
   * // 淡出/淡入（场景切换）
   * this.cameras.main.fadeOut(duration, r, g, b)
   * this.cameras.main.fadeIn(duration, r, g, b)
   * 
   * // 缩放
   * this.cameras.main.zoomTo(zoom, duration)
   * 
   * // 旋转
   * this.cameras.main.rotateTo(angle, false, duration)
   * 
   * // 滚动到指定位置
   * this.cameras.main.pan(x, y, duration)
   * 
   * // 事件监听
   * this.cameras.main.on('camerafadeoutcomplete', callback)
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
   * 
   * 【场景事件】
   * - pause: 场景暂停
   * - resume: 场景恢复
   * - sleep: 场景休眠
   * - wake: 场景唤醒
   * - shutdown: 场景关闭（stop 或 start 到其他场景）
   * - destroy: 场景销毁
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
   * 节流日志（基于时间间隔，不依赖帧率）
   * @param {string} type - 事件类型
   * @param {any} data - 事件数据
   * @param {number} intervalMs - 最小间隔时间（毫秒），默认 1000ms
   */
  logThrottled(type, data, intervalMs = 1000) {
    const lastTime = this._throttleTimers.get(type) || 0
    if (this.elapsedTime - lastTime >= intervalMs) {
      this._throttleTimers.set(type, this.elapsedTime)
      this.emitVue(type, data)
    }
  }

  /**
   * 基于时间的条件检查（替代 frameCount % N === 0 的模式）
   * 
   * 【为什么不用 frameCount % N】
   * frameCount % 60 === 0 在 60fps 下是每秒一次
   * 但在 30fps 下就变成每两秒一次了
   * 使用时间间隔可以保证一致的行为
   * 
   * @param {string} key - 唯一标识
   * @param {number} intervalMs - 间隔时间（毫秒）
   * @returns {boolean} 是否达到时间间隔
   * 
   * 【使用示例】
   * update(time, delta) {
   *   // 每秒执行一次
   *   if (this.everyMs('spawn-enemy', 1000)) {
   *     this.spawnEnemy()
   *   }
   *   
   *   // 每 500ms 执行一次
   *   if (this.everyMs('update-score', 500)) {
   *     this.updateScoreDisplay()
   *   }
   * }
   */
  everyMs(key, intervalMs) {
    const timerKey = `_every_${key}`
    const lastTime = this._throttleTimers.get(timerKey) || 0
    if (this.elapsedTime - lastTime >= intervalMs) {
      this._throttleTimers.set(timerKey, this.elapsedTime)
      return true
    }
    return false
  }
}

// ==================== Phaser 常用 API 速查表 ====================
// 
// 【数学工具 Phaser.Math】
// Phaser.Math.Between(min, max)           // 随机整数
// Phaser.Math.FloatBetween(min, max)      // 随机浮点数
// Phaser.Math.Clamp(value, min, max)      // 限制范围
// Phaser.Math.Angle.Between(x1, y1, x2, y2)  // 计算角度
// Phaser.Math.Distance.Between(x1, y1, x2, y2)  // 计算距离
// Phaser.Math.DegToRad(degrees)           // 角度转弧度
// Phaser.Math.RadToDeg(radians)           // 弧度转角度
// Phaser.Math.Percent(value, min, max)    // 计算百分比
// Phaser.Math.Linear(a, b, t)             // 线性插值
// 
// 【缓动 Tweens】
// this.tweens.add({
//   targets: sprite,          // 目标对象（可以是数组）
//   x: 400,                   // 目标值
//   y: 300,
//   alpha: 0,                 // 透明度
//   scale: 2,                 // 缩放
//   angle: 360,               // 旋转
//   duration: 1000,           // 持续时间（毫秒）
//   delay: 0,                 // 延迟开始
//   ease: 'Power2',           // 缓动函数
//   yoyo: false,              // 是否来回
//   repeat: 0,                // 重复次数（-1 无限）
//   hold: 0,                  // yoyo 时在终点停留时间
//   onStart: () => {},        // 开始回调
//   onComplete: () => {},     // 完成回调
//   onUpdate: () => {}        // 每帧回调
// })
// 
// 【常用缓动函数】
// 'Linear', 'Quad', 'Cubic', 'Quart', 'Quint', 'Sine', 'Expo', 'Circ', 
// 'Back', 'Elastic', 'Bounce'
// 每个都可以加后缀: .easeIn, .easeOut, .easeInOut
// 例如: 'Quad.easeOut', 'Bounce.easeIn'
// 
// 【全局注册表 Registry】
// this.registry.set('key', value)         // 设置
// this.registry.get('key')                // 获取
// this.registry.inc('key', 1)             // 增加
// this.registry.events.on('changedata-key', callback)  // 监听变化
// 
// 【数据组件 Data Manager】
// sprite.setData('key', value)            // 设置数据
// sprite.getData('key')                   // 获取数据
// sprite.data.values.key                  // 另一种获取方式
// sprite.setData({ key1: val1, key2: val2 })  // 批量设置
// sprite.on('changedata-key', callback)   // 监听数据变化
// 
// 【输入检测】
// this.input.keyboard.createCursorKeys()  // 方向键
// this.input.keyboard.addKey('SPACE')     // 单个按键
// this.input.keyboard.addKeys('W,A,S,D')  // 多个按键
// key.isDown                              // 是否按下
// key.isUp                                // 是否抬起
// Phaser.Input.Keyboard.JustDown(key)     // 刚刚按下（单次触发）
// Phaser.Input.Keyboard.JustUp(key)       // 刚刚抬起
// 
// 【指针/鼠标】
// this.input.activePointer                // 当前活动指针
// pointer.x, pointer.y                    // 位置
// pointer.worldX, pointer.worldY          // 世界坐标位置
// pointer.isDown                          // 是否按下
// pointer.leftButtonDown()                // 左键按下
// pointer.rightButtonDown()               // 右键按下
// 
// 【物理世界设置】
// this.physics.world.setBounds(x, y, width, height)  // 世界边界
// this.physics.world.gravity.y = 300      // 重力
// this.physics.world.timeScale = 0.5      // 时间缩放（慢动作）
// this.physics.pause()                    // 暂停物理
// this.physics.resume()                   // 恢复物理
