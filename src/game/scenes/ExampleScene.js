/**
 * ExampleScene.js - 示例场景
 * 
 * 展示新架构的简洁用法
 * 对比 MainScene.js 的 967 行，这个只需要 ~100 行就能实现相似功能
 */

import BaseScene from './BaseScene'

export default class ExampleScene extends BaseScene {
  constructor() {
    super('ExampleScene')

    // 场景属性
    this.player = null
    this.platforms = null
    this.balls = null
  }

  // ==================== 生命周期（只需实现 onXxx） ====================

  onInit(data) {
    // 接收数据、重置状态
    if (data.score) {
      this.emitVue('game:loaded', { score: data.score })
    }
  }

  onPreload() {
    // 创建简单图形纹理（无需加载图片）
    this.createRectTexture('player', 0x4488ff, 40, 50)
    this.createRectTexture('platform', 0x44aa44, 200, 20)
    this.createCircleTexture('ball', 0xff4444, 20)
  }

  onCreate() {
    // 创建游戏对象
    this.createWorld()
    this.createPlayer()
    this.createBalls()
    this.setupInput()
    this.setupCollisions()

    // 添加说明文字（显示当前键位）
    const moveKeys = this.inputManager.getKeyNamesString(this.Actions.MOVE_LEFT) + ' / ' +
      this.inputManager.getKeyNamesString(this.Actions.MOVE_RIGHT)
    const jumpKeys = this.inputManager.getKeyNamesString(this.Actions.JUMP)

    this.add.text(10, 10, `移动: ${moveKeys}\n跳跃: ${jumpKeys}\n点击空白处创建球`, {
      fontSize: '14px',
      fill: '#fff',
      backgroundColor: '#000',
      padding: { x: 10, y: 5 }
    })
  }

  onUpdate(time, delta) {
    if (!this.player?.body) return

    const speed = 200
    const input = this.inputManager

    // 移动控制（使用动作映射，支持 WASD 和方向键）
    const horizontal = input.getHorizontal()
    this.player.setVelocityX(horizontal * speed)

    // 跳跃（单次触发）
    if (input.isJustDown(this.Actions.JUMP) && this.player.body.touching.down) {
      this.player.setVelocityY(-350)
      this.emitVue('player:jump', {})
    }
  }

  // ==================== 场景方法 ====================

  createWorld() {
    this.platforms = this.physics.add.staticGroup()

    // 地面
    this.platforms.create(400, 580, 'platform').setScale(4, 1).refreshBody()

    // 平台
    this.platforms.create(600, 450, 'platform')
    this.platforms.create(200, 350, 'platform')
  }

  createPlayer() {
    this.player = this.physics.add.sprite(100, 300, 'player')
    this.player.setBounce(0.2)
    this.player.setCollideWorldBounds(true)
  }

  createBalls() {
    this.balls = this.physics.add.group()

    // 点击创建球
    this.input.on('pointerdown', (pointer) => {
      const ball = this.balls.create(pointer.x, pointer.y, 'ball')
      ball.setBounce(0.8)
      ball.setCollideWorldBounds(true)
      ball.setVelocity(
        Phaser.Math.Between(-100, 100),
        Phaser.Math.Between(-200, -50)
      )
      this.emitVue('ball:created', { x: pointer.x, y: pointer.y })
    })
  }

  setupInput() {
    // 输入已由 InputManager 统一管理
    // 不再需要手动创建 cursors 和监听按键事件
    // 所有输入检测都在 onUpdate 中通过 inputManager 进行
  }

  setupCollisions() {
    this.physics.add.collider(this.player, this.platforms)
    this.physics.add.collider(this.balls, this.platforms)
    this.physics.add.collider(this.balls, this.balls)

    // 玩家与球重叠
    this.physics.add.overlap(this.player, this.balls, (player, ball) => {
      this.emitVue('player:touchBall', {})
    })
  }

  // ==================== Vue 可调用的方法 ====================

  resetScene() {
    this.restart()
  }

  clearBalls() {
    const count = this.balls.getLength()
    this.balls.clear(true, true)
    this.emitVue('balls:cleared', { count })
  }

  addRandomBall() {
    const x = Phaser.Math.Between(100, 700)
    const y = Phaser.Math.Between(50, 200)

    const ball = this.balls.create(x, y, 'ball')
    ball.setBounce(0.8)
    ball.setCollideWorldBounds(true)
  }
}
