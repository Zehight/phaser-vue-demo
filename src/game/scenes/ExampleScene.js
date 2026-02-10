/**
 * ExampleScene.js - 示例场景
 * 
 * 展示新架构的完整用法：
 * - 实体类（Player, Ball）
 * - 对象池（ObjectPool）
 * - 基于时间的逻辑（不依赖帧率）
 * - 集中资源加载（资源在 PreloaderScene 中加载）
 */

import Phaser from 'phaser'
import BaseScene from './BaseScene'
import { SCENES } from '../SceneManager'
import { Player, Ball } from '../gameObjects'
import { ObjectPool } from '../systems'

export default class ExampleScene extends BaseScene {
  constructor() {
    super(SCENES.EXAMPLE)

    // 游戏实体
    /** @type {Player} */
    this.player = null

    /** @type {Phaser.Physics.Arcade.StaticGroup} */
    this.platforms = null

    // 对象池
    /** @type {ObjectPool} */
    this.ballPool = null

    /** @type {ObjectPool} */
    this.bulletPool = null

    // 统计数据
    this.stats = {
      ballsCreated: 0,
      bulletsShot: 0
    }
  }

  // ==================== 生命周期 ====================

  onInit(data) {
    // 重置统计
    this.stats = { ballsCreated: 0, bulletsShot: 0 }

    if (data?.score) {
      this.emitVue('game:loaded', { score: data.score })
    }
  }

  onPreload() {
    // 资源已在 PreloaderScene 中加载
    // 这里不需要加载任何资源
  }

  onCreate() {
    // 1. 创建游戏世界
    this.createWorld()

    // 2. 创建玩家（使用 Player 实体类）
    this.createPlayer()

    // 3. 创建对象池
    this.createObjectPools()

    // 4. 设置碰撞（会创建 ballGroup 和 bulletGroup）
    this.setupCollisions()

    // 5. 设置输入
    this.setupInput()

    // 6. 创建 UI
    this.createUI()

    // 7. 生成初始小球（在 setupCollisions 之后，确保 ballGroup 已存在）
    this.spawnInitialBalls(5)

    // 通知 Vue 场景就绪
    this.emitVue('scene:created', { scene: this.sceneKey })
  }

  /**
   * 生成初始小球
   */
  spawnInitialBalls(count) {
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(this.relX(0.1), this.relX(0.9))
      const y = Phaser.Math.Between(this.relY(0.1), this.relY(0.4))
      const ball = this.ballPool.get(x, y)
      if (ball) {
        ball.launch()
        this.ballGroup.add(ball)
      }
    }
  }

  onUpdate(time, delta) {
    // 更新玩家
    this.updatePlayer(delta)

    // 更新对象池中的所有对象
    this.ballPool?.update(time, delta)
    this.bulletPool?.update(time, delta)

    // 基于时间的定期任务（替代 frameCount % N）
    // 每秒上报一次统计数据
    if (this.everyMs('report-stats', 1000)) {
      this.reportStats()
    }


  }

  onShutdown() {
    // 清理对象池
    this.ballPool?.destroy()
    this.bulletPool?.destroy()
  }

  // ==================== 创建方法 ====================

  createWorld() {
    // 背景
    this.add.rectangle(this.cx, this.cy, this.gw, this.gh, 0x2d2d44)

    // 平台
    this.platforms = this.physics.add.staticGroup()

    // 地面（全宽铺底）
    const ground = this.platforms.create(this.cx, this.fromBottom(20), 'platform')
    ground.setScale(5, 1).refreshBody()

    // 浮空平台（使用百分比定位，适配任意屏幕比例）
    this.platforms.create(this.relX(0.25), this.relY(0.75), 'platform')
    this.platforms.create(this.relX(0.75), this.relY(0.6), 'platform')
    this.platforms.create(this.relX(0.5), this.relY(0.45), 'platform')
  }

  createPlayer() {
    // 使用 Player 实体类
    this.player = new Player(this, this.relX(0.15), this.relY(0.65), 'player', {
      speed: this.s(250),
      jumpForce: -this.s(400),
      maxJumps: 2  // 允许二段跳
    })

    // 让相机跟随玩家（如果需要）
    // this.cameras.main.startFollow(this.player.sprite)
  }

  createObjectPools() {
    // 球的对象池
    this.ballPool = new ObjectPool(this, Ball, {
      initialSize: 5,
      maxSize: 30,
      texture: 'ball',
      defaultConfig: {
        bounce: 0.8,
        lifeTime: 0  // 0 = 永久存在，不自动消失
      },
      onGet: (ball) => {
        this.stats.ballsCreated++
      }
    })

    // 子弹对象池
    this.bulletPool = new ObjectPool(this, Ball, {
      initialSize: 10,
      maxSize: 50,
      texture: 'bullet',
      defaultConfig: {
        bounce: 0,
        lifeTime: 3000,  // 3秒后消失
        maxSpeed: this.s(800)
      },
      onGet: (bullet) => {
        this.stats.bulletsShot++
      }
    })

  }

  setupCollisions() {
    // 玩家与平台
    this.physics.add.collider(this.player, this.platforms)

    // 使用普通 Group，runChildUpdate: false 因为我们通过对象池自己管理 update
    this.ballGroup = this.add.group({ runChildUpdate: false })
    this.bulletGroup = this.add.group({ runChildUpdate: false })

    // 球与平台碰撞
    this.physics.add.collider(this.ballGroup, this.platforms)
    // 球与球碰撞
    this.physics.add.collider(this.ballGroup, this.ballGroup)

    // 子弹与平台碰撞（碰到后回收）
    this.physics.add.collider(this.bulletGroup, this.platforms, (bullet) => {
      if (bullet.entity) {
        this.bulletPool.release(bullet.entity)
      }
    })

    // 玩家与球重叠
    this.physics.add.overlap(this.player, this.ballGroup, this.onPlayerTouchBall, null, this)
  }

  setupInput() {
    // 点击屏幕向鼠标方向发射子弹
    this.input.on('pointerdown', (pointer) => {
      this.shootBulletToward(pointer.x, pointer.y)
    })
  }

  createUI() {
    const input = this.inputManager

    // 获取按键名称
    const moveKeys = input.getKeyNamesString(this.Actions.MOVE_LEFT) + ' / ' +
      input.getKeyNamesString(this.Actions.MOVE_RIGHT)
    const jumpKeys = input.getKeyNamesString(this.Actions.JUMP)
    const actionKeys = input.getKeyNamesString(this.Actions.ACTION)

    // 帮助文本
    this.add.text(this.s(10), this.s(10), [
      `移动: ${moveKeys}`,
      `跳跃: ${jumpKeys} (支持二段跳)`,
      `射击: ${actionKeys} (向前发射)`,
      `点击屏幕: 向鼠标方向发射子弹`,
      '',
      '演示功能:',
      '- 实体类 (Player, Ball)',
      '- 对象池 (自动复用)',
      '- 初始 5 个红球，黄色子弹',
    ].join('\n'), {
      fontSize: this.fontSize(13),
      fill: '#fff',
      backgroundColor: '#000000aa',
      padding: { x: this.s(10), y: this.s(8) }
    }).setScrollFactor(0).setDepth(100)

    // 统计信息（右上角）
    this.statsText = this.add.text(this.fromRight(10), this.s(10), '', {
      fontSize: this.fontSize(13),
      fill: '#fff',
      backgroundColor: '#000000aa',
      padding: { x: this.s(10), y: this.s(8) }
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100)

    // 纹理展示入口按钮（右下角）
    this.createButton(this.fromRight(10), this.fromBottom(10), '纹理展示 →', () => {
      this.goTo(SCENES.TEXTURE_SHOWCASE)
    })

    this.updateStatsDisplay()
  }

  /**
   * 创建按钮
   */
  createButton(x, y, text, onClick) {
    const button = this.add.text(x, y, text, {
      fontSize: this.fontSize(14),
      fill: '#ffffff',
      backgroundColor: '#0f3460',
      padding: { x: this.s(12), y: this.s(8) },
      fontFamily: 'Arial'
    })
      .setOrigin(1, 1)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0)
      .setDepth(100)

    button.on('pointerover', () => {
      button.setStyle({ backgroundColor: '#e94560' })
    })
    button.on('pointerout', () => {
      button.setStyle({ backgroundColor: '#0f3460' })
    })
    button.on('pointerdown', onClick)

    return button
  }

  // ==================== 更新方法 ====================

  updatePlayer(delta) {
    if (!this.player?.active) return

    const input = this.inputManager

    // 水平移动
    const horizontal = input.getHorizontal()
    this.player.move(horizontal)

    // 跳跃
    if (input.isJustDown(this.Actions.JUMP)) {
      if (this.player.jump()) {
        this.emitVue('player:jump', { jumpCount: this.player.jumpCount })
      }
    }

    // 射击
    if (input.isJustDown(this.Actions.ACTION)) {
      this.shootBullet()
    }

    // 更新玩家实体
    this.player.update(this.time.now, delta)
  }

  // ==================== 游戏逻辑 ====================

  /**
   * 在指定位置生成球
   */
  spawnBallAt(x, y) {
    const ball = this.ballPool.get(x, y)
    if (ball) {
      ball.launch()
      this.ballGroup.add(ball)
      this.emitVue('ball:created', { x, y })
      this.updateStatsDisplay()
    }
  }

  /**
   * 在随机位置生成球
   */
  spawnRandomBall() {
    const x = Phaser.Math.Between(this.relX(0.1), this.relX(0.9))
    const y = Phaser.Math.Between(this.relY(0.05), this.relY(0.2))
    this.spawnBallAt(x, y)
  }

  /**
   * 向指定方向发射子弹（点击屏幕触发）
   */
  shootBulletToward(targetX, targetY) {
    const bullet = this.bulletPool.get(this.player.x, this.player.y)
    if (bullet) {
      bullet.launchToward(targetX, targetY, this.s(600))
      this.bulletGroup.add(bullet)
      this.updateStatsDisplay()
    }
  }

  /**
   * 向玩家朝向发射子弹（按键触发）
   */
  shootBullet() {
    const bullet = this.bulletPool.get(this.player.x, this.player.y)
    if (bullet) {
      const direction = this.player.flipX ? -1 : 1
      bullet.setVelocity(direction * this.s(600), -this.s(100))
      this.bulletGroup.add(bullet)
      this.updateStatsDisplay()
    }
  }

  /**
   * 玩家碰到球的回调
   */
  onPlayerTouchBall(player, ball) {
    ball.setVelocityY(-this.s(200))
    this.shake(50, 0.005)
    this.emitVue('player:touchBall', {})
  }

  // ==================== UI 更新 ====================

  updateStatsDisplay() {
    if (!this.statsText) return

    const ballStats = this.ballPool?.getStats() || {}
    const bulletStats = this.bulletPool?.getStats() || {}

    this.statsText.setText([
      `球池: ${ballStats.active || 0}/${ballStats.total || 0}`,
      `子弹池: ${bulletStats.active || 0}/${bulletStats.total || 0}`,
      `总创建球: ${this.stats.ballsCreated}`,
      `总发射子弹: ${this.stats.bulletsShot}`,
    ].join('\n'))
  }

  /**
   * 定期上报统计（演示 everyMs 用法）
   */
  reportStats() {
    this.updateStatsDisplay()

    // 节流日志（演示 logThrottled 的新用法）
    this.logThrottled('stats:report', {
      balls: this.ballPool?.getStats(),
      bullets: this.bulletPool?.getStats(),
      elapsed: Math.round(this.elapsedTime / 1000) + 's'
    }, 5000)  // 每 5 秒向 Vue 发送一次
  }

  // ==================== Vue 可调用的方法 ====================

  resetScene() {
    this.restart()
  }

  clearBalls() {
    const count = this.ballPool?.activeCount || 0
    this.ballPool?.releaseAll()
    this.ballGroup?.clear(false, false)  // 不销毁，只从组中移除
    this.emitVue('balls:cleared', { count })
    this.updateStatsDisplay()
  }

  addRandomBall() {
    this.spawnRandomBall()
  }

  /**
   * 获取对象池统计（供 Vue 调用）
   */
  getPoolStats() {
    return {
      ball: this.ballPool?.getStats(),
      bullet: this.bulletPool?.getStats()
    }
  }
}
