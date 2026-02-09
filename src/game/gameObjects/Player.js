/**
 * Player.js - 玩家实体类
 * 
 * 封装玩家的移动、跳跃、状态管理
 */

import BaseEntity from './BaseEntity'

export default class Player extends BaseEntity {
  /**
   * @param {Phaser.Scene} scene - 所属场景
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   * @param {string} texture - 纹理 key
   * @param {object} config - 配置项
   */
  constructor(scene, x, y, texture = 'player', config = {}) {
    super(scene, x, y, texture)

    this.speed = config.speed ?? 200
    this.jumpForce = config.jumpForce ?? -350
    this.maxJumps = config.maxJumps ?? 1

    this.isJumping = false
    this.jumpCount = 0

    this.setupPhysics()
  }

  setupPhysics() {
    this.setBounce(0.1)
    this.setCollideWorldBounds(true)
  }

  /**
   * 水平移动
   * @param {number} direction - 方向：-1 左，0 停，1 右
   */
  move(direction) {
    this.setVelocityX(direction * this.speed)
    if (direction !== 0) {
      this.setFlipX(direction < 0)
    }
  }

  /**
   * 跳跃
   * @returns {boolean} 是否成功跳跃
   */
  jump() {
    if (this.isOnGround()) {
      this.jumpCount = 0
    }

    if (this.jumpCount < this.maxJumps) {
      this.setVelocityY(this.jumpForce)
      this.isJumping = true
      this.jumpCount++
      return true
    }
    return false
  }

  isOnGround() {
    return this.body?.touching?.down ?? false
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta)

    if (this.isOnGround() && this.body.velocity.y >= 0) {
      this.isJumping = false
      this.jumpCount = 0
    }
  }

  hurt() {
    this.scene.tweens.add({
      targets: this,
      alpha: 0.5,
      duration: 100,
      yoyo: true,
      repeat: 3
    })
  }

  die() {
    this.deactivate()
  }

  respawn(x, y) {
    this.reset(x, y)
    this.jumpCount = 0
    this.isJumping = false
  }
}
