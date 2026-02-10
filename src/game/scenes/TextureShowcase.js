/**
 * TextureShowcase.js - 纹理展示场景
 * 
 * 用于展示和测试各种程序化生成的纹理
 * 按左右键或点击按钮切换不同的纹理
 */

import BaseScene from './BaseScene'
import { SCENES } from '../SceneManager'

export default class TextureShowcase extends BaseScene {
  constructor() {
    super(SCENES.TEXTURE_SHOWCASE)

    // ==================== 场景属性 ====================

    /** @type {number} 当前纹理索引 */
    this.currentIndex = 0

    /** @type {Phaser.GameObjects.Image} 展示纹理的图片对象 */
    this.showcase = null

    /** @type {Phaser.GameObjects.Text} 纹理名称文本 */
    this.nameText = null

    /** @type {Phaser.GameObjects.Text} 说明文本 */
    this.descText = null

    /** @type {Array} 纹理配置列表 */
    this.textureConfigs = []
  }

  // ==================== 生命周期 ====================

  onInit(data) {
    this.currentIndex = 0
  }

  onPreload() {
    // 创建所有展示纹理
    this.createAllTextures()
  }

  onCreate() {
    // 背景
    this.add.rectangle(this.cx, this.cy, this.gw, this.gh, 0x1a1a2e)

    // 创建展示区域
    this.createShowcaseArea()

    // 创建 UI
    this.createUI()

    // 设置输入
    this.setupInput()

    // 显示第一个纹理
    this.showTexture(0)

    this.emitVue('game:start', { scene: this.sceneKey })
  }

  onUpdate(time, delta) {
    // 可以添加一些动画效果
  }

  onShutdown() {
    // 清理
  }

  // ==================== 纹理创建 ====================

  /**
   * 创建所有展示纹理
   * 在这里添加新的纹理类型
   */
  createAllTextures() {
    // 定义纹理配置
    this.textureConfigs = [
      { key: 'tex-gradient-linear', name: '线性渐变', desc: '从左到右的颜色渐变' },
      { key: 'tex-gradient-radial', name: '径向渐变', desc: '从中心向外的渐变' },
      { key: 'tex-checkerboard', name: '棋盘格', desc: '经典的棋盘图案' },
      { key: 'tex-stripes', name: '条纹', desc: '斜向条纹图案' },
      { key: 'tex-dots', name: '圆点', desc: '波尔卡圆点图案' },
      { key: 'tex-noise', name: '噪声', desc: '随机噪声纹理' },
      { key: 'tex-glow', name: '发光圆', desc: '带发光效果的圆形' },
      { key: 'tex-grid', name: '网格', desc: '细线网格图案' },
      { key: 'tex-waves', name: '波浪', desc: '正弦波纹理' },
      { key: 'tex-plasma', name: '等离子', desc: '等离子效果纹理' },
      { key: 'tex-brick', name: '砖墙', desc: '砖墙图案' },
      { key: 'tex-star', name: '星形', desc: '多角星形纹理' },
      { key: 'tex-character', name: '像素人物', desc: '可爱的像素风格角色' },
    ]

    const size = this.s(300) // 纹理尺寸（DPR 感知）

    // 创建每个纹理
    this.createGradientLinear('tex-gradient-linear', size)
    this.createGradientRadial('tex-gradient-radial', size)
    this.createCheckerboard('tex-checkerboard', size)
    this.createStripes('tex-stripes', size)
    this.createDots('tex-dots', size)
    this.createNoise('tex-noise', size)
    this.createGlow('tex-glow', size)
    this.createGrid('tex-grid', size)
    this.createWaves('tex-waves', size)
    this.createPlasma('tex-plasma', size)
    this.createBrick('tex-brick', size)
    this.createStar('tex-star', size)
    this.createCharacter('tex-character', size)
  }

  // ==================== 纹理生成方法 ====================

  /**
   * 线性渐变
   */
  createGradientLinear(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })

    for (let x = 0; x < size; x++) {
      const ratio = x / size
      // 彩虹渐变
      const hue = ratio * 360
      const color = Phaser.Display.Color.HSLToColor(hue / 360, 0.8, 0.5).color
      graphics.fillStyle(color, 1)
      graphics.fillRect(x, 0, 1, size)
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 径向渐变
   */
  createGradientRadial(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const cx = size / 2
    const cy = size / 2
    const maxRadius = size / 2

    // 从外到内画圆，形成渐变效果
    for (let r = maxRadius; r > 0; r--) {
      const ratio = 1 - r / maxRadius
      const color = Phaser.Display.Color.HSLToColor(0.6 - ratio * 0.3, 0.8, 0.3 + ratio * 0.4).color
      graphics.fillStyle(color, 1)
      graphics.fillCircle(cx, cy, r)
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 棋盘格
   */
  createCheckerboard(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const cellSize = size / 8

    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const isWhite = (x + y) % 2 === 0
        graphics.fillStyle(isWhite ? 0xf0d9b5 : 0xb58863, 1)
        graphics.fillRect(x * cellSize, y * cellSize, cellSize, cellSize)
      }
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 斜条纹
   */
  createStripes(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const stripeWidth = Math.round(size / 15)

    // 背景
    graphics.fillStyle(0x2d3436, 1)
    graphics.fillRect(0, 0, size, size)

    // 斜条纹
    graphics.fillStyle(0xe17055, 1)
    for (let i = -size; i < size * 2; i += stripeWidth * 2) {
      graphics.beginPath()
      graphics.moveTo(i, 0)
      graphics.lineTo(i + stripeWidth, 0)
      graphics.lineTo(i + stripeWidth + size, size)
      graphics.lineTo(i + size, size)
      graphics.closePath()
      graphics.fill()
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 圆点图案
   */
  createDots(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const spacing = Math.round(size / 7.5)
    const dotRadius = Math.round(size / 25)

    // 背景
    graphics.fillStyle(0x0984e3, 1)
    graphics.fillRect(0, 0, size, size)

    // 圆点
    graphics.fillStyle(0xffffff, 1)
    for (let y = spacing / 2; y < size; y += spacing) {
      for (let x = spacing / 2; x < size; x += spacing) {
        graphics.fillCircle(x, y, dotRadius)
      }
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 噪声纹理
   */
  createNoise(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const pixelSize = Math.max(1, Math.round(size / 75))

    for (let y = 0; y < size; y += pixelSize) {
      for (let x = 0; x < size; x += pixelSize) {
        const gray = Math.floor(Math.random() * 256)
        const color = Phaser.Display.Color.GetColor(gray, gray, gray)
        graphics.fillStyle(color, 1)
        graphics.fillRect(x, y, pixelSize, pixelSize)
      }
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 发光圆
   */
  createGlow(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const cx = size / 2
    const cy = size / 2
    const maxRadius = size / 2 - Math.round(size / 30)

    // 背景
    graphics.fillStyle(0x000000, 1)
    graphics.fillRect(0, 0, size, size)

    // 发光层（从外到内，透明度渐变）
    const layers = 50
    for (let i = 0; i < layers; i++) {
      const ratio = i / layers
      const radius = maxRadius * (1 - ratio * 0.7)
      const alpha = ratio * ratio // 二次方增加亮度
      graphics.fillStyle(0x00ff88, alpha)
      graphics.fillCircle(cx, cy, radius)
    }

    // 中心高亮
    graphics.fillStyle(0xffffff, 0.8)
    graphics.fillCircle(cx, cy, maxRadius * 0.15)

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 网格
   */
  createGrid(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const cellSize = Math.round(size / 10)

    // 背景
    graphics.fillStyle(0x2c3e50, 1)
    graphics.fillRect(0, 0, size, size)

    // 网格线
    graphics.lineStyle(Math.max(1, Math.round(size / 300)), 0x3498db, 0.5)

    for (let x = 0; x <= size; x += cellSize) {
      graphics.lineBetween(x, 0, x, size)
    }
    for (let y = 0; y <= size; y += cellSize) {
      graphics.lineBetween(0, y, size, y)
    }

    // 主线（每5格）
    graphics.lineStyle(Math.max(1, Math.round(size / 150)), 0x3498db, 1)
    for (let x = 0; x <= size; x += cellSize * 5) {
      graphics.lineBetween(x, 0, x, size)
    }
    for (let y = 0; y <= size; y += cellSize * 5) {
      graphics.lineBetween(0, y, size, y)
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 波浪纹理
   */
  createWaves(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    // 频率因子：保持视觉一致（原始基于 300px）
    const freqScale = 300 / size

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // 正弦波叠加
        const wave1 = Math.sin(x * 0.05 * freqScale + y * 0.02 * freqScale) * 0.5 + 0.5
        const wave2 = Math.sin(x * 0.03 * freqScale - y * 0.04 * freqScale) * 0.5 + 0.5
        const value = (wave1 + wave2) / 2

        const color = Phaser.Display.Color.HSLToColor(0.55 + value * 0.15, 0.7, 0.3 + value * 0.4).color
        graphics.fillStyle(color, 1)
        graphics.fillRect(x, y, 1, 1)
      }
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 等离子效果
   */
  createPlasma(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    // 频率因子：保持视觉一致（原始基于 300px）
    const freqScale = 300 / size

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // 经典等离子公式（频率按 DPR 缩放保持纹理密度）
        const nx = x * freqScale
        const ny = y * freqScale
        const value = (
          Math.sin(nx / 16) +
          Math.sin(ny / 8) +
          Math.sin((nx + ny) / 16) +
          Math.sin(Math.sqrt(nx * nx + ny * ny) / 8)
        ) / 4 + 0.5

        const hue = value
        const color = Phaser.Display.Color.HSLToColor(hue, 0.8, 0.5).color
        graphics.fillStyle(color, 1)
        graphics.fillRect(x, y, 1, 1)
      }
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 砖墙图案
   */
  createBrick(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const brickWidth = Math.round(size / 5)
    const brickHeight = Math.round(size / 12)
    const mortarSize = Math.max(1, Math.round(size / 75))

    // 灰浆背景
    graphics.fillStyle(0x7f8c8d, 1)
    graphics.fillRect(0, 0, size, size)

    // 砖块
    let row = 0
    for (let y = 0; y < size; y += brickHeight + mortarSize) {
      const offset = (row % 2) * (brickWidth / 2)
      for (let x = -brickWidth; x < size + brickWidth; x += brickWidth + mortarSize) {
        // 砖块颜色变化
        const variation = Math.random() * 30 - 15
        const r = Math.min(255, Math.max(0, 178 + variation))
        const g = Math.min(255, Math.max(0, 102 + variation))
        const b = Math.min(255, Math.max(0, 72 + variation))

        graphics.fillStyle(Phaser.Display.Color.GetColor(r, g, b), 1)
        graphics.fillRect(x + offset, y, brickWidth, brickHeight)
      }
      row++
    }

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 星形纹理
   */
  createStar(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const cx = size / 2
    const cy = size / 2
    const outerRadius = size / 2 - Math.round(size / 15)
    const innerRadius = outerRadius * 0.4
    const points = 5

    // 背景
    graphics.fillStyle(0x2d3436, 1)
    graphics.fillRect(0, 0, size, size)

    // 星形路径
    const starPoints = []
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius
      const angle = (i * Math.PI / points) - Math.PI / 2
      starPoints.push({
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle)
      })
    }

    // 绘制星形
    graphics.fillStyle(0xf1c40f, 1)
    graphics.beginPath()
    graphics.moveTo(starPoints[0].x, starPoints[0].y)
    for (let i = 1; i < starPoints.length; i++) {
      graphics.lineTo(starPoints[i].x, starPoints[i].y)
    }
    graphics.closePath()
    graphics.fill()

    // 添加光泽效果
    graphics.fillStyle(0xf39c12, 0.5)
    graphics.fillTriangle(
      starPoints[0].x, starPoints[0].y,
      cx, cy,
      starPoints[2].x, starPoints[2].y
    )

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  /**
   * 像素风格人物角色
   * 一个可爱的像素艺术风格角色，带有头发、眼睛、衣服等细节
   */
  createCharacter(key, size) {
    if (this.textures.exists(key)) return

    const graphics = this.make.graphics({ add: false })
    const pixelSize = Math.round(size / 30) // 像素块大小（DPR 感知）
    const cx = Math.floor(size / 2 / pixelSize) // 中心X（像素单位）
    const startY = 3 // 起始Y位置

    // 颜色定义
    const colors = {
      skin: 0xffdbac,       // 肤色
      skinShadow: 0xe8c090, // 肤色阴影
      hair: 0x4a3728,       // 深棕色头发
      hairHighlight: 0x6b4f3a, // 头发高光
      eye: 0x2d3436,        // 眼睛
      eyeWhite: 0xffffff,   // 眼白
      eyeShine: 0xffffff,   // 眼睛高光
      mouth: 0xd63031,      // 嘴巴
      shirt: 0x0984e3,      // 蓝色上衣
      shirtShadow: 0x0767b3,// 上衣阴影
      shirtHighlight: 0x3da1ed, // 上衣高光
      pants: 0x2d3436,      // 深色裤子
      pantsShadow: 0x1e2526,// 裤子阴影
      shoes: 0x636e72,      // 鞋子
      outline: 0x2d3436,    // 轮廓线
      bg: 0x636e72,         // 背景
    }

    // 辅助函数：绘制像素
    const drawPixel = (px, py, color) => {
      graphics.fillStyle(color, 1)
      graphics.fillRect(px * pixelSize, py * pixelSize, pixelSize, pixelSize)
    }

    // 辅助函数：绘制对称像素（左右对称）
    const drawMirrorPixel = (offsetX, py, color) => {
      drawPixel(cx - offsetX, py, color)
      if (offsetX !== 0) {
        drawPixel(cx + offsetX - 1, py, color)
      }
    }

    // 背景 - 渐变效果
    for (let y = 0; y < size / pixelSize; y++) {
      for (let x = 0; x < size / pixelSize; x++) {
        const ratio = y / (size / pixelSize)
        const bgColor = Phaser.Display.Color.Interpolate.ColorWithColor(
          Phaser.Display.Color.ValueToColor(0x1a1a2e),
          Phaser.Display.Color.ValueToColor(0x16213e),
          100,
          ratio * 100
        )
        drawPixel(x, y, Phaser.Display.Color.GetColor(bgColor.r, bgColor.g, bgColor.b))
      }
    }

    // ========== 头发 ==========
    // 头发顶部
    for (let x = -3; x <= 2; x++) drawMirrorPixel(Math.abs(x) <= 2 ? -x : x, startY, colors.hair)
    drawPixel(cx - 3, startY, colors.hair)
    drawPixel(cx + 2, startY, colors.hair)
    drawPixel(cx - 2, startY, colors.hairHighlight)
    drawPixel(cx + 1, startY, colors.hairHighlight)

    // 头发第二层
    for (let x = -4; x <= 3; x++) {
      drawPixel(cx + x, startY + 1, colors.hair)
    }
    drawPixel(cx - 2, startY + 1, colors.hairHighlight)
    drawPixel(cx - 1, startY + 1, colors.hairHighlight)

    // 头发第三层（更宽）
    for (let x = -4; x <= 3; x++) {
      drawPixel(cx + x, startY + 2, colors.hair)
    }
    drawPixel(cx - 3, startY + 2, colors.hairHighlight)

    // ========== 脸部 ==========
    // 脸部第一行（带刘海）
    drawPixel(cx - 4, startY + 3, colors.hair)
    for (let x = -3; x <= 2; x++) {
      drawPixel(cx + x, startY + 3, colors.skin)
    }
    drawPixel(cx + 3, startY + 3, colors.hair)

    // 脸部（眼睛行）
    drawPixel(cx - 4, startY + 4, colors.hair)
    drawPixel(cx - 3, startY + 4, colors.skin)
    drawPixel(cx - 2, startY + 4, colors.eyeWhite)  // 左眼白
    drawPixel(cx - 1, startY + 4, colors.eye)       // 左眼
    drawPixel(cx, startY + 4, colors.skin)
    drawPixel(cx + 1, startY + 4, colors.eye)       // 右眼
    drawPixel(cx + 2, startY + 4, colors.eyeWhite)  // 右眼白
    drawPixel(cx + 3, startY + 4, colors.hair)

    // 脸部（鼻子行）
    drawPixel(cx - 4, startY + 5, colors.hair)
    for (let x = -3; x <= 2; x++) {
      drawPixel(cx + x, startY + 5, colors.skin)
    }
    drawPixel(cx, startY + 5, colors.skinShadow)  // 鼻子阴影
    drawPixel(cx + 3, startY + 5, colors.hair)

    // 脸部（嘴巴行）
    drawPixel(cx - 3, startY + 6, colors.skin)
    drawPixel(cx - 2, startY + 6, colors.skin)
    drawPixel(cx - 1, startY + 6, colors.mouth)   // 嘴巴
    drawPixel(cx, startY + 6, colors.mouth)
    drawPixel(cx + 1, startY + 6, colors.skin)
    drawPixel(cx + 2, startY + 6, colors.skin)

    // 脸部底部/下巴
    for (let x = -2; x <= 1; x++) {
      drawPixel(cx + x, startY + 7, colors.skin)
    }

    // ========== 脖子 ==========
    drawPixel(cx - 1, startY + 8, colors.skin)
    drawPixel(cx, startY + 8, colors.skinShadow)

    // ========== 身体/上衣 ==========
    // 肩膀
    for (let x = -4; x <= 3; x++) {
      const color = x <= -3 || x >= 2 ? colors.shirtShadow : colors.shirt
      drawPixel(cx + x, startY + 9, color)
    }
    drawPixel(cx - 1, startY + 9, colors.shirtHighlight)

    // 胸部
    for (let x = -4; x <= 3; x++) {
      drawPixel(cx + x, startY + 10, colors.shirt)
    }
    drawPixel(cx - 4, startY + 10, colors.shirtShadow)
    drawPixel(cx + 3, startY + 10, colors.shirtShadow)
    drawPixel(cx - 1, startY + 10, colors.shirtHighlight)
    drawPixel(cx, startY + 10, colors.shirtHighlight)

    // 身体中部
    for (let x = -3; x <= 2; x++) {
      drawPixel(cx + x, startY + 11, colors.shirt)
    }
    drawPixel(cx - 3, startY + 11, colors.shirtShadow)
    drawPixel(cx + 2, startY + 11, colors.shirtShadow)

    // 身体下部
    for (let x = -3; x <= 2; x++) {
      drawPixel(cx + x, startY + 12, colors.shirt)
    }
    drawPixel(cx - 3, startY + 12, colors.shirtShadow)
    drawPixel(cx + 2, startY + 12, colors.shirtShadow)

    // ========== 手臂 ==========
    // 左臂
    drawPixel(cx - 5, startY + 10, colors.shirt)
    drawPixel(cx - 5, startY + 11, colors.shirt)
    drawPixel(cx - 5, startY + 12, colors.skin)  // 手

    // 右臂
    drawPixel(cx + 4, startY + 10, colors.shirtShadow)
    drawPixel(cx + 4, startY + 11, colors.shirtShadow)
    drawPixel(cx + 4, startY + 12, colors.skinShadow)  // 手

    // ========== 裤子 ==========
    for (let x = -3; x <= 2; x++) {
      drawPixel(cx + x, startY + 13, colors.pants)
    }
    drawPixel(cx - 3, startY + 13, colors.pantsShadow)

    // 裤子第二行
    for (let x = -3; x <= 2; x++) {
      drawPixel(cx + x, startY + 14, colors.pants)
    }
    drawPixel(cx - 1, startY + 14, colors.pantsShadow)  // 裤缝

    // 裤腿
    drawPixel(cx - 3, startY + 15, colors.pants)
    drawPixel(cx - 2, startY + 15, colors.pants)
    drawPixel(cx + 1, startY + 15, colors.pants)
    drawPixel(cx + 2, startY + 15, colors.pants)

    drawPixel(cx - 3, startY + 16, colors.pants)
    drawPixel(cx - 2, startY + 16, colors.pantsShadow)
    drawPixel(cx + 1, startY + 16, colors.pantsShadow)
    drawPixel(cx + 2, startY + 16, colors.pants)

    // ========== 鞋子 ==========
    drawPixel(cx - 4, startY + 17, colors.shoes)
    drawPixel(cx - 3, startY + 17, colors.shoes)
    drawPixel(cx - 2, startY + 17, colors.shoes)
    drawPixel(cx + 1, startY + 17, colors.shoes)
    drawPixel(cx + 2, startY + 17, colors.shoes)
    drawPixel(cx + 3, startY + 17, colors.shoes)

    // ========== 装饰细节 ==========
    // 眼睛高光
    const shineSize = Math.max(1, Math.round(pixelSize * 0.3))
    const shineOffset = Math.max(1, Math.round(pixelSize * 0.2))
    graphics.fillStyle(colors.eyeShine, 0.8)
    graphics.fillRect((cx - 2) * pixelSize + shineOffset, (startY + 4) * pixelSize + shineOffset, shineSize, shineSize)
    graphics.fillRect((cx + 2) * pixelSize + shineOffset, (startY + 4) * pixelSize + shineOffset, shineSize, shineSize)

    // 腮红
    graphics.fillStyle(0xffb6c1, 0.4)
    graphics.fillCircle((cx - 3) * pixelSize + pixelSize / 2, (startY + 5) * pixelSize + pixelSize / 2, pixelSize / 2)
    graphics.fillCircle((cx + 2) * pixelSize + pixelSize / 2, (startY + 5) * pixelSize + pixelSize / 2, pixelSize / 2)

    // 添加简单的光影效果
    // 顶部光照
    graphics.fillStyle(0xffffff, 0.1)
    graphics.fillRect((cx - 3) * pixelSize, startY * pixelSize, 6 * pixelSize, 2 * pixelSize)

    graphics.generateTexture(key, size, size)
    graphics.destroy()
  }

  // ==================== UI 创建 ====================

  createShowcaseArea() {
    // 展示区居中偏上（适配竖屏：占屏幕宽度 85%，正方形）
    const showcaseSize = this.s(Math.min(300, 640))  // 不超过 640 设计像素
    const showcaseY = this.relY(0.4)

    // 展示框背景
    this.add.rectangle(this.cx, showcaseY, showcaseSize * 1.07, showcaseSize * 1.07, 0x16213e)
      .setStrokeStyle(this.s(3), 0x0f3460)

    // 展示的图片
    this.showcase = this.add.image(this.cx, showcaseY, this.textureConfigs[0].key)
  }

  createUI() {
    const showcaseY = this.relY(0.4)

    // 标题
    this.add.text(this.cx, this.relY(0.06), '纹理展示', {
      fontSize: this.fontSize(36),
      fill: '#e94560',
      fontFamily: 'Arial',
      fontStyle: 'bold'
    }).setOrigin(0.5)

    // 纹理名称
    this.nameText = this.add.text(this.cx, this.relY(0.72), '', {
      fontSize: this.fontSize(28),
      fill: '#ffffff',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    // 说明文本
    this.descText = this.add.text(this.cx, this.relY(0.77), '', {
      fontSize: this.fontSize(18),
      fill: '#aaaaaa',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    // 左箭头按钮
    this.createButton(this.relX(0.1), showcaseY, '◀', () => this.prevTexture())

    // 右箭头按钮
    this.createButton(this.relX(0.9), showcaseY, '▶', () => this.nextTexture())

    // 索引显示
    this.indexText = this.add.text(this.cx, this.relY(0.82), '', {
      fontSize: this.fontSize(16),
      fill: '#666666',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    // 返回按钮
    this.createButton(this.relX(0.15), this.relY(0.06), '← 返回', () => this.goTo('ExampleScene'), {
      fontSize: this.fontSize(18),
      padding: { x: this.s(15), y: this.s(8) }
    })
  }

  /**
   * 创建按钮
   */
  createButton(x, y, text, onClick, style = {}) {
    const button = this.add.text(x, y, text, {
      fontSize: style.fontSize || this.fontSize(32),
      fill: '#ffffff',
      backgroundColor: '#0f3460',
      padding: style.padding || { x: this.s(20), y: this.s(10) },
      fontFamily: 'Arial'
    })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })

    button.on('pointerover', () => {
      button.setStyle({ backgroundColor: '#e94560' })
    })
    button.on('pointerout', () => {
      button.setStyle({ backgroundColor: '#0f3460' })
    })
    button.on('pointerdown', onClick)

    return button
  }

  // ==================== 输入控制 ====================

  setupInput() {
    // 键盘控制
    this.cursors = this.input.keyboard.createCursorKeys()

    this.input.keyboard.on('keydown-LEFT', () => this.prevTexture())
    this.input.keyboard.on('keydown-RIGHT', () => this.nextTexture())
    this.input.keyboard.on('keydown-ESC', () => this.goTo('ExampleScene'))
  }

  // ==================== 纹理切换 ====================

  /**
   * 显示指定索引的纹理
   */
  showTexture(index) {
    const config = this.textureConfigs[index]

    // 切换纹理
    this.showcase.setTexture(config.key)

    // 更新文本
    this.nameText.setText(config.name)
    this.descText.setText(config.desc)
    this.indexText.setText(`${index + 1} / ${this.textureConfigs.length}`)

    // 添加切换动画
    this.tweens.add({
      targets: this.showcase,
      scale: { from: 0.8, to: 1 },
      alpha: { from: 0.5, to: 1 },
      duration: 200,
      ease: 'Back.easeOut'
    })
  }

  /**
   * 上一个纹理
   */
  prevTexture() {
    this.currentIndex = (this.currentIndex - 1 + this.textureConfigs.length) % this.textureConfigs.length
    this.showTexture(this.currentIndex)
  }

  /**
   * 下一个纹理
   */
  nextTexture() {
    this.currentIndex = (this.currentIndex + 1) % this.textureConfigs.length
    this.showTexture(this.currentIndex)
  }

  // ==================== 公开方法（可从外部调用） ====================

  /**
   * 切换到指定纹理（通过名称）
   */
  switchToTexture(name) {
    const index = this.textureConfigs.findIndex(c => c.name === name || c.key === name)
    if (index !== -1) {
      this.currentIndex = index
      this.showTexture(index)
    }
  }

  /**
   * 获取当前纹理配置
   */
  getCurrentTexture() {
    return this.textureConfigs[this.currentIndex]
  }

  /**
   * 重置场景
   */
  resetScene() {
    this.restart()
  }
}
