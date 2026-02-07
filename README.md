# Phaser 3 + Vue 3 游戏开发框架

这是一个用于学习和开发 Phaser 3 游戏的框架，集成了 Vue 3 + Vite，提供了完善的架构设计。

## 🚀 快速开始

```bash
cd /Users/ragarimi/project/phaser-vue-demo
npm install
npm run dev
```

然后打开浏览器访问 http://localhost:3000

## 📁 项目结构

```
phaser-vue-demo/
├── src/
│   ├── main.js                    # Vue 入口
│   ├── App.vue                    # 主应用组件
│   ├── components/
│   │   ├── PhaserGame.vue         # Phaser 游戏容器（Vue-Phaser 桥接）
│   │   ├── EventLog.vue           # 事件日志面板
│   │   └── ControlPanel.vue       # Vue 控制面板
│   └── game/
│       ├── config.js              # Phaser 配置
│       ├── EventBus.js            # Vue-Phaser 事件通信（增强版）
│       ├── SceneManager.js        # 场景注册管理器
│       ├── input/
│       │   ├── index.js           # 输入系统导出
│       │   ├── InputManager.js    # 输入管理器（动作映射）
│       │   └── defaultBindings.js # 默认键位配置
│       └── scenes/
│           ├── index.js           # 场景注册入口
│           ├── BaseScene.js       # 场景基类（封装通用逻辑）
│           ├── MainScene.js       # 原始示例场景（详细注释版）
│           └── ExampleScene.js    # 新架构示例场景（简洁版）
├── scripts/
│   └── create-scene.cjs           # 场景生成脚本
├── index.html
├── package.json
└── vite.config.js
```

## ✨ 架构特点

### 1. BaseScene 场景基类

继承 `BaseScene` 后只需实现 `onXxx` 钩子方法：

```javascript
import BaseScene from './BaseScene'

export default class MyScene extends BaseScene {
  constructor() {
    super('MyScene')
  }

  onPreload() { /* 加载资源 */ }
  onCreate()  { /* 创建对象 */ }
  onUpdate()  { /* 游戏循环 */ }
}
```

### 2. InputManager 输入管理器

支持动作映射，玩家可自定义按键：

```javascript
onUpdate(time, delta) {
  const input = this.inputManager

  // 获取移动输入（自动支持 WASD + 方向键）
  const horizontal = input.getHorizontal()
  this.player.setVelocityX(horizontal * speed)

  // 检测跳跃（单次触发）
  if (input.isJustDown(this.Actions.JUMP)) {
    this.player.jump()
  }
}
```

### 3. EventBus 事件总线

Vue 和 Phaser 双向通信：

```javascript
// Phaser → Vue
this.emitVue('player:score', { score: 100 })

// Vue → Phaser
this.onVue('command:pause', () => this.scene.pause())
```

### 4. 场景快速生成

```bash
# 创建游戏场景
npm run new-scene GameOver

# 创建 UI 场景（并行场景）
npm run new-scene HUD -- --ui
```

## 🎮 默认键位配置

| 动作 | 默认按键 |
|------|----------|
| 左移 | A / ← |
| 右移 | D / → |
| 上移 | W / ↑ |
| 下移 | S / ↓ |
| 跳跃 | 空格 |
| 攻击 | J / Z |
| 交互 | E / F |
| 暂停 | ESC / P |

键位配置自动保存到 localStorage。

### 自定义按键

```javascript
// 重新绑定
this.inputManager.rebind(this.Actions.JUMP, [KeyCodes.K])

// 重置为默认
this.inputManager.resetToDefault()
```

## 📚 BaseScene 内置方法

### Vue 通信
| 方法 | 说明 |
|------|------|
| `emitVue(type, data)` | 发送事件到 Vue |
| `onVue(event, callback)` | 监听 Vue 事件（自动清理） |

### 场景导航
| 方法 | 说明 |
|------|------|
| `goTo('Scene', data)` | 切换场景 |
| `launchParallel('HUD')` | 启动并行场景 |
| `stopParallel('HUD')` | 停止并行场景 |
| `restart()` | 重启当前场景 |

### 工具方法
| 方法 | 说明 |
|------|------|
| `delay(ms, fn)` | 延迟执行 |
| `interval(ms, fn)` | 循环定时器 |
| `shake()` | 相机震动 |
| `flash()` | 相机闪光 |
| `fade(ms, fn)` | 淡入淡出 |
| `createRectTexture(key, color, w, h)` | 创建矩形纹理 |
| `createCircleTexture(key, color, r)` | 创建圆形纹理 |

## 🎯 添加新场景流程

### 方式一：使用脚本（推荐）

```bash
npm run new-scene MyScene
```

然后在 `src/game/scenes/index.js` 中注册：

```javascript
import MyScene from './MyScene'
registerScene(MyScene, { key: 'MyScene', order: 5 })
```

### 方式二：手动创建

1. 复制 `ExampleScene.js` 并重命名
2. 修改类名和 `super('SceneName')`
3. 在 `scenes/index.js` 中注册

## 🎮 包含的事件示例

### 场景生命周期
- `init` → `preload` → `create` → `update`
- `pause/resume` - 暂停/恢复
- `shutdown/destroy` - 关闭/销毁

### 输入事件
- 键盘：`keydown`、`keyup`、`keydown-KEY`
- 鼠标：`pointermove`、`pointerdown`、`pointerup`、`wheel`
- 拖拽：`dragstart`、`drag`、`dragend`

### 物理事件
- `collider` - 碰撞
- `overlap` - 重叠
- `worldbounds` - 世界边界

### 游戏事件
- `ready` - 游戏就绪
- `blur/focus` - 焦点变化
- `hidden/visible` - 标签页可见性

## 🛠️ 开发命令

```bash
npm run dev        # 启动开发服务器
npm run build      # 构建生产版本
npm run preview    # 预览生产版本
npm run new-scene  # 创建新场景
```

## 📖 学习要点

1. **BaseScene 模式** - 继承基类，专注游戏逻辑
2. **动作映射** - InputManager 统一管理输入，支持自定义按键
3. **EventBus 模式** - Vue 和 Phaser 通过事件总线通信
4. **场景管理** - SceneManager 统一注册和管理场景
5. **物理系统** - Arcade 物理引擎的使用
6. **相机系统** - 震屏、闪光、淡入淡出效果
