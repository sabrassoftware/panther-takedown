import Phaser from 'phaser';
import './style.css';
import { TitleScene } from './game/TitleScene';
import { MatchScene } from './game/MatchScene';
import { ResultScene } from './game/ResultScene';
new Phaser.Game({ type: Phaser.AUTO, parent: 'app', width: 960, height: 540, backgroundColor: '#06132b', scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, render:{pixelArt:false, antialias:true}, scene:[TitleScene,MatchScene,ResultScene], input:{activePointers:3}, audio:{disableWebAudio:false} });
