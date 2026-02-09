/**
 * defaultBindings.js - 默认键位配置
 * 
 * 定义游戏动作与按键的映射关系
 * 玩家可以自定义这些绑定
 */

import Phaser from 'phaser'

const KeyCodes = Phaser.Input.Keyboard.KeyCodes

/**
 * 动作名称常量
 * 在代码中使用这些常量，避免拼写错误
 */
export const Actions = {
  // 移动
  MOVE_LEFT: 'MOVE_LEFT',
  MOVE_RIGHT: 'MOVE_RIGHT',
  MOVE_UP: 'MOVE_UP',
  MOVE_DOWN: 'MOVE_DOWN',

  // 动作
  JUMP: 'JUMP',
  ACTION: 'ACTION',  // 通用动作键（射击等）

  // 系统
  PAUSE: 'PAUSE',
}

/**
 * 默认键位绑定
 * 每个动作可以绑定多个按键
 */
export const defaultBindings = {
  // 移动 - 支持 WASD 和方向键
  [Actions.MOVE_LEFT]: [KeyCodes.A, KeyCodes.LEFT],
  [Actions.MOVE_RIGHT]: [KeyCodes.D, KeyCodes.RIGHT],
  [Actions.MOVE_UP]: [KeyCodes.W, KeyCodes.UP],
  [Actions.MOVE_DOWN]: [KeyCodes.S, KeyCodes.DOWN],

  // 动作
  [Actions.JUMP]: [KeyCodes.SPACE],
  [Actions.ACTION]: [KeyCodes.J, KeyCodes.Z],

  // 系统
  [Actions.PAUSE]: [KeyCodes.ESC, KeyCodes.P],
}

/**
 * 按键名称映射（用于显示给玩家）
 */
export const keyNames = {
  [KeyCodes.A]: 'A',
  [KeyCodes.B]: 'B',
  [KeyCodes.C]: 'C',
  [KeyCodes.D]: 'D',
  [KeyCodes.E]: 'E',
  [KeyCodes.F]: 'F',
  [KeyCodes.G]: 'G',
  [KeyCodes.H]: 'H',
  [KeyCodes.I]: 'I',
  [KeyCodes.J]: 'J',
  [KeyCodes.K]: 'K',
  [KeyCodes.L]: 'L',
  [KeyCodes.M]: 'M',
  [KeyCodes.N]: 'N',
  [KeyCodes.O]: 'O',
  [KeyCodes.P]: 'P',
  [KeyCodes.Q]: 'Q',
  [KeyCodes.R]: 'R',
  [KeyCodes.S]: 'S',
  [KeyCodes.T]: 'T',
  [KeyCodes.U]: 'U',
  [KeyCodes.V]: 'V',
  [KeyCodes.W]: 'W',
  [KeyCodes.X]: 'X',
  [KeyCodes.Y]: 'Y',
  [KeyCodes.Z]: 'Z',
  [KeyCodes.SPACE]: '空格',
  [KeyCodes.ENTER]: '回车',
  [KeyCodes.ESC]: 'ESC',
  [KeyCodes.SHIFT]: 'Shift',
  [KeyCodes.CTRL]: 'Ctrl',
  [KeyCodes.ALT]: 'Alt',
  [KeyCodes.TAB]: 'Tab',
  [KeyCodes.BACKSPACE]: '退格',
  [KeyCodes.LEFT]: '←',
  [KeyCodes.RIGHT]: '→',
  [KeyCodes.UP]: '↑',
  [KeyCodes.DOWN]: '↓',
}

export default defaultBindings
