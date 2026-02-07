/**
 * scenes/index.js - 场景统一导出和注册
 * 
 * 所有场景都在这里注册，config.js 只需要引入这个文件
 * 
 * 添加新场景只需要：
 * 1. import 场景类
 * 2. 调用 registerScene() 注册
 */

import { registerScene, getAllScenes, SCENES } from '../SceneManager'

// ==================== 导入场景 ====================

import MainScene from './MainScene'
import ExampleScene from './ExampleScene'
// import Boot from './Boot'
// import Preloader from './Preloader'
// import MainMenu from './MainMenu'
// import Game from './Game'
// import GameOver from './GameOver'
// import HUD from './HUD'

// ==================== 注册场景 ====================

/**
 * registerScene(SceneClass, config)
 * 
 * config 选项：
 * - key: 场景标识（默认使用类名）
 * - order: 启动顺序（数字越小越先启动）
 * - parallel: 是否是并行场景（如 HUD）
 * - preload: 是否预加载
 */

// 主场景（当前 demo 使用）
// registerScene(MainScene, {
//   key: SCENES.MAIN,
//   order: 0
// })

registerScene(ExampleScene, {
  key: SCENES.EXAMPLE,
  order: 0
})

// ==================== 标准游戏流程示例 ====================
// 取消注释以启用完整游戏流程

// registerScene(Boot, { key: SCENES.BOOT, order: 0 })
// registerScene(Preloader, { key: SCENES.PRELOADER, order: 1 })
// registerScene(MainMenu, { key: SCENES.MAIN_MENU, order: 2 })
// registerScene(Game, { key: SCENES.GAME, order: 3 })
// registerScene(GameOver, { key: SCENES.GAME_OVER, order: 4 })

// UI 并行场景
// registerScene(HUD, { key: SCENES.HUD, parallel: true })

// ==================== 导出 ====================

// 导出所有已注册的场景（供 config.js 使用）
export const scenes = getAllScenes()

// 重新导出场景 key 常量
export { SCENES }

// 默认导出场景数组
export default scenes
