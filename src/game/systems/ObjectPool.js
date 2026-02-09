/**
 * ObjectPool.js - 通用对象池
 * 
 * 管理频繁创建/销毁的游戏对象，通过复用减少 GC 压力
 */

export default class ObjectPool {
  /**
   * @param {Phaser.Scene} scene - 所属场景
   * @param {Function} EntityClass - 实体类
   * @param {object} options - 配置选项
   */
  constructor(scene, EntityClass, options = {}) {
    this.scene = scene
    this.EntityClass = EntityClass

    this.options = {
      initialSize: options.initialSize ?? 10,
      maxSize: options.maxSize ?? 100,
      texture: options.texture ?? 'default',
      defaultConfig: options.defaultConfig ?? {},
      autoGrow: options.autoGrow ?? true,
      onGet: options.onGet ?? null,
      onRelease: options.onRelease ?? null,
    }

    this.available = []
    this.active = new Set()
    this.totalCreated = 0

    this.warmUp(this.options.initialSize)
  }

  /**
   * 从池中获取一个对象
   */
  get(x = 0, y = 0, config = {}) {
    let entity = null

    if (this.available.length > 0) {
      entity = this.available.pop()
      entity.reset(x, y)
    } else if (this.options.autoGrow && this.totalCreated < this.options.maxSize) {
      entity = this.createEntity(x, y, config)
    } else {
      console.warn(`ObjectPool: 已达到最大容量 ${this.options.maxSize}`)
      return null
    }

    this.active.add(entity)
    this.options.onGet?.(entity)
    return entity
  }

  /**
   * 释放对象回池
   */
  release(entity) {
    if (!entity) return

    this.active.delete(entity)
    entity.recycle ? entity.recycle() : entity.deactivate()
    this.available.push(entity)
    this.options.onRelease?.(entity)
  }

  /**
   * 释放所有活跃对象
   */
  releaseAll() {
    this.active.forEach(entity => {
      entity.recycle ? entity.recycle() : entity.deactivate()
      this.available.push(entity)
    })
    this.active.clear()
  }

  /**
   * 更新所有活跃对象
   */
  update(time, delta) {
    this.active.forEach(entity => {
      // 自动回收不活跃的对象
      if (!entity.active) {
        this.release(entity)
      }
    })
  }

  createEntity(x, y, config = {}) {
    const mergedConfig = { ...this.options.defaultConfig, ...config }
    const entity = new this.EntityClass(this.scene, x, y, this.options.texture, mergedConfig)
    this.totalCreated++
    return entity
  }

  warmUp(count) {
    for (let i = 0; i < count && this.totalCreated < this.options.maxSize; i++) {
      const entity = this.createEntity(-100, -100)
      entity.deactivate()
      this.available.push(entity)
    }
  }

  get activeCount() {
    return this.active.size
  }

  getStats() {
    return {
      active: this.active.size,
      available: this.available.length,
      total: this.totalCreated,
      maxSize: this.options.maxSize,
    }
  }

  destroy() {
    this.active.forEach(entity => entity.destroy())
    this.available.forEach(entity => entity.destroy())
    this.active.clear()
    this.available = []
    this.totalCreated = 0
  }
}
