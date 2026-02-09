/**
 * PreloaderScene.js - 资源预加载场景
 * 
 * 集中加载所有游戏资源，显示加载进度
 * 所有资源在这里统一加载，其他场景不需要再加载
 */

import BaseScene from './BaseScene'
import { SCENES } from '../SceneManager'

export default class PreloaderScene extends BaseScene {
  constructor() {
    super(SCENES.PRELOADER)

    /** @type {Phaser.GameObjects.Image} 进度条背景 */
    this.progressBg = null

    /** @type {Phaser.GameObjects.Image} 进度条填充 */
    this.progressBar = null

    /** @type {Phaser.GameObjects.Text} 加载文本 */
    this.loadingText = null

    /** @type {Phaser.GameObjects.Text} 百分比文本 */
    this.percentText = null
  }

  onCreate() {
    // 创建 UI
    this.createLoadingUI()

    // 设置加载事件
    this.setupLoadCallbacks()

    // 开始加载资源
    this.loadAllAssets()

    // 启动加载
    this.load.start()
  }

  /**
   * 创建加载 UI
   */
  createLoadingUI() {
    const { width, height } = this.cameras.main

    // 背景
    this.add.rectangle(width / 2, height / 2, width, height, 0x2d2d44)

    // 标题
    this.add.text(width / 2, height / 2 - 80, '游戏加载中呃呃呃查询', {
      fontSize: '32px',
      fill: '#ffffff',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    // 进度条背景
    this.progressBg = this.add.image(width / 2, height / 2, 'progress-bg')

    // 进度条填充（使用渐变）
    this.progressBar = this.add.image(
      width / 2 - 150 + 1,  // 左对齐，留出边距
      height / 2,
      'progress-fill'
    ).setOrigin(0, 0.5)

    // 初始宽度为 0
    this.progressBar.displayWidth = 0

    // 百分比文本
    this.percentText = this.add.text(width / 2, height / 2, '0%', {
      fontSize: '20px',
      fill: '#ffffff',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    // 加载提示文本
    this.loadingText = this.add.text(width / 2, height / 2 + 60, '正在加载...', {
      fontSize: '16px',
      fill: '#aaaaaa',
      fontFamily: 'Arial'
    }).setOrigin(0.5)
  }

  /**
   * 设置加载回调
   */
  setupLoadCallbacks() {
    // 加载进度
    this.load.on('progress', (value) => {
      this.progressBar.displayWidth = 298 * value
      this.percentText.setText(Math.round(value * 100) + '%')
    })

    // 单个文件加载完成
    this.load.on('fileprogress', (file) => {
      this.loadingText.setText(`加载: ${file.key}`)
    })

    // 全部加载完成
    this.load.on('complete', () => {
      this.loadingText.setText('加载完成!')

      // 短暂延迟后跳转，让玩家看到 100%
      this.delay(500, () => {
        this.goTo(SCENES.TEXTURE_SHOWCASE)  // 跳转到示例场景
      })
    })
  }

  /**
   * 加载所有游戏资源
   * 
   * 在这里集中加载所有资源：
   * - 图片
   * - 精灵表
   * - 音频
   * - 瓦片地图
   * - 字体
   * 等等
   */
  loadAllAssets() {
    // ==================== 程序化纹理 ====================
    // 创建游戏中使用的程序化纹理
    this.createGameTextures()

    // ==================== 图片资源 ====================
    // 示例：
    // this.load.image('background', 'assets/images/background.png')
    // this.load.image('logo', 'assets/images/logo.png')

    // ==================== 精灵表 ====================
    // 示例：
    // this.load.spritesheet('player-walk', 'assets/sprites/player-walk.png', {
    //   frameWidth: 32,
    //   frameHeight: 48
    // })

    // ==================== 图集 ====================
    // 示例：
    // this.load.atlas('game-atlas', 'assets/atlas/game.png', 'assets/atlas/game.json')

    // ==================== 音频 ====================
    // 示例：
    // this.load.audio('bgm', 'assets/audio/bgm.mp3')
    // this.load.audio('jump', 'assets/audio/jump.wav')

    // ==================== 瓦片地图 ====================
    // 示例：
    // this.load.tilemapTiledJSON('level1', 'assets/tilemaps/level1.json')
    // this.load.image('tileset', 'assets/tilemaps/tileset.png')

    // ==================== 模拟加载（演示用） ====================
    // 由于没有实际资源，添加一些假延迟来演示进度条
    this.simulateLoading()
  }

  /**
   * 创建游戏中使用的程序化纹理
   */
  createGameTextures() {
    // 玩家纹理
    this.createRectTexture('player', 0x4488ff, 40, 60)

    // 平台纹理
    this.createRectTexture('platform', 0x44aa44, 200, 20)

    // 球纹理
    this.createCircleTexture('ball', 0xff4444, 15)

    // 子弹纹理（用于对象池演示）
    this.createCircleTexture('bullet', 0xffff00, 8)

    // 创建更多样式的纹理
    this.createFancyTextures()
  }

  /**
   * 创建更多花样的纹理
   */
  createFancyTextures() {
    // 带边框的按钮
    if (!this.textures.exists('button')) {
      const graphics = this.make.graphics({ add: false })

      // 背景
      graphics.fillStyle(0x4488ff, 1)
      graphics.fillRoundedRect(0, 0, 150, 50, 10)

      // 边框
      graphics.lineStyle(3, 0xffffff, 1)
      graphics.strokeRoundedRect(0, 0, 150, 50, 10)

      graphics.generateTexture('button', 150, 50)
      graphics.destroy()
    }

    // 星形纹理
    if (!this.textures.exists('star')) {
      const graphics = this.make.graphics({ add: false })
      graphics.fillStyle(0xffdd00, 1)

      // 绘制五角星
      const cx = 20, cy = 20, r = 18
      const points = []
      for (let i = 0; i < 5; i++) {
        const angle = (i * 72 - 90) * Math.PI / 180
        points.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) })
        const innerAngle = ((i * 72) + 36 - 90) * Math.PI / 180
        points.push({ x: cx + r * 0.4 * Math.cos(innerAngle), y: cy + r * 0.4 * Math.sin(innerAngle) })
      }

      graphics.beginPath()
      graphics.moveTo(points[0].x, points[0].y)
      for (let i = 1; i < points.length; i++) {
        graphics.lineTo(points[i].x, points[i].y)
      }
      graphics.closePath()
      graphics.fill()

      graphics.generateTexture('star', 40, 40)
      graphics.destroy()
    }
  }

  /**
   * 模拟加载（仅用于演示）
   * 实际项目中删除这个方法
   */
  simulateLoading() {
    // 添加一些假的加载项来演示进度条
    for (let i = 0; i < 20; i++) {
      // 使用 Phaser 的图片 loader 但加载一个 data URI
      // 这样可以触发加载事件但不需要真实文件
      const canvas = document.createElement('canvas')
      canvas.width = 10
      canvas.height = 1
      const dataUrl = canvas.toDataURL()

      this.load.image(`_fake_${i}`, dataUrl)
    }
  }
}
