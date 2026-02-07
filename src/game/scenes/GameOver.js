/**
 * GameOver.js - 游戏场景
 * 
 * 继承自 BaseScene，只需关注游戏逻辑
 */

import BaseScene from './BaseScene'

export default class GameOver extends BaseScene {
  constructor() {
    super('GameOver')
    
    // ==================== 场景属性 ====================
    // 在这里定义场景级别的属性
    
  }

  // ==================== 生命周期 ====================

  /**
   * 初始化（每次进入场景时调用）
   * @param {Object} data - 从其他场景传来的数据
   */
  onInit(data) {
    // 重置场景状态
    
  }

  /**
   * 预加载资源
   */
  onPreload() {
    // 加载图片、音频等资源
    // this.load.image('key', 'path/to/image.png')
    // this.load.spritesheet('key', 'path/to/sheet.png', { frameWidth: 32, frameHeight: 32 })
    // this.load.audio('key', ['path/to/sound.ogg', 'path/to/sound.mp3'])
    
    // 或使用内置方法创建简单图形
    // this.createRectTexture('player', 0x4488ff, 40, 50)
    // this.createCircleTexture('ball', 0xff4444, 20)
  }

  /**
   * 创建游戏对象
   */
  onCreate() {
    // 创建游戏对象
    this.createWorld()
    this.createPlayer()
    this.setupInput()
    this.setupCollisions()
    
    // 通知 Vue
    this.emitVue('game:start', { scene: this.sceneKey })
  }

  /**
   * 每帧更新
   * @param {number} time - 游戏总运行时间（毫秒）
   * @param {number} delta - 距上一帧的时间（毫秒）
   */
  onUpdate(time, delta) {
    // 游戏主循环逻辑
    
  }

  /**
   * 场景关闭时清理
   */
  onShutdown() {
    // 清理资源、移除监听器等
    
  }

  // ==================== 场景方法 ====================

  createWorld() {
    // 创建世界/地图/平台等
    
  }

  createPlayer() {
    // 创建玩家
    
  }

  setupInput() {
    // 设置输入控制
    // this.cursors = this.input.keyboard.createCursorKeys()
    
  }

  setupCollisions() {
    // 设置碰撞检测
    // this.physics.add.collider(this.player, this.platforms)
    
  }

  // ==================== 暴露给 Vue 的方法 ====================

  /**
   * 重置场景（可从 Vue 调用）
   */
  resetScene() {
    this.restart()
  }
}
