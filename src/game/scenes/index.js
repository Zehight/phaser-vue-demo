/**
 * scenes/index.js - 场景统一导出和注册
 */

import { registerScene, getAllScenes, SCENES } from '../SceneManager'

// 导入场景
import BootScene from './BootScene'
import PreloaderScene from './PreloaderScene'
import ExampleScene from './ExampleScene'
import TextureShowcase from './TextureShowcase'

// 注册场景（按启动顺序）
registerScene(BootScene, { key: SCENES.BOOT, order: 0 })
registerScene(PreloaderScene, { key: SCENES.PRELOADER, order: 1 })
// registerScene(ExampleScene, { key: SCENES.EXAMPLE, order: 2 })
registerScene(TextureShowcase, { key: SCENES.TEXTURE_SHOWCASE, order: 2 })

// 导出
export const scenes = getAllScenes()
export { SCENES }
export default scenes
