/**
 * SceneManager.js - 场景管理器
 * 
 * 自动注册场景，统一管理场景配置
 */

const sceneRegistry = new Map()
const sceneConfigs = new Map()

/**
 * 注册场景
 * @param {Function} SceneClass - 场景类
 * @param {Object} config - 场景配置
 */
export function registerScene(SceneClass, config = {}) {
  const key = config.key || SceneClass.name
  sceneRegistry.set(key, SceneClass)
  sceneConfigs.set(key, {
    key,
    parallel: config.parallel || false,
    order: config.order || 0,
    ...config
  })
}

/**
 * 获取所有注册的场景类（按 order 排序）
 */
export function getAllScenes() {
  return Array.from(sceneRegistry.entries())
    .map(([key, SceneClass]) => ({
      key,
      SceneClass,
      config: sceneConfigs.get(key)
    }))
    .sort((a, b) => a.config.order - b.config.order)
    .map(s => s.SceneClass)
}

/**
 * 获取场景配置
 */
export function getSceneConfig(key) {
  return sceneConfigs.get(key)
}

// 场景 Key 常量（唯一事实来源，所有场景 key 都在此定义）
export const SCENES = {
  BOOT: 'Boot',
  PRELOADER: 'Preloader',
  GAME_SCENE: 'GameScene'
  // TEXTURE_SHOWCASE: 'TextureShowcase',
  // EXAMPLE: 'Example',
}

/**
 * 校验所有 SCENES 中的 key 是否都已注册
 * 可在开发环境下调用，帮助发现遗漏
 */
export function validateScenes() {
  const missing = Object.entries(SCENES)
    .filter(([, value]) => !sceneRegistry.has(value))
    .map(([name, value]) => `${name} (${value})`)
  if (missing.length > 0) {
    console.warn(`[SceneManager] 以下场景已声明但未注册: ${missing.join(', ')}`)
  }
  return missing.length === 0
}

export default {
  registerScene,
  getAllScenes,
  getSceneConfig,
  validateScenes,
  SCENES
}
