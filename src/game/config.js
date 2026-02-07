/**
 * config.js - Phaser 游戏配置文件
 * 
 * 这个文件定义了 Phaser 游戏的核心配置
 * 包括渲染器、画布大小、物理引擎、场景等
 */

import Phaser from 'phaser'
import scenes from './scenes'  // 从场景注册器获取所有场景

/**
 * Phaser 游戏配置对象
 * 
 * 配置项详解：
 */
const config = {
  // ==================== 渲染配置 ====================

  /**
   * type: 渲染器类型
   * - Phaser.AUTO: 自动选择（优先 WebGL，不支持则用 Canvas）
   * - Phaser.WEBGL: 强制使用 WebGL（性能更好，支持更多特效）
   * - Phaser.CANVAS: 强制使用 Canvas 2D
   * - Phaser.HEADLESS: 无头模式（服务端运行）
   */
  type: Phaser.AUTO,

  /**
   * width/height: 游戏画布的逻辑分辨率
   * 注意：这是游戏内部的逻辑尺寸，不是实际像素
   */
  width: 800,
  height: 600,

  /**
   * parent: 游戏画布挂载的 DOM 元素
   * 可以是元素 ID 字符串或 HTMLElement
   * 如果不指定，会自动添加到 document.body
   */
  parent: 'game-container',

  /**
   * backgroundColor: 画布背景色
   * 支持十六进制数字或字符串
   */
  backgroundColor: '#2d2d44',

  // ==================== 物理引擎配置 ====================

  /**
   * physics: 物理引擎配置
   * 
   * Phaser 支持三种物理引擎：
   * 1. arcade - 轻量级 AABB 碰撞检测（本 demo 使用）
   * 2. matter - Matter.js 物理引擎（支持复杂物理）
   * 3. impact - Impact.js 物理引擎
   */
  physics: {
    // 默认使用的物理引擎
    default: 'arcade',

    // Arcade 物理引擎配置
    arcade: {
      /**
       * gravity: 重力设置
       * x: 水平重力（正值向右，负值向左）
       * y: 垂直重力（正值向下，负值向上）
       */
      gravity: { x: 0, y: 300 },

      /**
       * debug: 是否显示物理调试信息
       * 开启后会显示碰撞体边界、速度向量等
       * 学习时建议开启，上线时关闭
       */
      debug: true,

      /**
       * debugShowBody: 显示物理体边界
       * debugShowStaticBody: 显示静态物理体边界
       * debugShowVelocity: 显示速度向量
       */
      debugShowBody: true,
      debugShowStaticBody: true,
      debugShowVelocity: true
    }
  },

  // ==================== 场景配置 ====================

  /**
   * scene: 游戏场景
   * 
   * 可以是：
   * - 单个场景类
   * - 场景类数组（第一个为启动场景）
   * - 场景配置对象数组
   * 
   * 现在使用场景注册器自动管理，只需在 scenes/index.js 中注册
   */
  scene: scenes,

  // ==================== 缩放配置 ====================

  /**
   * scale: 画布缩放配置
   * 用于响应式适配不同屏幕
   */
  scale: {
    /**
     * mode: 缩放模式
     * - Phaser.Scale.NONE: 不缩放
     * - Phaser.Scale.FIT: 保持比例适应容器
     * - Phaser.Scale.ENVELOP: 填满容器（可能裁剪）
     * - Phaser.Scale.WIDTH_CONTROLS_HEIGHT: 宽度控制高度
     * - Phaser.Scale.HEIGHT_CONTROLS_WIDTH: 高度控制宽度
     * - Phaser.Scale.RESIZE: 跟随容器大小变化
     */
    mode: Phaser.Scale.FIT,

    /**
     * autoCenter: 自动居中
     * - Phaser.Scale.NO_CENTER: 不居中
     * - Phaser.Scale.CENTER_BOTH: 水平垂直居中
     * - Phaser.Scale.CENTER_HORIZONTALLY: 水平居中
     * - Phaser.Scale.CENTER_VERTICALLY: 垂直居中
     */
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  // ==================== 输入配置 ====================

  /**
   * input: 输入系统配置
   */
  input: {
    /**
     * keyboard: 键盘输入配置
     * target: 键盘事件监听的目标元素
     */
    keyboard: true,

    /**
     * mouse: 鼠标输入配置
     * target: 鼠标事件监听的目标元素
     */
    mouse: true,

    /**
     * touch: 触摸输入配置
     * target: 触摸事件监听的目标元素
     */
    touch: true,

    /**
     * gamepad: 游戏手柄支持
     */
    gamepad: false
  },

  // ==================== 音频配置 ====================

  /**
   * audio: 音频系统配置
   */
  audio: {
    /**
     * disableWebAudio: 禁用 WebAudio API
     * 设为 true 则使用 HTML5 Audio
     */
    disableWebAudio: false
  },

  // ==================== 渲染器详细配置 ====================

  /**
   * render: 渲染器详细配置
   */
  render: {
    /**
     * antialias: 抗锯齿
     * 开启后图像边缘更平滑，但可能影响像素艺术风格
     */
    antialias: true,

    /**
     * pixelArt: 像素艺术模式
     * 开启后会禁用抗锯齿，适合像素风游戏
     */
    pixelArt: false,

    /**
     * transparent: 透明背景
     * 开启后游戏背景透明，可以看到网页背景
     */
    transparent: false
  },

  // ==================== FPS 配置 ====================

  /**
   * fps: 帧率配置
   */
  fps: {
    /**
     * target: 目标帧率
     * 默认 60，可以设置为 30 以降低性能消耗
     */
    target: 60,

    /**
     * forceSetTimeOut: 强制使用 setTimeout
     * 默认使用 requestAnimationFrame
     */
    forceSetTimeOut: false
  }
}

export default config
