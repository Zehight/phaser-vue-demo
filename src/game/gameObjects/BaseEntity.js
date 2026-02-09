/**
 * BaseEntity.js - 游戏实体基类
 * 
 * ===== Phaser 3 核心概念 =====
 * 
 * 1. 【Game Objects（游戏对象）】
 *    Phaser 中所有可显示的元素都是 Game Object，包括：
 *    - Sprite: 带动画的图片
 *    - Image: 静态图片（比 Sprite 轻量）
 *    - Text: 文本
 *    - Graphics: 几何图形绘制
 *    - Container: 容器，可包含多个子对象
 *    - TileSprite: 可平铺的精灵
 *    - Particles: 粒子效果
 * 
 * 2. 【Physics Bodies（物理体）】
 *    Phaser 提供两种物理引擎：
 *    - Arcade Physics: 轻量级，适合大多数 2D 游戏
 *    - Matter.js: 更真实的物理，支持复杂碰撞体
 * 
 * 3. 【继承体系】
 *    Phaser.GameObjects.Sprite           -> 基础精灵，无物理
 *    Phaser.Physics.Arcade.Sprite        -> Arcade 物理精灵（本类继承这个）
 *    Phaser.Physics.Arcade.Image         -> Arcade 物理图片
 * 
 * ===== 为什么继承 Phaser.Physics.Arcade.Sprite =====
 * 
 * - 内置物理体，支持速度、加速度、碰撞检测
 * - 支持精灵动画播放
 * - 可以添加到物理组（Physics Group）进行批量碰撞检测
 * 
 * ===== 对象池模式 =====
 * 
 * 游戏中频繁创建/销毁对象会导致内存碎片和 GC 卡顿。
 * 对象池通过复用对象来优化性能：
 * - get(): 从池中取出一个可用对象
 * - release(): 将对象放回池中（而非销毁）
 */

import Phaser from 'phaser'

export default class BaseEntity extends Phaser.Physics.Arcade.Sprite {
  /**
   * 创建游戏实体
   * 
   * @param {Phaser.Scene} scene - 所属场景，Phaser 中所有对象都必须属于某个场景
   * @param {number} x - 初始 X 坐标（世界坐标，像素单位）
   * @param {number} y - 初始 Y 坐标（世界坐标，像素单位）
   * @param {string} texture - 纹理 key（在 preload 中加载时指定的名称）
   * 
   * 【纹理相关 API】
   * - this.load.image('key', 'path.png')           // 加载单张图片
   * - this.load.spritesheet('key', 'path.png', {   // 加载精灵图
   *     frameWidth: 32, frameHeight: 48
   *   })
   * - this.load.atlas('key', 'path.png', 'path.json')  // 加载纹理图集
   */
  constructor(scene, x, y, texture) {
    // 调用父类构造函数，传入场景、坐标和纹理
    super(scene, x, y, texture)

    // ==================== 自注册到场景 ====================
    // 
    // 【重要】Phaser 中创建游戏对象必须完成两步注册：
    // 
    // 1. scene.add.existing(this) - 添加到显示列表（Display List）
    //    没有这一步，对象不会被渲染
    // 
    // 2. scene.physics.add.existing(this) - 添加到物理世界
    //    没有这一步，对象没有物理体，无法进行碰撞检测
    //    
    //    第二个参数 isStatic (可选):
    //    - false (默认): 动态物体，会受重力影响
    //    - true: 静态物体，不会移动（如平台、墙壁）
    //
    scene.add.existing(this)
    scene.physics.add.existing(this)

    // 将实体引用挂载到自身，方便碰撞回调中获取
    // 因为碰撞回调接收的是 Sprite，需要通过 sprite.entity 获取实体类实例
    this.entity = this
  }

  /**
   * preUpdate - 每帧更新前调用
   * 
   * 【生命周期钩子】
   * Phaser 每帧的调用顺序：
   * 1. scene.preUpdate() - 场景更新前
   * 2. GameObject.preUpdate() - 每个游戏对象更新前
   * 3. scene.update() - 场景主更新
   * 4. render - 渲染
   * 
   * 【重要】子类重写 preUpdate 时必须调用 super.preUpdate(time, delta)
   * 否则精灵动画不会播放！
   * 
   * @param {number} time - 游戏启动至今的总时间（毫秒）
   * @param {number} delta - 距离上一帧的时间差（毫秒）
   * 
   * 【使用 delta 进行帧率无关的移动】
   * // 错误示范（依赖帧率，60fps 下速度是 30fps 的两倍）
   * this.x += 5
   * 
   * // 正确示范（无论帧率如何，速度恒定）
   * this.x += this.speed * (delta / 1000)  // speed 单位是像素/秒
   */
  preUpdate(time, delta) {
    super.preUpdate(time, delta)  // 必须调用！否则动画不工作
  }

  // ==================== 对象池支持方法 ====================
  // 
  // 【对象池工作流程】
  // 1. 初始化时预创建 N 个对象，全部设为非激活状态
  // 2. 需要对象时调用 get() -> activate() -> reset()
  // 3. 对象使用完毕调用 release() -> recycle() / deactivate()
  // 4. 下次需要时复用已有对象，避免 new

  /**
   * 激活实体（从对象池取出时调用）
   * 
   * 【enableBody API 详解】
   * enableBody(reset, x, y, enableGameObject, showGameObject)
   * 
   * @param {boolean} reset - 是否重置位置
   * @param {number} x - 新的 X 坐标
   * @param {number} y - 新的 Y 坐标  
   * @param {boolean} enableGameObject - 是否启用游戏对象（设为 active）
   * @param {boolean} showGameObject - 是否显示游戏对象（设为 visible）
   */
  activate(x, y) {
    // 启用物理体，重置位置，激活并显示对象
    this.enableBody(true, x, y, true, true)
    return this
  }

  /**
   * 停用实体（放回对象池时调用）
   * 
   * 【disableBody API 详解】
   * disableBody(disableGameObject, hideGameObject)
   * 
   * @param {boolean} disableGameObject - 是否禁用游戏对象（设为非 active）
   * @param {boolean} hideGameObject - 是否隐藏游戏对象（设为非 visible）
   * 
   * 【active vs visible】
   * - active = false: 对象不会调用 update，不参与碰撞检测
   * - visible = false: 对象不会被渲染，但仍可能参与碰撞
   * 
   * 对于对象池，两者都设为 false 可以完全"禁用"对象
   */
  deactivate() {
    this.disableBody(true, true)
    return this
  }

  /**
   * 重置实体状态（从对象池复用时调用）
   * 
   * 复用对象时需要重置所有状态，否则会保留上次使用的状态
   */
  reset(x, y) {
    this.activate(x, y)

    // 重置速度（清除上次的运动状态）
    this.setVelocity(0, 0)

    // 清除染色
    // 【setTint API】可以给精灵染色
    // this.setTint(0xff0000)  // 染成红色
    // this.clearTint()        // 清除染色
    this.clearTint()

    // 重置透明度
    // 【setAlpha API】设置透明度 0-1
    this.setAlpha(1)

    return this
  }

  /**
   * 回收（放回对象池时调用）
   * 
   * 移到屏幕外是一种常见做法，防止意外显示
   */
  recycle() {
    this.deactivate()
    this.setVelocity(0, 0)
    this.setPosition(-100, -100)  // 移到屏幕外
  }

  // ==================== 常用 API 速查（可在子类中使用） ====================
  // 
  // 【位置与变换】
  // this.setPosition(x, y)           // 设置位置
  // this.setScale(scaleX, scaleY)    // 设置缩放
  // this.setRotation(radians)        // 设置旋转（弧度）
  // this.setAngle(degrees)           // 设置旋转（角度）
  // this.setOrigin(x, y)             // 设置原点 (0-1)，默认 0.5, 0.5（中心）
  // this.setFlipX(true/false)        // 水平翻转
  // this.setFlipY(true/false)        // 垂直翻转
  // this.setDepth(value)             // 设置渲染层级（越大越上层）
  // 
  // 【物理属性（需要物理体）】
  // this.setVelocity(vx, vy)         // 设置速度（像素/秒）
  // this.setVelocityX(vx)            // 只设置 X 速度
  // this.setVelocityY(vy)            // 只设置 Y 速度
  // this.setAcceleration(ax, ay)     // 设置加速度
  // this.setGravity(x, y)            // 设置该物体的重力（覆盖全局重力）
  // this.setGravityY(gy)             // 只设置 Y 重力
  // this.setBounce(x, y)             // 设置弹性 (0-1)
  // this.setDrag(x, y)               // 设置阻力
  // this.setFriction(x, y)           // 设置摩擦力
  // this.setMass(value)              // 设置质量
  // this.setImmovable(true)          // 设为不可移动（碰撞时不会被推动）
  // this.setCollideWorldBounds(true) // 限制在世界边界内
  // this.body.setMaxVelocity(x, y)   // 设置最大速度
  // 
  // 【碰撞体调整】
  // this.body.setSize(width, height) // 设置碰撞体大小
  // this.body.setOffset(x, y)        // 设置碰撞体偏移
  // this.setCircle(radius)           // 设置为圆形碰撞体
  // 
  // 【外观】
  // this.setTexture('key')           // 更换纹理
  // this.setFrame(frame)             // 设置帧（精灵图中的帧索引或名称）
  // this.setTint(0xff0000)           // 染色
  // this.setAlpha(0.5)               // 透明度
  // this.setVisible(true/false)      // 显示/隐藏
  // this.setBlendMode('ADD')         // 混合模式（发光效果等）
  // 
  // 【动画】
  // this.play('animKey')             // 播放动画
  // this.play('animKey', true)       // 强制从头播放
  // this.stop()                      // 停止动画
  // this.anims.pause()               // 暂停动画
  // this.anims.resume()              // 恢复动画
  // this.chain(['anim1', 'anim2'])   // 动画队列
  // 
  // 【销毁】
  // this.destroy()                   // 销毁对象（从内存中移除）
  //                                  // 注意：对象池模式下应该用 deactivate 而非 destroy
}
