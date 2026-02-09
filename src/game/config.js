/**
 * config.js - Phaser 游戏配置
 */

import Phaser from 'phaser'
import scenes from './scenes'

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#2d2d44',

  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 300 },
      debug: true,
      debugShowBody: true,
      debugShowStaticBody: true,
      debugShowVelocity: true
    }
  },

  scene: scenes,

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  input: {
    keyboard: true,
    mouse: true,
    touch: true,
    gamepad: false
  },

  audio: {
    disableWebAudio: false
  },

  render: {
    antialias: true,
    pixelArt: false,
    transparent: false
  },

  fps: {
    target: 60,
    forceSetTimeOut: false
  }
}

export default config
