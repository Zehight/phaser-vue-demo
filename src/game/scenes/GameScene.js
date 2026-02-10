/**
 * GameScene.js - 游戏场景
 * 
 * 继承自 BaseScene，只需关注游戏逻辑
 */

import Phaser from 'phaser'
import BaseScene from './BaseScene'
import { SCENES } from '../SceneManager'
import Player from '../gameObjects/Player'
import Bullet from '../gameObjects/Bullet'

export default class GameScene extends BaseScene {
  constructor() {
    super(SCENES.GAME_SCENE)

    // ==================== 场景属性 ==================d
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
    Player.createTexture(this)
  }

  /**
   * 创建游戏对象
   */
  onCreate() {
    // 创建游戏对象
    this.physics.world.gravity.y = 0
    this.createBullets()
    this.createWorld()
    this.createPlayer()
    this.setupInput()
    this.setupCollisions()


    // 通知 Vue
    this.emitVue('game:start', { scene: this.sceneKey })
  }

  // 创建子弹对象池
  createBullets() {
    this.bullets = this.physics.add.group({
      classType: Bullet,          // 用 Bullet 实体类，池内对象自带发射/回收逻辑
      defaultKey: 'bullet',
      maxSize: 30,
      runChildUpdate: true,       // Bullet.preUpdate 会自动检查生命周期并回收
    })
  }

  // 发射子弹
  fireBullet(pointer) {
    const bullet = this.bullets.get()
    if (!bullet) return

    // 发射时朝向鼠标
    this.player.faceToward(pointer.worldX, pointer.worldY)

    bullet.fire(
      this.player.x, this.player.y,
      pointer.worldX, pointer.worldY
    )
  }


  /**
   * 每帧更新
   * @param {number} time - 游戏总运行时间（毫秒）
   * @param {number} delta - 距上一帧的时间（毫秒）
   */
  onUpdate(time, delta) {
    if (!this.player || !this.player.active) return

    // 读取输入 → 委托给 Player 处理移动
    const h = this.inputManager.getHorizontal()
    const v = this.inputManager.getVertical()
    this.player.move(h, v)

    // 移动时根据方向设置朝向
    this.player.faceDirection(h, v)
  }

  /**
   * 场景关闭时清理
   */
  onShutdown() {
    // 清理资源、移除监听器等
    this.input.off('pointerdown')
  }

  // ==================== 场景方法 ====================

  createWorld() {
    // 创建世界/地图/平台等
    const worldWidth = this.gw * 4   // 4 倍屏宽
    const worldHeight = this.gh * 4  // 4 倍屏高
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight)

    // 主草地纹理 (256×256 设计像素，DPR 感知)
    const tileSize = this.s(256)
    this.createGrassTexture('grass-tile', tileSize)

    // 噪声叠加纹理（373px，与 256 互质 → 组合周期极长，打破重复感）
    const overlaySize = this.s(373)
    this.createNoiseOverlayTexture('grass-overlay', overlaySize)

    this.floor = this.add.tileSprite(
      worldWidth / 2, worldHeight / 2,  // 中心点
      worldWidth, worldHeight,           // 尺寸
      'grass-tile'
    )

    // 噪声叠加层 — 不同尺寸的半透明色斑，打破底层瓦片的规律重复
    this.floorOverlay = this.add.tileSprite(
      worldWidth / 2, worldHeight / 2,
      worldWidth, worldHeight,
      'grass-overlay'
    )

    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight)
    // 保存世界尺寸供其他方法使用
    this.worldWidth = worldWidth
    this.worldHeight = worldHeight

  }



  // ==================== 噪声工具方法 ====================

  /**
   * 可平铺的整数坐标哈希 → [0, 1]
   * @param {number} ix - 整数 x
   * @param {number} iy - 整数 y
   * @param {number} period - 平铺周期（网格单位）
   */
  _noiseHash(ix, iy, period) {
    ix = ((ix % period) + period) % period
    iy = ((iy % period) + period) % period
    let n = ix + iy * 57
    n = (n << 13) ^ n
    return ((n * (n * n * 15731 + 789221) + 1376312589) & 0x7fffffff) / 0x7fffffff
  }

  /**
   * 二维平滑噪声（双线性插值 + smoothstep，可无缝平铺）
   */
  _noiseSmooth(x, y, period) {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    const fx = x - ix
    const fy = y - iy
    const sx = fx * fx * (3 - 2 * fx)
    const sy = fy * fy * (3 - 2 * fy)
    const n00 = this._noiseHash(ix, iy, period)
    const n10 = this._noiseHash(ix + 1, iy, period)
    const n01 = this._noiseHash(ix, iy + 1, period)
    const n11 = this._noiseHash(ix + 1, iy + 1, period)
    return n00 * (1 - sx) * (1 - sy) + n10 * sx * (1 - sy) + n01 * (1 - sx) * sy + n11 * sx * sy
  }

  /**
   * 分形布朗运动（多层噪声叠加，可无缝平铺）
   * @param {number} x - 坐标 x（噪声空间）
   * @param {number} y - 坐标 y（噪声空间）
   * @param {number} octaves - 层数
   * @param {number} basePeriod - 基础周期（网格单位），每层 ×2
   * @returns {number} 归一化到 [0, 1]
   */
  _noiseFbm(x, y, octaves = 4, basePeriod = 8) {
    let value = 0, amplitude = 0.5, frequency = 1, maxVal = 0
    for (let i = 0; i < octaves; i++) {
      value += amplitude * this._noiseSmooth(x * frequency, y * frequency, basePeriod * frequency)
      maxVal += amplitude
      amplitude *= 0.5
      frequency *= 2
    }
    return value / maxVal
  }

  // ==================== 草地纹理生成 ====================

  /**
   * 创建俯视角草地纹理（噪声驱动 + Canvas 2D）
   * 多层叠加实现自然效果：
   *   L1 FBM 噪声底色 → L2 细腻像素噪声 →
   *   L3 三层草叶（暗→中→亮）→ L4 草丛簇 → L5 高光 → L6 小花
   *
   * @param {string} key  - 纹理 key
   * @param {number} size - 瓦片边长 (已乘 DPR)
   */
  createGrassTexture(key, size) {
    if (this.textures.exists(key)) return

    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')

    const P = 8  // 噪声基础周期（网格单位）

    // ===== L1: FBM 噪声驱动底色 — 连续的、有机的明暗 & 色调变化 =====
    const imgData = ctx.createImageData(size, size)
    const d = imgData.data

    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const nx = (px / size) * P
        const ny = (py / size) * P

        // 大尺度：土壤/光照色差
        const n1 = this._noiseFbm(nx, ny, 4, P)
        // 中尺度：色调偏移（黄绿 ↔ 蓝绿）
        const n2 = this._noiseFbm(nx + 50, ny + 50, 3, P)
        // 小尺度：粗糙质感
        const n3 = this._noiseFbm(nx * 3 + 100, ny * 3 + 100, 2, P * 3)

        const base = n1 * 0.55 + n3 * 0.45
        const hueShift = (n2 - 0.5) * 40   // ±20 色调漂移

        const r = 35 + base * 50 + hueShift * 0.4
        const g = 68 + base * 65
        const b = 18 + base * 35 - hueShift * 0.3

        const idx = (py * size + px) * 4
        d[idx] = Math.max(0, Math.min(255, r | 0))
        d[idx + 1] = Math.max(0, Math.min(255, g | 0))
        d[idx + 2] = Math.max(0, Math.min(255, b | 0))
        d[idx + 3] = 255
      }
    }
    ctx.putImageData(imgData, 0, 0)

    // ===== L2: 细腻像素噪声 — 微观颗粒感 =====
    const step = Math.max(1, Math.round(size / 64))
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const v = Math.random() * 30 - 15
        ctx.fillStyle = v > 0
          ? `rgba(100,180,60,${v / 80})`
          : `rgba(20,50,10,${-v / 80})`
        ctx.fillRect(x, y, step, step)
      }
    }

    // ===== L3: 三层草叶（暗 → 中 → 亮），从下往上叠加 =====
    this._drawGrassBlades(ctx, size, {
      count: size * 4,
      lenRange: [size * 0.03, size * 0.08],
      color: { r: [25, 50], g: [60, 100], b: [15, 40] },
      width: [0.5, 1.5],
      alpha: [0.4, 0.7],
    })
    this._drawGrassBlades(ctx, size, {
      count: size * 6,
      lenRange: [size * 0.04, size * 0.12],
      color: { r: [40, 80], g: [100, 160], b: [30, 60] },
      width: [0.5, 1.5],
      alpha: [0.5, 0.8],
    })
    this._drawGrassBlades(ctx, size, {
      count: size * 3,
      lenRange: [size * 0.05, size * 0.15],
      color: { r: [60, 120], g: [140, 200], b: [40, 80] },
      width: [0.3, 1.0],
      alpha: [0.6, 0.9],
    })

    // ===== L4: 草丛簇 — 放射状短叶组合 =====
    const tuftCount = Math.round(size * 0.3)
    for (let i = 0; i < tuftCount; i++) {
      const cx = Math.random() * size
      const cy = Math.random() * size
      const bladeCount = 3 + Math.floor(Math.random() * 5)
      for (let j = 0; j < bladeCount; j++) {
        const angle = (j / bladeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5
        const len = size * (0.03 + Math.random() * 0.06)
        const g = 130 + Math.random() * 70
        ctx.strokeStyle = `rgba(50,${Math.round(g)},35,0.7)`
        ctx.lineWidth = 0.5 + Math.random() * 0.8
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        const cpX = cx + Math.cos(angle) * len * 0.6 + (Math.random() - 0.5) * 3
        const cpY = cy + Math.sin(angle) * len * 0.6 + (Math.random() - 0.5) * 3
        ctx.quadraticCurveTo(cpX, cpY, cx + Math.cos(angle) * len, cy + Math.sin(angle) * len)
        ctx.stroke()
      }
    }

    // ===== L5: 高光散点 — 模拟叶尖反光 =====
    for (let i = 0; i < size * 0.5; i++) {
      ctx.fillStyle = `rgba(180,220,100,${0.05 + Math.random() * 0.1})`
      ctx.fillRect(Math.random() * size, Math.random() * size, 1, 1)
    }

    // ===== L6: 零星小花 =====
    const flowerColors = [
      'rgba(255,255,230,0.6)',
      'rgba(255,255,180,0.5)',
      'rgba(220,220,255,0.4)',
      'rgba(255,220,240,0.5)',
    ]
    for (let i = 0; i < Math.round(size * 0.05); i++) {
      const fx = Math.random() * size
      const fy = Math.random() * size
      const fr = 1 + Math.random() * 2
      ctx.fillStyle = flowerColors[Math.floor(Math.random() * flowerColors.length)]
      ctx.beginPath()
      ctx.arc(fx, fy, fr, 0, Math.PI * 2)
      ctx.fill()
    }

    this.textures.addCanvas(key, canvas)
  }

  /**
   * 创建噪声叠加纹理 — 半透明色斑，用于打破主纹理的重复规律
   * 尺寸与主纹理互质，两层叠加的组合周期 = LCM(主, 叠) → 极长
   *
   * @param {string} key  - 纹理 key
   * @param {number} size - 瓦片边长 (已乘 DPR)
   */
  createNoiseOverlayTexture(key, size) {
    if (this.textures.exists(key)) return

    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')

    const imgData = ctx.createImageData(size, size)
    const d = imgData.data
    const P = 6  // 与主纹理的周期 8 不同

    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const nx = (px / size) * P
        const ny = (py / size) * P

        const n = this._noiseFbm(nx + 300, ny + 300, 4, P)
        const brightness = (n - 0.5) * 2  // [-1, 1]

        const idx = (py * size + px) * 4
        if (brightness > 0) {
          // 亮斑 — 嫩绿
          d[idx] = 100
          d[idx + 1] = 170
          d[idx + 2] = 50
          d[idx + 3] = (brightness * 50) | 0
        } else {
          // 暗斑 — 深绿/褐色
          d[idx] = 25
          d[idx + 1] = 45
          d[idx + 2] = 15
          d[idx + 3] = (-brightness * 40) | 0
        }
      }
    }

    ctx.putImageData(imgData, 0, 0)
    this.textures.addCanvas(key, canvas)
  }

  /**
   * 绘制一层俯视角草叶（贝塞尔曲线随机方向）
   * @private
   */
  _drawGrassBlades(ctx, size, opts) {
    const { count, lenRange, color, width, alpha } = opts
    ctx.lineCap = 'round'

    for (let i = 0; i < count; i++) {
      const x = Math.random() * size
      const y = Math.random() * size
      const angle = Math.random() * Math.PI * 2
      const len = lenRange[0] + Math.random() * (lenRange[1] - lenRange[0])
      const curve = (Math.random() - 0.5) * len * 0.3

      const r = color.r[0] + Math.random() * (color.r[1] - color.r[0])
      const g = color.g[0] + Math.random() * (color.g[1] - color.g[0])
      const b = color.b[0] + Math.random() * (color.b[1] - color.b[0])
      const a = alpha[0] + Math.random() * (alpha[1] - alpha[0])

      ctx.strokeStyle = `rgba(${r | 0},${g | 0},${b | 0},${a.toFixed(2)})`
      ctx.lineWidth = width[0] + Math.random() * (width[1] - width[0])
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(
        x + Math.cos(angle) * len * 0.5 + Math.cos(angle + Math.PI / 2) * curve,
        y + Math.sin(angle) * len * 0.5 + Math.sin(angle + Math.PI / 2) * curve,
        x + Math.cos(angle) * len,
        y + Math.sin(angle) * len
      )
      ctx.stroke()
    }
  }

  createPlayer() {
    // 用 Player 实体类创建玩家（内部已自动注册到场景和物理世界）
    this.player = new Player(this, this.worldWidth / 2, this.worldHeight / 2)

    // 相机跟随玩家 → 玩家永远在屏幕中心
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1)
  }

  setupInput() {
    // 设置输入控制
    // this.cursors = this.input.keyboard.createCursorKeys()
    this.input.on('pointerdown', (pointer) => {
      this.fireBullet(pointer)
    })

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
