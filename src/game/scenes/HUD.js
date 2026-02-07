/**
 * HUD.js - UI 场景（并行场景）
 * 
 * 作为 UI 层叠加在游戏场景上
 * 使用: this.launchParallel('HUD')
 */

import BaseScene from './BaseScene'

export default class HUD extends BaseScene {
  constructor() {
    super('HUD')
  }

  onCreate() {
    // 创建 UI 元素
    this.createUI()
    this.setupUIEvents()
  }

  createUI() {
    const { width, height } = this.cameras.main

    // 示例：创建一个半透明背景
    // this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.5)

    // 示例：创建标题文字
    // this.add.text(width / 2, height / 2, '标题', {
    //   fontSize: '32px',
    //   fill: '#ffffff'
    // }).setOrigin(0.5)

    // 示例：创建按钮
    // this.createButton(width / 2, height / 2 + 100, '开始游戏', () => {
    //   this.emitVue('ui:click', { button: 'start' })
    // })
  }

  setupUIEvents() {
    // 监听来自游戏场景的事件
    // this.onVue('game:score', (data) => {
    //   this.updateScore(data.score)
    // })
  }

  /**
   * 创建按钮的便捷方法
   */
  createButton(x, y, text, onClick) {
    const button = this.add.text(x, y, text, {
      fontSize: '24px',
      fill: '#ffffff',
      backgroundColor: '#333333',
      padding: { x: 20, y: 10 }
    })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true })

    button.on('pointerover', () => button.setStyle({ fill: '#00ff00' }))
    button.on('pointerout', () => button.setStyle({ fill: '#ffffff' }))
    button.on('pointerdown', onClick)

    return button
  }

  /**
   * 关闭 UI
   */
  close() {
    this.scene.stop()
  }
}
