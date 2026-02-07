#!/usr/bin/env node

/**
 * 场景生成脚本
 * 
 * 使用方法：
 *   node scripts/create-scene.js MyNewScene
 *   node scripts/create-scene.js MyNewScene --ui  # 创建 UI 场景
 * 
 * 或者在 package.json 中添加：
 *   "scripts": {
 *     "new-scene": "node scripts/create-scene.js"
 *   }
 * 然后使用：npm run new-scene MyNewScene
 */

const fs = require('fs')
const path = require('path')

// 获取命令行参数
const args = process.argv.slice(2)
const sceneName = args[0]
const isUI = args.includes('--ui')

if (!sceneName) {
  console.error('❌ 请提供场景名称')
  console.log('用法: node scripts/create-scene.js SceneName [--ui]')
  process.exit(1)
}

// 验证场景名称（PascalCase）
if (!/^[A-Z][a-zA-Z0-9]*$/.test(sceneName)) {
  console.error('❌ 场景名称必须是 PascalCase 格式（如 MainMenu, GameOver）')
  process.exit(1)
}

const scenesDir = path.join(__dirname, '../src/game/scenes')
const sceneFile = path.join(scenesDir, `${sceneName}.js`)

// 检查是否已存在
if (fs.existsSync(sceneFile)) {
  console.error(`❌ 场景 ${sceneName} 已存在`)
  process.exit(1)
}

// 场景模板
const template = isUI ? getUITemplate(sceneName) : getGameTemplate(sceneName)

// 写入文件
fs.writeFileSync(sceneFile, template)
console.log(`✅ 创建场景: ${sceneFile}`)

// 提示下一步
console.log('')
console.log('📝 下一步:')
console.log(`   1. 在 src/game/scenes/index.js 中注册场景`)
console.log(`   2. 或在 config.js 的 scene 数组中添加 ${sceneName}`)
console.log('')

// ==================== 模板生成函数 ====================

function getGameTemplate(name) {
  return `/**
 * ${name}.js - 游戏场景
 * 
 * 继承自 BaseScene，只需关注游戏逻辑
 */

import BaseScene from './BaseScene'

export default class ${name} extends BaseScene {
  constructor() {
    super('${name}')
    
    // ==================== 场景属性 ====================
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
    // 加载图片、音频等资源
    // this.load.image('key', 'path/to/image.png')
    // this.load.spritesheet('key', 'path/to/sheet.png', { frameWidth: 32, frameHeight: 32 })
    // this.load.audio('key', ['path/to/sound.ogg', 'path/to/sound.mp3'])
    
    // 或使用内置方法创建简单图形
    // this.createRectTexture('player', 0x4488ff, 40, 50)
    // this.createCircleTexture('ball', 0xff4444, 20)
  }

  /**
   * 创建游戏对象
   */
  onCreate() {
    // 创建游戏对象
    this.createWorld()
    this.createPlayer()
    this.setupInput()
    this.setupCollisions()
    
    // 通知 Vue
    this.emitVue('game:start', { scene: this.sceneKey })
  }

  /**
   * 每帧更新
   * @param {number} time - 游戏总运行时间（毫秒）
   * @param {number} delta - 距上一帧的时间（毫秒）
   */
  onUpdate(time, delta) {
    // 游戏主循环逻辑
    
  }

  /**
   * 场景关闭时清理
   */
  onShutdown() {
    // 清理资源、移除监听器等
    
  }

  // ==================== 场景方法 ====================

  createWorld() {
    // 创建世界/地图/平台等
    
  }

  createPlayer() {
    // 创建玩家
    
  }

  setupInput() {
    // 设置输入控制
    // this.cursors = this.input.keyboard.createCursorKeys()
    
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
`
}

function getUITemplate(name) {
  return `/**
 * ${name}.js - UI 场景（并行场景）
 * 
 * 作为 UI 层叠加在游戏场景上
 * 使用: this.launchParallel('${name}')
 */

import BaseScene from './BaseScene'

export default class ${name} extends BaseScene {
  constructor() {
    super('${name}')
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
`
}
