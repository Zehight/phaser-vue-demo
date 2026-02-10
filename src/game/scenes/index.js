/**
 * scenes/index.js - 场景统一导出和注册
 */

import { registerScene, getAllScenes, validateScenes, SCENES } from '../SceneManager'

// 导入场景
import BootScene from './BootScene'
import PreloaderScene from './PreloaderScene'
import GameScene from './GameScene'

// 注册场景（按启动顺序）
registerScene(BootScene, { key: SCENES.BOOT, order: 0 })
registerScene(PreloaderScene, { key: SCENES.PRELOADER, order: 1 })
registerScene(GameScene, { key: SCENES.GAME_SCENE, order: 2 })
// registerScene(TextureShowcase, { key: SCENES.TEXTURE_SHOWCASE, order: 3 })
// registerScene(ExampleScene, { key: SCENES.EXAMPLE, order: 4 })

// 开发环境下校验是否所有 SCENES 都已注册
if (import.meta.env.DEV) {
  validateScenes()
}

// 导出（SCENES 请直接从 SceneManager 导入，此处不再 re-export）
export const scenes = getAllScenes()
export default scenes
