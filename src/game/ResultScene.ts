import Phaser from 'phaser';
import {button,label,sponsorFooter,safeSound,C} from './Shared';
import type {MatchResult} from './rules';
export class ResultScene extends Phaser.Scene{
 constructor(){super('Result');}
 create(data:{result:MatchResult,player:number,opponent:number,pin:boolean}){
 const win=data.result==='win'; this.add.image(480,270,'arena').setDisplaySize(960,540);this.add.rectangle(480,270,960,540,0x04142c,.75);
 if(win){this.add.image(195,260,'blue-victory').setDisplaySize(250,255);if(!data.pin)safeSound(this,'victory');}
 else{this.add.image(195,280,'blue-defeat').setDisplaySize(225,230);safeSound(this,'lose');}
 label(this,620,145,win?'PANTHERS WIN!':data.result==='draw'?'IT’S A TIE!':'TRY AGAIN!',52,win?C.gold:C.white);
 label(this,620,226,win?'LIGHTNING FAST TAKEDOWN!':'BACK TO THE MAT!',26,'#ffffff');
 label(this,620,283,`PANTHERS ${data.player}  —  RIVALS ${data.opponent}${data.pin?'  •  PIN!':''}`,21,C.muted);
 button(this,620,368,290,64,'↻ PLAY AGAIN',()=>this.scene.start('Match'));
 button(this,620,440,230,50,'TITLE',()=>this.scene.start('Title'),0x344b6c);
 sponsorFooter(this,515);
 this.input.keyboard?.once('keydown-ENTER',()=>this.scene.start('Match'));
 }
}
