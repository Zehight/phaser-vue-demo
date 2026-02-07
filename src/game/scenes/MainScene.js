/**
 * MainScene.js - 主游戏场景
 * 
 * 这个文件是整个 Demo 的核心，包含了 Phaser 中各种事件的示例
 * 
 * ==================== Phaser 场景生命周期 ====================
 * 
 * 1. init(data)     - 场景初始化，接收传递的数据
 * 2. preload()      - 预加载资源（图片、音频、JSON等）
 * 3. create()       - 创建游戏对象，设置事件监听
 * 4. update(time, delta) - 每帧调用，游戏主循环
 * 
 * 场景还有其他生命周期方法：
 * - shutdown()      - 场景关闭时
 * - destroy()       - 场景销毁时
 * - pause()         - 场景暂停时
 * - resume()        - 场景恢复时
 * - sleep()         - 场景休眠时
 * - wake()          - 场景唤醒时
 */

import Phaser from 'phaser'
import EventBus from '../EventBus'

export default class MainScene extends Phaser.Scene {
  constructor() {
    /**
     * 调用父类构造函数，传入场景唯一标识
     * 这个 key 用于在场景管理器中引用此场景
     * 例如：this.scene.start('MainScene')
     */
    super({ key: 'MainScene' })

    // ==================== 场景属性 ====================

    /** @type {Phaser.Physics.Arcade.Sprite} 玩家精灵 */
    this.player = null

    /** @type {Phaser.Types.Input.Keyboard.CursorKeys} 方向键 */
    this.cursors = null

    /** @type {Phaser.Physics.Arcade.Group} 可交互物体组 */
    this.interactiveGroup = null

    /** @type {Phaser.Physics.Arcade.StaticGroup} 平台组（静态物理体） */
    this.platforms = null

    /** @type {Object} WASD 键位 */
    this.wasd = null

    /** @type {Phaser.Input.Keyboard.Key} 空格键 */
    this.spaceKey = null

    /** @type {number} 帧计数器（用于节流 update 日志） */
    this.frameCount = 0
  }

  // ==================== 生命周期：init ====================

  /**
   * init - 场景初始化
   * 
   * 这是场景生命周期的第一个方法
   * 在这里可以：
   * - 接收从其他场景传来的数据
   * - 初始化场景级别的变量
   * - 重置场景状态
   * 
   * @param {Object} data - 从其他场景传递的数据
   */
  init(data) {
    // 发送事件到 Vue，通知场景开始初始化
    this.emitToVue('🔄 Scene.init', '场景初始化开始')

    // 如果有传递数据，可以在这里处理
    if (data && Object.keys(data).length > 0) {
      this.emitToVue('📦 Scene.init 数据', JSON.stringify(data))
    }

    // 重置帧计数器
    this.frameCount = 0
  }

  // ==================== 生命周期：preload ====================

  /**
   * preload - 资源预加载
   * 
   * 在这个方法中加载所有游戏需要的资源
   * 加载完成后才会调用 create()
   * 
   * 支持的资源类型：
   * - this.load.image()      - 普通图片
   * - this.load.spritesheet() - 精灵图（帧动画）
   * - this.load.atlas()      - 纹理图集
   * - this.load.audio()      - 音频文件
   * - this.load.json()       - JSON 数据
   * - this.load.tilemapTiledJSON() - Tiled 地图
   * - this.load.bitmapFont() - 位图字体
   * - this.load.video()      - 视频文件
   */
  preload() {
    this.emitToVue('📥 Scene.preload', '开始加载资源')

    // ==================== 加载进度事件 ====================

    /**
     * 监听加载进度
     * 这对于显示加载进度条很有用
     */
    this.load.on('progress', (value) => {
      // value 是 0-1 之间的数值
      this.emitToVue('📊 Load.progress', `加载进度: ${Math.round(value * 100)}%`)
    })

    /**
     * 监听单个文件加载完成
     */
    this.load.on('fileprogress', (file) => {
      this.emitToVue('📄 Load.fileprogress', `加载文件: ${file.key}`)
    })

    /**
     * 监听所有资源加载完成
     */
    this.load.on('complete', () => {
      this.emitToVue('✅ Load.complete', '所有资源加载完成')
    })

    // ==================== 创建临时图形作为资源 ====================

    // 由于这是纯代码 demo，我们使用 Graphics 生成纹理
    // 在实际项目中，这里应该加载真实的图片资源

    // 创建玩家纹理（蓝色方块）
    this.createTexture('player', 0x4488ff, 40, 50)

    // 创建平台纹理（绿色方块）
    this.createTexture('platform', 0x44aa44, 200, 20)

    // 创建可交互物体纹理（各种颜色的圆形）
    this.createCircleTexture('ball-red', 0xff4444, 20)
    this.createCircleTexture('ball-yellow', 0xffff44, 20)
    this.createCircleTexture('ball-purple', 0xaa44ff, 20)

    // 创建可拖拽物体纹理
    this.createTexture('draggable', 0xff8800, 50, 50)
  }

  /**
   * 辅助方法：创建矩形纹理
   * 
   * @param {string} key - 纹理标识符
   * @param {number} color - 填充颜色
   * @param {number} width - 宽度
   * @param {number} height - 高度
   */
  createTexture(key, color, width, height) {
    // 创建 Graphics 对象用于绘制
    const graphics = this.make.graphics({ x: 0, y: 0, add: false })

    // 设置填充颜色并绘制矩形
    graphics.fillStyle(color, 1)
    graphics.fillRect(0, 0, width, height)

    // 将绘制结果生成为纹理
    graphics.generateTexture(key, width, height)

    // 销毁临时 Graphics 对象
    graphics.destroy()
  }

  /**
   * 辅助方法：创建圆形纹理
   */
  createCircleTexture(key, color, radius) {
    const graphics = this.make.graphics({ x: 0, y: 0, add: false })
    graphics.fillStyle(color, 1)
    graphics.fillCircle(radius, radius, radius)
    graphics.generateTexture(key, radius * 2, radius * 2)
    graphics.destroy()
  }

  // ==================== 生命周期：create ====================

  /**
   * create - 创建游戏对象
   * 
   * 资源加载完成后调用此方法
   * 在这里创建游戏中的所有对象，设置事件监听
   */
  create() {
    this.emitToVue('🎨 Scene.create', '开始创建游戏对象')

    // ==================== 创建游戏对象 ====================

    this.createPlatforms()      // 创建平台
    this.createPlayer()         // 创建玩家
    this.createInteractiveObjects() // 创建可交互物体
    this.createDraggableObject()    // 创建可拖拽物体

    // ==================== 设置输入 ====================

    this.setupKeyboardInput()   // 键盘输入
    this.setupPointerInput()    // 鼠标/触摸输入

    // ==================== 设置物理碰撞 ====================

    this.setupCollisions()

    // ==================== 设置场景事件 ====================

    this.setupSceneEvents()

    // ==================== 设置时间事件 ====================

    this.setupTimerEvents()

    // ==================== 添加说明文字 ====================

    this.add.text(10, 10, '使用 WASD/方向键移动，空格跳跃\n点击创建物体，拖拽橙色方块', {
      fontSize: '14px',
      fill: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    })

    // 通知 Vue 场景创建完成
    EventBus.emit('scene-ready', this)
    this.emitToVue('✨ Scene.create 完成', '游戏对象创建完毕')
  }

  // ==================== 创建平台 ====================

  createPlatforms() {
    /**
     * staticGroup - 静态物理组
     * 
     * 静态物理体的特点：
     * - 不受重力影响
     * - 不会被其他物体推动
     * - 性能更好（不需要计算运动）
     * - 适合：地面、墙壁、固定平台
     */
    this.platforms = this.physics.add.staticGroup()

    // 创建地面（底部平台）
    // create(x, y, key) 创建并添加到组
    const ground = this.platforms.create(400, 580, 'platform')
    // 设置缩放并刷新物理体
    ground.setScale(4, 1).refreshBody()

    // 创建其他平台
    this.platforms.create(600, 450, 'platform')
    this.platforms.create(200, 350, 'platform')
    this.platforms.create(500, 250, 'platform')

    this.emitToVue('🏗️ 创建平台', `共创建 ${this.platforms.getLength()} 个平台`)
  }

  // ==================== 创建玩家 ====================

  createPlayer() {
    /**
     * physics.add.sprite - 创建带物理的精灵
     * 
     * 与普通 sprite 的区别：
     * - 自动添加物理体
     * - 可以设置速度、加速度、重力
     * - 可以参与碰撞检测
     */
    this.player = this.physics.add.sprite(100, 300, 'player')

    // ==================== 物理体属性设置 ====================

    /**
     * setBounce - 设置弹性系数
     * 0 = 不反弹，1 = 完全反弹
     */
    this.player.setBounce(0.2)

    /**
     * setCollideWorldBounds - 是否与世界边界碰撞
     * 防止对象移出画布
     */
    this.player.setCollideWorldBounds(true)

    /**
     * body.setGravityY - 设置物体自身的额外重力
     * 这会叠加到世界重力上
     */
    // this.player.body.setGravityY(100)

    /**
     * setDrag - 设置阻力
     * 物体运动时会逐渐减速
     */
    this.player.setDrag(100)

    // ==================== 玩家物理事件 ====================

    /**
     * worldbounds 事件
     * 当物体碰到世界边界时触发
     * 需要先开启 onWorldBounds
     */
    this.player.body.onWorldBounds = true
    this.player.body.world.on('worldbounds', (body, up, down, left, right) => {
      if (body.gameObject === this.player) {
        let direction = ''
        if (up) direction = '上'
        if (down) direction = '下'
        if (left) direction = '左'
        if (right) direction = '右'
        this.emitToVue('🌍 Physics.worldbounds', `玩家碰到世界${direction}边界`)
      }
    })

    this.emitToVue('👤 创建玩家', '玩家精灵已创建')
  }

  // ==================== 创建可交互物体 ====================

  createInteractiveObjects() {
    /**
     * physics.add.group - 创建动态物理组
     * 
     * 与 staticGroup 的区别：
     * - 动态物理体会受重力影响
     * - 可以被推动、有速度
     * - 适合：敌人、道具、子弹
     */
    this.interactiveGroup = this.physics.add.group()

    // 创建几个示例球
    const ballTypes = ['ball-red', 'ball-yellow', 'ball-purple']

    for (let i = 0; i < 3; i++) {
      const x = 200 + i * 200
      const ball = this.interactiveGroup.create(x, 100, ballTypes[i])

      // 设置弹性
      ball.setBounce(0.8)
      ball.setCollideWorldBounds(true)

      // ==================== 设置交互事件 ====================

      /**
       * setInteractive - 开启交互功能
       * 
       * 可选配置：
       * - useHandCursor: true  // 悬停时显示手型光标
       * - draggable: true      // 可拖拽
       * - pixelPerfect: true   // 像素级精确点击检测
       */
      ball.setInteractive({ useHandCursor: true })

      // 存储原始颜色用于 hover 效果
      ball.setData('type', ballTypes[i])

      // ==================== 物体级别的输入事件 ====================

      /**
       * pointerover - 鼠标移入物体
       */
      ball.on('pointerover', () => {
        ball.setTint(0xffffff) // 变亮
        this.emitToVue('🔵 Object.pointerover', `鼠标移入 ${ball.getData('type')}`)
      })

      /**
       * pointerout - 鼠标移出物体
       */
      ball.on('pointerout', () => {
        ball.clearTint() // 恢复原色
        this.emitToVue('🔴 Object.pointerout', `鼠标移出 ${ball.getData('type')}`)
      })

      /**
       * pointerdown - 在物体上按下鼠标
       */
      ball.on('pointerdown', (pointer) => {
        // 给物体一个向上的速度，模拟"弹起"效果
        ball.setVelocityY(-200)
        this.emitToVue('⬇️ Object.pointerdown', `点击了 ${ball.getData('type')}`)
      })

      /**
       * pointerup - 在物体上释放鼠标
       */
      ball.on('pointerup', () => {
        this.emitToVue('⬆️ Object.pointerup', `释放了 ${ball.getData('type')}`)
      })
    }

    this.emitToVue('🎾 创建交互物体', `共创建 ${this.interactiveGroup.getLength()} 个球`)
  }

  // ==================== 创建可拖拽物体 ====================

  createDraggableObject() {
    // 创建一个可拖拽的方块
    const draggable = this.add.sprite(650, 200, 'draggable')

    /**
     * 设置为可拖拽
     * draggable: true 是关键配置
     */
    draggable.setInteractive({ useHandCursor: true, draggable: true })

    // ==================== 拖拽事件（物体级别） ====================

    /**
     * dragstart - 开始拖拽
     */
    draggable.on('dragstart', (pointer, dragX, dragY) => {
      draggable.setTint(0x00ff00) // 拖拽时变绿
      this.emitToVue('🎯 Object.dragstart', '开始拖拽橙色方块')
    })

    /**
     * drag - 拖拽中
     * 这个事件会在拖拽过程中持续触发
     */
    draggable.on('drag', (pointer, dragX, dragY) => {
      // 更新物体位置跟随鼠标
      draggable.x = dragX
      draggable.y = dragY
      // 这个事件触发频率很高，不记录日志避免刷屏
    })

    /**
     * dragend - 结束拖拽
     */
    draggable.on('dragend', (pointer, dragX, dragY, dropped) => {
      draggable.clearTint() // 恢复原色
      this.emitToVue('🏁 Object.dragend', `拖拽结束，位置: (${Math.round(draggable.x)}, ${Math.round(draggable.y)})`)
    })

    // ==================== 全局拖拽事件（场景级别） ====================

    /**
     * 场景的 input 也可以监听拖拽事件
     * 这些是全局的，会响应所有可拖拽物体
     */

    this.input.on('dragenter', (pointer, gameObject, dropZone) => {
      // 拖拽物体进入放置区域时触发
      this.emitToVue('📥 Input.dragenter', '拖拽物体进入放置区')
    })

    this.input.on('dragleave', (pointer, gameObject, dropZone) => {
      // 拖拽物体离开放置区域时触发
      this.emitToVue('📤 Input.dragleave', '拖拽物体离开放置区')
    })

    this.input.on('drop', (pointer, gameObject, dropZone) => {
      // 在放置区域释放时触发
      this.emitToVue('📦 Input.drop', '物体被放置')
    })

    this.emitToVue('📦 创建可拖拽物体', '橙色方块可以拖拽')
  }

  // ==================== 键盘输入设置 ====================

  setupKeyboardInput() {
    /**
     * createCursorKeys - 创建方向键对象
     * 
     * 返回一个包含以下属性的对象：
     * - up, down, left, right: 方向键
     * - space: 空格键
     * - shift: Shift 键
     */
    this.cursors = this.input.keyboard.createCursorKeys()

    /**
     * addKeys - 添加自定义按键
     * 
     * 可以用按键名或 keyCode
     * 常用按键名：W, A, S, D, SPACE, ENTER, ESC, SHIFT, CTRL 等
     */
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    })

    // 单独添加空格键
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

    // ==================== 键盘事件 ====================

    /**
     * keydown - 按键按下事件
     * 
     * 有多种监听方式：
     * 1. keydown: 所有按键
     * 2. keydown-KEY: 特定按键（如 keydown-SPACE）
     */
    this.input.keyboard.on('keydown', (event) => {
      this.emitToVue('⌨️ Keyboard.keydown', `按下: ${event.key} (keyCode: ${event.keyCode})`)
    })

    /**
     * keyup - 按键释放事件
     */
    this.input.keyboard.on('keyup', (event) => {
      this.emitToVue('⌨️ Keyboard.keyup', `释放: ${event.key}`)
    })

    /**
     * 监听特定按键 - 使用 keydown-KEY 格式
     */
    this.input.keyboard.on('keydown-SPACE', () => {
      // 玩家跳跃（仅当在地面上时）
      if (this.player.body.touching.down) {
        this.player.setVelocityY(-350)
        this.emitToVue('🦘 跳跃', '玩家跳跃！')
      }
    })

    /**
     * 监听 ESC 键 - 暂停/恢复示例
     */
    this.input.keyboard.on('keydown-ESC', () => {
      if (this.scene.isPaused()) {
        this.scene.resume()
        this.emitToVue('▶️ 恢复', '游戏恢复')
      } else {
        this.scene.pause()
        this.emitToVue('⏸️ 暂停', '游戏暂停')
      }
    })

    // ==================== 单个按键的事件 ====================

    /**
     * 可以直接在 Key 对象上监听事件
     */
    this.spaceKey.on('down', (key) => {
      // 也可以这样监听空格键
    })

    this.spaceKey.on('up', (key) => {
      // 空格键释放
    })

    this.emitToVue('⌨️ 键盘设置完成', 'WASD/方向键移动，空格跳跃，ESC暂停')
  }

  // ==================== 鼠标/触摸输入设置 ====================

  setupPointerInput() {
    // ==================== 指针移动事件 ====================

    /**
     * pointermove - 指针移动
     * 在画布上移动鼠标/手指时触发
     */
    this.input.on('pointermove', (pointer) => {
      // 节流：只在帧计数能被 30 整除时记录
      if (this.frameCount % 30 === 0) {
        this.emitToVue('🖱️ Input.pointermove', `位置: (${Math.round(pointer.x)}, ${Math.round(pointer.y)})`)
      }
    })

    // ==================== 指针按下/释放事件 ====================

    /**
     * pointerdown - 指针按下（鼠标点击/触摸开始）
     */
    this.input.on('pointerdown', (pointer, currentlyOver) => {
      this.emitToVue('👇 Input.pointerdown',
        `位置: (${Math.round(pointer.x)}, ${Math.round(pointer.y)}), ` +
        `按钮: ${pointer.button}, ` +
        `覆盖物体数: ${currentlyOver.length}`)

      // 如果点击的是空白区域，创建一个新球
      if (currentlyOver.length === 0) {
        this.createBallAtPosition(pointer.x, pointer.y)
      }
    })

    /**
     * pointerup - 指针释放
     */
    this.input.on('pointerup', (pointer) => {
      this.emitToVue('👆 Input.pointerup', `位置: (${Math.round(pointer.x)}, ${Math.round(pointer.y)})`)
    })

    /**
     * pointerupoutside - 在画布外释放
     * 当在画布内按下，然后移出画布再释放时触发
     */
    this.input.on('pointerupoutside', (pointer) => {
      this.emitToVue('👆 Input.pointerupoutside', '在画布外释放')
    })

    // ==================== 右键菜单 ====================

    /**
     * 禁用右键菜单（可选）
     * 如果需要在游戏中使用右键，需要禁用默认菜单
     */
    this.input.mouse.disableContextMenu()

    // ==================== 双击事件 ====================

    /**
     * 监听双击
     * Phaser 没有内置双击事件，需要自己实现
     */
    let lastClickTime = 0
    this.input.on('pointerdown', (pointer) => {
      const currentTime = this.time.now
      if (currentTime - lastClickTime < 300) { // 300ms 内的两次点击算双击
        this.emitToVue('👆👆 双击', `在 (${Math.round(pointer.x)}, ${Math.round(pointer.y)}) 双击`)
      }
      lastClickTime = currentTime
    })

    // ==================== 滚轮事件 ====================

    /**
     * wheel - 鼠标滚轮
     */
    this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY, deltaZ) => {
      this.emitToVue('🖲️ Input.wheel', `滚轮: deltaY=${deltaY > 0 ? '向下' : '向上'}`)
    })

    // ==================== 指针进出画布事件 ====================

    /**
     * pointerout - 指针离开画布
     */
    this.input.on('pointerout', (event) => {
      this.emitToVue('🚪 Input.pointerout', '鼠标离开游戏画布')
    })

    /**
     * pointerover - 指针进入画布
     */
    this.input.on('pointerover', (event) => {
      this.emitToVue('🚪 Input.pointerover', '鼠标进入游戏画布')
    })

    this.emitToVue('🖱️ 指针设置完成', '点击空白处创建球体')
  }

  /**
   * 在指定位置创建一个球
   */
  createBallAtPosition(x, y) {
    const colors = [0xff4444, 0x44ff44, 0x4444ff, 0xffff44, 0xff44ff, 0x44ffff]
    const color = Phaser.Utils.Array.GetRandom(colors)

    // 创建一个临时的圆形纹理
    const key = `ball-${Date.now()}`
    const graphics = this.make.graphics({ x: 0, y: 0, add: false })
    graphics.fillStyle(color, 1)
    graphics.fillCircle(15, 15, 15)
    graphics.generateTexture(key, 30, 30)
    graphics.destroy()

    // 创建球并添加到物理组
    const ball = this.interactiveGroup.create(x, y, key)
    ball.setBounce(Phaser.Math.FloatBetween(0.5, 0.9))
    ball.setCollideWorldBounds(true)

    // 给一个随机的初始速度
    ball.setVelocity(
      Phaser.Math.Between(-100, 100),
      Phaser.Math.Between(-200, -50)
    )

    // 设置交互
    ball.setInteractive({ useHandCursor: true })
    ball.on('pointerdown', () => {
      ball.setVelocityY(-250)
    })

    this.emitToVue('🆕 创建新球', `在 (${Math.round(x)}, ${Math.round(y)}) 创建了新球`)
  }

  // ==================== 物理碰撞设置 ====================

  setupCollisions() {
    /**
     * physics.add.collider - 设置碰撞
     * 
     * 碰撞会阻止物体互相穿透
     * 参数：物体1, 物体2, 碰撞回调, 处理回调, 上下文
     */

    // 玩家与平台碰撞
    this.physics.add.collider(this.player, this.platforms,
      (player, platform) => {
        // 碰撞回调 - 每次碰撞都会触发
        // 这里节流避免刷屏
        if (this.frameCount % 60 === 0) {
          this.emitToVue('💥 Physics.collider', '玩家与平台碰撞')
        }
      }
    )

    // 球与平台碰撞
    this.physics.add.collider(this.interactiveGroup, this.platforms,
      (ball, platform) => {
        // 球与平台碰撞回调
      }
    )

    // 球与球之间的碰撞
    this.physics.add.collider(this.interactiveGroup, this.interactiveGroup,
      (ball1, ball2) => {
        this.emitToVue('🔴🔵 Physics.collider', '两个球碰撞了')
      }
    )

    /**
     * physics.add.overlap - 设置重叠检测
     * 
     * 与 collider 的区别：
     * - overlap 不会阻止物体穿透
     * - 适用于：拾取道具、触发区域、检测敌人
     */
    this.physics.add.overlap(this.player, this.interactiveGroup,
      (player, ball) => {
        this.emitToVue('🔄 Physics.overlap', `玩家与 ${ball.getData('type') || '球'} 重叠`)
        // 可以在这里实现拾取逻辑
        // ball.destroy() // 拾取后销毁
      },
      // 处理回调 - 返回 false 则不触发碰撞
      (player, ball) => {
        return true // 总是触发
      }
    )

    this.emitToVue('💥 碰撞设置完成', '物理碰撞系统已配置')
  }

  // ==================== 场景事件设置 ====================

  setupSceneEvents() {
    /**
     * scene.events - 场景事件系统
     * 
     * 可以监听场景生命周期事件
     */

    /**
     * update - 每帧触发（与 update 方法同步）
     */
    this.events.on('update', (time, delta) => {
      // 这个事件每帧都触发，不记录日志
    })

    /**
     * pause - 场景暂停时
     */
    this.events.on('pause', () => {
      this.emitToVue('⏸️ Scene.pause', '场景已暂停')
    })

    /**
     * resume - 场景恢复时
     */
    this.events.on('resume', () => {
      this.emitToVue('▶️ Scene.resume', '场景已恢复')
    })

    /**
     * sleep - 场景休眠时
     */
    this.events.on('sleep', () => {
      this.emitToVue('😴 Scene.sleep', '场景进入休眠')
    })

    /**
     * wake - 场景唤醒时
     */
    this.events.on('wake', () => {
      this.emitToVue('⏰ Scene.wake', '场景被唤醒')
    })

    /**
     * shutdown - 场景关闭时
     * 适合清理事件监听器
     */
    this.events.on('shutdown', () => {
      this.emitToVue('🔌 Scene.shutdown', '场景正在关闭')
      // 清理 EventBus 监听器
      EventBus.removeAllListeners()
    })

    /**
     * destroy - 场景销毁时
     */
    this.events.on('destroy', () => {
      this.emitToVue('💀 Scene.destroy', '场景已销毁')
    })

    this.emitToVue('📡 场景事件设置完成', '已监听场景生命周期事件')
  }

  // ==================== 定时器事件设置 ====================

  setupTimerEvents() {
    /**
     * this.time - 时间管理器
     * 用于创建定时器和延迟调用
     */

    /**
     * delayedCall - 延迟执行（只执行一次）
     * 
     * 参数：延迟毫秒数, 回调函数, 参数数组, 上下文
     */
    this.time.delayedCall(2000, () => {
      this.emitToVue('⏰ Time.delayedCall', '2秒后执行的延迟回调')
    })

    /**
     * addEvent - 创建定时器事件
     * 
     * 可配置选项：
     * - delay: 延迟时间（毫秒）
     * - callback: 回调函数
     * - callbackScope: 回调的 this 指向
     * - loop: 是否循环
     * - repeat: 重复次数（-1 为无限）
     * - args: 传递给回调的参数
     */
    const timerEvent = this.time.addEvent({
      delay: 5000,
      callback: () => {
        this.emitToVue('🔁 Time.addEvent', '每5秒执行一次的定时器')
      },
      loop: true
    })

    // 可以控制定时器
    // timerEvent.pause()   // 暂停
    // timerEvent.resume()  // 恢复
    // timerEvent.remove()  // 移除
    // timerEvent.destroy() // 销毁

    /**
     * 创建一个只重复3次的定时器
     */
    this.time.addEvent({
      delay: 3000,
      callback: () => {
        this.emitToVue('🔢 Time.addEvent (repeat)', '重复3次的定时器')
      },
      repeat: 2 // 重复2次（加上首次共3次）
    })

    this.emitToVue('⏱️ 定时器设置完成', '已创建延迟和循环定时器')
  }

  // ==================== 生命周期：update ====================

  /**
   * update - 游戏主循环
   * 
   * 每帧调用一次（默认每秒60次）
   * 在这里处理：
   * - 玩家输入响应
   * - 游戏逻辑更新
   * - 状态检查
   * 
   * @param {number} time - 游戏运行总时间（毫秒）
   * @param {number} delta - 距离上一帧的时间（毫秒）
   */
  update(time, delta) {
    // 增加帧计数器
    this.frameCount++

    // 每 300 帧记录一次 update 日志（约5秒）
    if (this.frameCount % 300 === 0) {
      this.emitToVue('🔄 Scene.update',
        `帧: ${this.frameCount}, 时间: ${Math.round(time)}ms, delta: ${delta.toFixed(2)}ms`)
    }

    // ==================== 玩家移动控制 ====================

    if (!this.player || !this.player.body) return

    const speed = 200 // 移动速度

    // 检查左移（方向键左 或 A键）
    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.player.setVelocityX(-speed)
    }
    // 检查右移（方向键右 或 D键）
    else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.player.setVelocityX(speed)
    }
    // 无水平输入时停止
    else {
      this.player.setVelocityX(0)
    }

    // 跳跃已在 keydown-SPACE 事件中处理
    // 这里也可以用轮询方式实现：
    // if ((this.cursors.up.isDown || this.wasd.up.isDown) && this.player.body.touching.down) {
    //   this.player.setVelocityY(-350)
    // }
  }

  // ==================== 工具方法 ====================

  /**
   * 发送事件到 Vue 的辅助方法
   * 
   * @param {string} type - 事件类型
   * @param {any} data - 事件数据
   */
  emitToVue(type, data) {
    EventBus.emit('game-event', { type, data })
  }

  // ==================== 从 Vue 接收控制 ====================

  /**
   * 重置场景
   * 可以从 Vue 调用
   */
  resetScene() {
    this.scene.restart()
    this.emitToVue('🔄 重置场景', '场景已重置')
  }

  /**
   * 暂停/恢复游戏
   */
  togglePause() {
    if (this.scene.isPaused()) {
      this.scene.resume()
    } else {
      this.scene.pause()
    }
  }

  /**
   * 清空所有球
   */
  clearBalls() {
    const count = this.interactiveGroup.getLength()
    this.interactiveGroup.clear(true, true)
    this.emitToVue('🧹 清空球', `已清除 ${count} 个球`)
  }

  /**
   * 添加随机球
   */
  addRandomBall() {
    const x = Phaser.Math.Between(100, 700)
    const y = Phaser.Math.Between(50, 200)
    this.createBallAtPosition(x, y)
  }
}
