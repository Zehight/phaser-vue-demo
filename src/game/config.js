/**
 * config.js - Phaser 游戏配置
 *
 * ===== 自适应全屏 + 高清屏（DPR）适配 =====
 *
 * 【无黑边自适应原理】
 * 1. 固定设计宽度 750（与微信 rpx 体系对齐）
 * 2. 设计高度 = 750 × (屏幕高度 / 屏幕宽度)，自动匹配设备真实比例
 * 3. FIT 模式下，游戏宽高比 = 屏幕宽高比 → 完美填满，零黑边
 *
 * 【高清渲染原理】
 * 1. canvas 尺寸 = 设计分辨率 × DPR  →  内部像素足够多
 * 2. zoom = 1 / DPR                    →  CSS 显示尺寸恢复到设计值
 * 3. roundPixels = true                →  防止半像素渲染模糊
 *
 * 【游戏坐标系】
 * 宽度固定 750×DPR，高度因设备而异（iPhone SE ≈1334×DPR，iPhone X ≈1624×DPR）
 * 开发者用 s() 将设计值转为游戏坐标，用 relX/relY 做百分比定位
 *
 * 【各机型设计高度参考（DPR=1）】
 * - iPhone SE / 6 / 7 / 8:     750 × 1334  (16:9)
 * - iPhone X / 11 / 12 / 13:   750 × 1624  (约 19.5:9)
 * - iPhone 14 Pro Max:          750 × 1630
 * - 常见安卓:                    750 × 1333~1600
 */

import Phaser from 'phaser'
import scenes from './scenes'

// ==================== 设计分辨率 & DPR ====================

/**
 * 设备像素比（Device Pixel Ratio）
 * 上限 3：超过 3 的设备收益递减，GPU 负担却成倍增长
 */
export const DPR = Math.min(window.devicePixelRatio || 1, 3)

/**
 * 设计宽度（固定值，与微信 rpx 体系对齐）
 * 开发者以 750 宽为基准思考水平布局
 */
export const DESIGN_WIDTH = 750

/**
 * 设计高度（根据屏幕实际比例动态计算）
 * 这样 FIT 模式下游戏宽高比 === 屏幕宽高比 → 零黑边
 */
export const DESIGN_HEIGHT = Math.round(
  DESIGN_WIDTH * (window.innerHeight / window.innerWidth)
)

// ==================== 游戏配置 ====================

const config = {
  type: Phaser.AUTO,

  // canvas 实际像素 = 设计尺寸 × DPR，确保高清屏不模糊
  width: DESIGN_WIDTH * DPR,
  height: DESIGN_HEIGHT * DPR,

  parent: 'game-container',
  backgroundColor: '#2d2d44',

  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 300 * DPR },
      debug: false,
      debugShowBody: true,
      debugShowStaticBody: true,
      debugShowVelocity: true
    }
  },

  scene: scenes,

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    // CSS 显示尺寸 = canvas 尺寸 × zoom = (DESIGN×DPR) × (1/DPR) = DESIGN
    zoom: 1 / DPR,
  },

  input: {
    keyboard: true,
    mouse: true,
    touch: true,
    gamepad: false
  },

  audio: {
    disableWebAudio: false
  },

  render: {
    antialias: true,
    pixelArt: false,
    transparent: false,
    // 像素取整，防止半像素导致的模糊和抖动
    roundPixels: true,
  },

  fps: {
    target: 60,
    forceSetTimeOut: false
  }
}

export default config
