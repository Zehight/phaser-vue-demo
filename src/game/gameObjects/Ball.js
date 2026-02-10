/**
 * Ball.js - 球实体类
 * 
 * ===== 实体类设计模式 =====
 * 
 * 这是一个典型的可复用游戏对象示例，展示了：
 * 1. 继承 BaseEntity（物理精灵）
 * 2. 支持对象池复用
 * 3. 生命周期管理（自动消失）
 * 4. 物理属性配置
 * 5. 发射行为（向指定方向/目标发射）
 * 
 * 【何时需要创建自定义实体类？】
 * - 需要复用的游戏对象（子弹、敌人、道具等）
 * - 有特定行为逻辑的对象
 * - 需要配置化的对象（通过 config 传入参数）
 * - 需要在 preUpdate 中执行自定义逻辑的对象
 */

import BaseEntity from './BaseEntity'
import Phaser from 'phaser'
import { DPR } from '../config'

export default class Ball extends BaseEntity {
  /**
   * 创建球实体
   * 
   * @param {Phaser.Scene} scene - 所属场景
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   * @param {string} texture - 纹理 key（默认 'ball'）
   * @param {object} config - 配置项
   * @param {number} config.bounce - 弹性系数 (0-1)，1 = 完美弹性
   * @param {number} config.maxSpeed - 最大速度限制
   * @param {number} config.lifeTime - 生命周期（毫秒），0 = 永久存在
   * 
   * 【配置化设计】
   * 通过 config 对象传入参数的好处：
   * 1. 参数有默认值，调用时可以只传需要的
   * 2. 对象池可以指定 defaultConfig
   * 3. 方便后续扩展新参数
   */
  constructor(scene, x, y, texture = 'ball', config = {}) {
    super(scene, x, y, texture)

    // ==================== 球的属性 ====================
    // 
    // 使用 ?? 运算符设置默认值（只有 undefined/null 时才用默认值）
    // 与 || 的区别：config.bounce = 0 时，?? 会保留 0，而 || 会用默认值

    /** @type {number} 弹性系数 */
    this.bounceValue = config.bounce ?? 0.8

    /** @type {number} 最大速度（像素/秒，DPR 感知） */
    this.maxSpeed = config.maxSpeed ?? 500 * DPR

    /** @type {number} 生命周期（毫秒），0 = 永久 */
    this.lifeTime = config.lifeTime ?? 0

    /** @type {number} 创建时间戳 */
    this.createdAt = 0

    // 设置物理属性
    this.setupPhysics()
  }

  /**
   * 设置物理属性
   * 
   * 【物理体属性详解】
   * 
   * // 弹性（反弹）
   * body.setBounce(x, y)          // 碰撞时的反弹系数
   *                               // 0 = 不反弹，1 = 完美弹性
   *                               // > 1 会越弹越高（不推荐）
   * 
   * // 世界边界碰撞
   * sprite.setCollideWorldBounds(true)  // 与世界边界碰撞
   * body.onWorldBounds = true           // 启用边界事件
   * body.world.on('worldbounds', cb)    // 监听碰到边界
   * 
   * // 速度限制
   * body.setMaxVelocity(x, y)     // 最大速度（防止物体过快）
   * body.setMaxSpeed(speed)       // 整体最大速度（包括斜向）
   * 
   * // 阻力/摩擦
   * body.setDrag(x, y)            // 空气阻力（每帧减速）
   * body.setFriction(x, y)        // 表面摩擦力（接触时减速）
   * body.setDamping(true)         // 启用阻尼（更平滑的减速）
   * 
   * // 质量
   * body.setMass(value)           // 质量（影响碰撞时的推动）
   * 
   * // 不可移动
   * sprite.setImmovable(true)     // 碰撞时不会被推动（如墙壁）
   */
  setupPhysics() {
    // 检查物理体是否存在（对象池激活时需要重新设置）
    if (this.body) {
      // 设置弹性
      this.body.setBounce(this.bounceValue, this.bounceValue)

      // 限制在世界边界内
      this.setCollideWorldBounds(true)

      // 设置最大速度（防止速度无限增长）
      this.body.setMaxVelocity(this.maxSpeed, this.maxSpeed)
    }
  }

  /**
   * 随机发射
   * 
   * 【速度设置 API】
   * 
   * // 直接设置速度
   * sprite.setVelocity(vx, vy)    // 同时设置 X 和 Y 速度
   * sprite.setVelocityX(vx)       // 只设置 X 速度
   * sprite.setVelocityY(vy)       // 只设置 Y 速度
   * 
   * // 加速度（速度会持续变化）
   * sprite.setAcceleration(ax, ay)
   * sprite.setAccelerationX(ax)
   * sprite.setAccelerationY(ay)
   * 
   * // 重力（特定物体的重力）
   * sprite.setGravity(0, 300)     // 覆盖全局重力
   * sprite.setGravityY(300)
   * 
   * @param {number|null} velocityX - X 速度，null 则随机
   * @param {number|null} velocityY - Y 速度，null 则随机
   * @returns {Ball} this（支持链式调用）
   */
  launch(velocityX = null, velocityY = null) {
    // 使用 Phaser 随机数工具
    // Phaser.Math.Between(min, max) 返回 [min, max] 范围内的随机整数
    // 速度值需要 DPR 缩放以匹配游戏坐标系
    const vx = velocityX ?? Phaser.Math.Between(-200 * DPR, 200 * DPR)
    const vy = velocityY ?? Phaser.Math.Between(-300 * DPR, -100 * DPR)  // 负值 = 向上

    this.setVelocity(vx, vy)
    return this  // 返回 this 支持链式调用
  }

  /**
   * 向目标发射
   * 
   * 【角度计算 API】
   * 
   * // 计算两点之间的角度（弧度）
   * Phaser.Math.Angle.Between(x1, y1, x2, y2)
   * 
   * // 角度转换
   * Phaser.Math.DegToRad(degrees)    // 角度 -> 弧度
   * Phaser.Math.RadToDeg(radians)    // 弧度 -> 角度
   * 
   * // 从角度计算速度分量
   * vx = Math.cos(angle) * speed     // X 分量
   * vy = Math.sin(angle) * speed     // Y 分量
   * 
   * // 也可以使用 Phaser 的向量工具
   * const velocity = new Phaser.Math.Vector2()
   * this.physics.velocityFromAngle(angle, speed, velocity)
   * 
   * // 或者直接从旋转角度获取
   * this.physics.velocityFromRotation(sprite.rotation, speed, velocity)
   * 
   * @param {number} targetX - 目标 X 坐标
   * @param {number} targetY - 目标 Y 坐标
   * @param {number} speed - 发射速度
   * @returns {Ball} this
   */
  launchToward(targetX, targetY, speed = 300 * DPR) {
    // 计算从当前位置到目标的角度
    const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY)

    // 根据角度和速度计算 X、Y 速度分量
    // cos(angle) 给出 X 方向的单位向量
    // sin(angle) 给出 Y 方向的单位向量
    this.setVelocity(
      Math.cos(angle) * speed,
      Math.sin(angle) * speed
    )

    return this
  }

  /**
   * 每帧更新
   * 
   * 【preUpdate 的典型用途】
   * - 检查对象状态（是否需要销毁/回收）
   * - 更新对象行为（AI、自动移动等）
   * - 检测边界条件
   * - 更新生命周期
   * 
   * 注意：物理碰撞由 Phaser 自动处理，不需要在 preUpdate 中检测
   * 
   * @param {number} time - 游戏启动至今的总时间（毫秒）
   * @param {number} delta - 帧间隔（毫秒）
   */
  preUpdate(time, delta) {
    // 【重要】必须调用父类的 preUpdate，否则动画不工作
    super.preUpdate(time, delta)

    // 检查生命周期
    // lifeTime > 0 表示有限生命，0 表示永久存在
    if (this.lifeTime > 0 && time - this.createdAt > this.lifeTime) {
      // 超时则停用（放回对象池）
      this.deactivate()
    }
  }

  /**
   * 重置状态（从对象池复用时调用）
   * 
   * 【对象池复用的重置模式】
   * 当从对象池获取对象时，必须重置所有状态：
   * 1. 位置（通过 activate 或 enableBody）
   * 2. 速度、加速度
   * 3. 外观（透明度、染色、缩放）
   * 4. 自定义状态（生命值、分数等）
   * 5. 计时器/时间戳
   * 6. 物理属性（可能被临时修改过）
   * 
   * @param {number} x - 新的 X 坐标
   * @param {number} y - 新的 Y 坐标
   * @returns {Ball} this
   */
  reset(x, y) {
    // 调用父类重置（处理位置、速度、外观）
    super.reset(x, y)

    // 记录创建时间（用于生命周期检查）
    // this.scene.time.now 返回游戏运行时间，与 preUpdate 的 time 参数一致
    this.createdAt = this.scene.time.now

    // 重新设置物理属性（因为可能被其他逻辑修改过）
    this.setupPhysics()

    return this
  }
}

// ==================== 扩展示例 ====================
// 
// 如果你需要更复杂的实体，可以参考以下模式：
// 
// 【带动画的实体】
// class AnimatedEntity extends BaseEntity {
//   constructor(scene, x, y, texture) {
//     super(scene, x, y, texture)
//     this.play('idle')  // 播放默认动画
//   }
//   
//   // 动画必须在 Preloader 中创建
//   // this.anims.create({ key: 'idle', frames: ..., frameRate: 10, repeat: -1 })
//   
//   // 状态切换时更换动画
//   startWalking() {
//     this.play('walk')
//   }
// }
// 
// 【带状态机的实体】
// class StatefulEntity extends BaseEntity {
//   constructor(scene, x, y, texture) {
//     super(scene, x, y, texture)
//     this.state = 'idle'
//   }
//   
//   setState(newState) {
//     if (this.state === newState) return
//     
//     // 退出旧状态
//     this[`exit_${this.state}`]?.()
//     
//     this.state = newState
//     
//     // 进入新状态
//     this[`enter_${this.state}`]?.()
//   }
//   
//   enter_attack() {
//     this.play('attack')
//     this.once('animationcomplete', () => this.setState('idle'))
//   }
// }
// 
// 【带血量的实体】
// class DamageableEntity extends BaseEntity {
//   constructor(scene, x, y, texture, config = {}) {
//     super(scene, x, y, texture)
//     this.maxHealth = config.health ?? 100
//     this.health = this.maxHealth
//   }
//   
//   takeDamage(amount) {
//     this.health -= amount
//     this.setTint(0xff0000)  // 受伤闪红
//     this.scene.time.delayedCall(100, () => this.clearTint())
//     
//     if (this.health <= 0) {
//       this.die()
//     }
//   }
//   
//   die() {
//     // 播放死亡动画
//     this.play('death')
//     // 动画完成后回收
//     this.once('animationcomplete', () => this.deactivate())
//   }
//   
//   reset(x, y) {
//     super.reset(x, y)
//     this.health = this.maxHealth  // 重置血量
//     return this
//   }
// }
