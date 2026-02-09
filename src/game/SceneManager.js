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

// 场景 Key 常量
export const SCENES = {
  BOOT: 'Boot',
  PRELOADER: 'Preloader',
  EXAMPLE: 'ExampleScene',
  TEXTURE_SHOWCASE: 'TextureShowcase',
}

export default {
  registerScene,
  getAllScenes,
  getSceneConfig,
  SCENES
}
