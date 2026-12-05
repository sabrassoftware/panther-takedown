import Phaser from 'phaser';
import {button,label,sponsorFooter,header,safeSound} from './Shared';
export class TitleScene extends Phaser.Scene{
 constructor(){super('Title');}
 preload(){this.load.image('arena','assets/art/arena.png');this.load.image('blue-defeat','assets/art/blue-defeat.png');for(const pose of ['neutral','shoot','defend','top','bottom','victory']){this.load.image(`blue-${pose}`,`assets/art/blue-${pose}.png`);this.load.image(`red-${pose}`,`assets/art/red-${pose}.png`);}for(const key of ['whistle','shoot','score','defend','escape'])this.load.audio(key,`assets/audio/${key}.wav`);this.load.audio('victory','assets/audio/cheer-and-applause.mp3');this.load.audio('lose','assets/audio/crowd-disappointment.mp3');}
 create(){
 this.add.image(480,270,'arena').setDisplaySize(960,540);
 this.add.rectangle(480,270,960,540,0x04142c,.67);
 header(this);
 label(this,480,133,'SPRINGBORO WRESTLING',31,'#b7d8ff');
 label(this,480,205,'PANTHER',82,'#ffffff',{stroke:'#0a3473',strokeThickness:9});
 label(this,480,282,'TAKEDOWN',82,'#ffffff',{stroke:'#0a3473',strokeThickness:9});
 label(this,480,344,'LIGHTNING FAST TAKEDOWN!',30,'#ffd94d');
 button(this,480,422,240,58,'▶ PLAY',()=>{safeSound(this,'whistle');this.scene.start('Match');});
 label(this,480,477,'THREE BUTTONS: SHOOT • DEFEND • ESCAPE',17,'#d6e5ff');
 sponsorFooter(this,519);
 this.input.keyboard?.once('keydown',()=>this.scene.start('Match'));
 }
}
