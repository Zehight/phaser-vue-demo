/**
 * SceneManager.js - 场景管理器
 * 
 * 功能：
 * 1. 自动注册场景
 * 2. 统一管理场景配置
 * 3. 提供场景导航辅助
 */

// 场景注册表
const sceneRegistry = new Map()

// 场景配置
const sceneConfigs = new Map()

/**
 * 注册场景
 * @param {typeof import('./scenes/BaseScene').default} SceneClass - 场景类
 * @param {Object} config - 场景配置
 */
export function registerScene(SceneClass, config = {}) {
  const key = config.key || SceneClass.name
  sceneRegistry.set(key, SceneClass)
  sceneConfigs.set(key, {
    key,
    preload: config.preload || false,  // 是否预加载场景
    parallel: config.parallel || false, // 是否是并行场景（如 UI）
    order: config.order || 0,           // 启动顺序
    ...config
  })
}

/**
 * 获取所有注册的场景类（按 order 排序）
 * @returns {Array} 场景类数组
 */
export function getAllScenes() {
  const scenes = Array.from(sceneRegistry.entries())
    .map(([key, SceneClass]) => ({
      key,
      SceneClass,
      config: sceneConfigs.get(key)
    }))
    .sort((a, b) => a.config.order - b.config.order)

  return scenes.map(s => s.SceneClass)
}

/**
 * 获取场景配置
 * @param {string} key - 场景 key
 */
export function getSceneConfig(key) {
  return sceneConfigs.get(key)
}

/**
 * 获取所有场景 key
 */
export function getSceneKeys() {
  return Array.from(sceneRegistry.keys())
}

/**
 * 检查场景是否已注册
 */
export function hasScene(key) {
  return sceneRegistry.has(key)
}

// ==================== 场景 Key 常量 ====================
// 统一管理场景 key，避免硬编码字符串

export const SCENES = {
  // 核心场景
  BOOT: 'Boot',
  PRELOADER: 'Preloader',
  MAIN_MENU: 'MainMenu',
  GAME: 'Game',
  GAME_OVER: 'GameOver',

  // UI 场景（并行）
  HUD: 'HUD',
  PAUSE_MENU: 'PauseMenu',

  // 示例场景
  MAIN: 'MainScene',
}

export default {
  registerScene,
  getAllScenes,
  getSceneConfig,
  getSceneKeys,
  hasScene,
  SCENES
}
