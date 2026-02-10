/**
 * Bullet.js - 子弹实体类
 *
 * 封装子弹的发射、飞行、生命周期自动回收
 * 配合 Phaser 物理组作为对象池使用
 */

import Phaser from 'phaser'
import BaseEntity from './BaseEntity'
import { DPR } from '../config'

export default class Bullet extends BaseEntity {
  /**
   * @param {Phaser.Scene} scene - 所属场景
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   * @param {string} texture - 纹理 key
   * @param {object} config - 配置项
   */
  constructor(scene, x, y, texture = 'bullet', config) {
    super(scene, x, y, texture)

    // 注意：Phaser 物理组创建实例时传 (scene, x, y, key, frame)
    // 第5个参数 frame 可能是 null，所以不能用默认值 {} 兜底
    const cfg = (config && typeof config === 'object') ? config : {}

    /** @type {number} 飞行速度（像素/秒，DPR 感知） */
    this.speed = cfg.speed ?? 500 * DPR

    /** @type {number} 生命周期（毫秒），超时自动回收 */
    this.lifeTime = cfg.lifeTime ?? 3000

    /** @type {number} 创建/发射时间戳 */
    this.firedAt = 0

    // 子弹初始为非激活状态（等待对象池 get 时激活）
    this.deactivate()
  }

  /**
   * 向目标世界坐标发射
   * @param {number} fromX - 发射起点 X
   * @param {number} fromY - 发射起点 Y
   * @param {number} toX - 目标世界 X
   * @param {number} toY - 目标世界 Y
   * @returns {Bullet} this
   */
  fire(fromX, fromY, toX, toY) {
    // 激活并重置位置
    this.activate(fromX, fromY)

    // 计算方向角度
    const angle = Phaser.Math.Angle.Between(fromX, fromY, toX, toY)

    // 子弹朝发射方向旋转
    this.setRotation(angle)

    // 根据角度设置速度分量
    this.scene.physics.velocityFromRotation(angle, this.speed, this.body.velocity)

    // 不受世界边界约束（飞出去就回收）
    this.setCollideWorldBounds(false)

    // 记录发射时间
    this.firedAt = this.scene.time.now

    return this
  }

  /**
   * 每帧更新：检查生命周期，超时自动回收
   */
  preUpdate(time, delta) {
    super.preUpdate(time, delta)

    // 超过生命周期 → 回收到对象池
    if (this.firedAt > 0 && time - this.firedAt > this.lifeTime) {
      this.deactivate()
    }
  }

  /**
   * 命中目标时调用（由碰撞回调触发）
   */
  onHit() {
    this.deactivate()
  }

  /**
   * 重置状态（对象池复用时调用）
   */
  reset(x, y) {
    super.reset(x, y)
    this.firedAt = 0
    return this
  }
}
