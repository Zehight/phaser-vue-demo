/**
 * BootScene.js - 启动场景
 * 
 * 游戏的第一个场景，负责：
 * 1. 加载最小必要资源（进度条图形等）
 * 2. 初始化游戏设置
 * 3. 跳转到 PreloaderScene
 */

import BaseScene from './BaseScene'
import { SCENES } from '../SceneManager'

export default class BootScene extends BaseScene {
  constructor() {
    super(SCENES.BOOT)
  }

  onInit() {
    // 可以在这里初始化游戏设置
    // 例如：检查本地存储的设置、检测设备能力等
  }

  onPreload() {
    // Boot 场景不需要加载外部资源
    // 只创建用于进度条的程序化纹理
    this.createProgressBarTextures()
  }

  onCreate() {
    // 直接跳转到 Preloader 场景
    this.goTo(SCENES.PRELOADER)
  }

  /**
   * 创建进度条纹理
   * 这些纹理会在 PreloaderScene 中使用
   * 纹理尺寸需要经过 s() 缩放以匹配 DPR
   */
  createProgressBarTextures() {
    // 进度条背景
    this.createRectTexture('progress-bg', 0x222222, this.s(320), this.s(50))

    // 进度条填充
    this.createRectTexture('progress-fill', 0x4488ff, this.s(300), this.s(30))

    // 也可以创建更复杂的样式
    this.createGradientProgressBar()
  }

  /**
   * 创建渐变进度条
   */
  createGradientProgressBar() {
    if (this.textures.exists('progress-gradient')) return

    const width = this.s(300)
    const height = this.s(30)
    const graphics = this.make.graphics({ add: false })

    // 绘制渐变（从左到右）
    for (let x = 0; x < width; x++) {
      const ratio = x / width
      // 从蓝色渐变到青色
      const r = Math.floor(0x44 + ratio * (0x00 - 0x44))
      const g = Math.floor(0x88 + ratio * (0xff - 0x88))
      const b = Math.floor(0xff + ratio * (0xff - 0xff))
      const color = (r << 16) | (g << 8) | b

      graphics.fillStyle(color, 1)
      graphics.fillRect(x, 0, 1, height)
    }
    // 生成纹理
    graphics.generateTexture('progress-gradient', width, height)
    // 销毁图形对象
    graphics.destroy()
  }
}
