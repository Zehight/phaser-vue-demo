/**
 * Player.js - 玩家实体类（俯视角）
 * 
 * 封装玩家的四方向移动、朝向、状态管理、纹理生成
 */

import Phaser from 'phaser'
import BaseEntity from './BaseEntity'
import { DPR } from '../config'

/** @type {string} 玩家默认纹理 key */
const TEXTURE_KEY = 'player-char'

/** @type {number} 纹理尺寸（设计值） */
const TEXTURE_SIZE = 120

export default class Player extends BaseEntity {
  /**
   * @param {Phaser.Scene} scene - 所属场景
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   * @param {string} texture - 纹理 key
   * @param {object} config - 配置项
   */
  constructor(scene, x, y, texture = TEXTURE_KEY, config = {}) {
    super(scene, x, y, texture)

    this.speed = config.speed ?? 200 * DPR

    this.setupPhysics()
  }

  setupPhysics() {
    this.setCollideWorldBounds(true)
  }

  /**
   * 四方向移动（俯视角）
   * @param {number} h - 水平方向：-1 左，0 停，1 右
   * @param {number} v - 垂直方向：-1 上，0 停，1 下
   */
  move(h, v) {
    this.setVelocityX(h * this.speed)
    this.setVelocityY(v * this.speed)

    // 斜方向归一化：防止斜着走比直着走快 √2 倍
    if (h !== 0 && v !== 0) {
      this.body.velocity.normalize().scale(this.speed)
    }
  }

  /**
   * 根据移动方向设置朝向
   * @param {number} h - 水平方向：-1 左，0 停，1 右
   * @param {number} v - 垂直方向：-1 上，0 停，1 下
   */
  faceDirection(h, v) {
    // 只在有移动输入时才更新朝向，静止时保持最后的朝向
    if (h === 0 && v === 0) return

    const angle = Math.atan2(v, h)
    this.setRotation(angle)
  }

  /**
   * 面朝指定世界坐标（跟随鼠标）
   * @param {number} worldX - 目标世界 X 坐标
   * @param {number} worldY - 目标世界 Y 坐标
   */
  faceToward(worldX, worldY) {
    const angle = Phaser.Math.Angle.Between(this.x, this.y, worldX, worldY)
    this.setRotation(angle)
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
  }

  // ==================== 纹理生成（静态方法） ====================

  /**
   * 创建玩家俯视角像素纹理
   * 默认朝右（rotation = 0），旋转锚点在纹理中心
   * 在场景 preload 阶段调用：Player.createTexture(this)
   *
   * @param {Phaser.Scene} scene - 任意场景实例（用于访问 textures/graphics）
   */
  static createTexture(scene) {
    const key = TEXTURE_KEY
    const size = Math.round(TEXTURE_SIZE * DPR)

    if (scene.textures.exists(key)) return

    const g = scene.make.graphics({ add: false })
    const ps = Math.round(size / 30) // 每个像素艺术格子的实际尺寸

    // ── 调色板（俯视角士兵） ──
    const C = {
      armor: 0x0984e3,   // 蓝色护甲主色
      armorDk: 0x0767b3,   // 护甲暗面
      armorLt: 0x74b9ff,   // 护甲亮面
      helmet: 0x2d6a4f,   // 头盔主色（军绿）
      helmetLt: 0x52b788,   // 头盔高光
      helmetDk: 0x1b4332,   // 头盔暗边
      visor: 0x2d3436,   // 护目镜
      visorGlow: 0x74b9ff,   // 护目镜反光
      skin: 0xffdbac,   // 皮肤
      skinDk: 0xe8c090,   // 皮肤暗面
      gun: 0x636e72,   // 枪身
      gunDk: 0x2d3436,   // 枪暗面
      muzzle: 0x888888,   // 枪口
      backpack: 0x6b5b3a,   // 背包
      backpackDk: 0x4a3728,   // 背包暗面
    }

    /** 在像素网格 (x, y) 处绘制一个色块 */
    const px = (x, y, c) => {
      g.fillStyle(c, 1)
      g.fillRect(x * ps, y * ps, ps, ps)
    }

    // 角色中心 = 纹理中心（旋转锚点）
    // 默认朝右（→），即 rotation = 0
    const cx = 15, cy = 15

    // ========== 1. 身体（蓝色护甲，俯视椭圆） ==========
    // [dy, dxLeft, dxRight] — 每行相对于 (cx, cy) 的水平范围
    const bodyRows = [
      [-4, -2, 2], [-3, -3, 3], [-2, -4, 4], [-1, -4, 4],
      [0, -4, 4], [1, -4, 4], [2, -4, 4], [3, -3, 3], [4, -2, 2],
    ]
    for (const [dy, l, r] of bodyRows) {
      for (let dx = l; dx <= r; dx++) {
        let c = C.armor
        if (dx <= l + 1) c = C.armorDk                             // 背面（左侧）阴影
        else if (dx >= r - 1 && Math.abs(dy) <= 2) c = C.armorLt  // 正面（右侧）高光
        px(cx + dx, cy + dy, c)
      }
    }

    // ========== 2. 背包（身体背面，向左突出） ==========
    for (let dy = -2; dy <= 2; dy++) {
      px(cx - 5, cy + dy, C.backpack)
      px(cx - 6, cy + dy, C.backpackDk)
    }
    px(cx - 5, cy - 3, C.backpackDk)
    px(cx - 5, cy + 3, C.backpackDk)

    // ========== 3. 头盔（军绿圆形，叠在身体前方/右侧） ==========
    const hx = cx + 3 // 头盔中心 x
    const helmRows = [
      [-3, -1, 1], [-2, -2, 2], [-1, -3, 3],
      [0, -3, 3], [1, -3, 3], [2, -2, 2], [3, -1, 1],
    ]
    for (const [dy, l, r] of helmRows) {
      for (let dx = l; dx <= r; dx++) {
        let c = C.helmet
        if (dy <= -2) c = C.helmetLt  // 顶部受光
        if (dx >= r) c = C.helmetDk   // 前沿暗边
        px(hx + dx, cy + dy, c)
      }
    }

    // 护目镜（头盔前沿竖条）
    for (let dy = -2; dy <= 2; dy++) px(hx + 3, cy + dy, C.visor)
    px(hx + 3, cy, C.visorGlow) // 中心反光

    // 头盔顶部高光
    px(hx - 1, cy - 2, C.helmetLt)
    px(hx, cy - 2, C.helmetLt)

    // ========== 4. 枪械（从头盔前方向右延伸） ==========
    for (let x = hx + 4; x <= hx + 8; x++) {
      px(x, cy - 1, C.gun)
      px(x, cy, C.gunDk)
    }
    // 枪口
    px(hx + 8, cy - 1, C.muzzle)
    px(hx + 8, cy, C.muzzle)

    // ========== 5. 双手（紧挨枪管上下方） ==========
    px(hx + 4, cy - 2, C.skin)
    px(hx + 5, cy - 2, C.skinDk)
    px(hx + 4, cy + 1, C.skin)
    px(hx + 5, cy + 1, C.skinDk)

    g.generateTexture(key, size, size)
    g.destroy()
  }
}
