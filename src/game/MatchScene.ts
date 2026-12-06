import Phaser from 'phaser';
import {addArena,button,label,safeSound,C} from './Shared';
import {MATCH_SECONDS,TAKEDOWN_POINTS,ESCAPE_POINTS,ATTACK_COOLDOWN_MS,actionsFor,decideWinner,type Position,type Action} from './rules';

const RIVAL_ESCAPE_CHANCE = .4;
const PLAYER_ESCAPE_FAILURE_CHANCE = .25;
const PLAYER_DEFEND_FAILURE_CHANCE = .25;
const RIVAL_QUICK_OPENING_CHANCE = .3;
const RIVAL_QUICK_AFTER_ESCAPE_CHANCE = .7;
const RIVAL_QUICK_ATTACK_DELAY_MS = 500;
function rivalAttackDelay(quickChance:number,normalDelay:number){return Math.random()<quickChance?RIVAL_QUICK_ATTACK_DELAY_MS:normalDelay;}
type Flash = Phaser.GameObjects.Text | undefined;
export class MatchScene extends Phaser.Scene{
 private state:Position='neutral';private player=0;private rival=0;private remaining=MATCH_SECONDS;private busy=false;private threat=false;private nextAttack=0;private cooldownUntil=0;private groundUntil=0;private pinAt=0;private defenseReady=false;private playerSprite!:Phaser.GameObjects.Image;private opponentSprite!:Phaser.GameObjects.Image;
 private scoreLabel!:Phaser.GameObjects.Text;private timeLabel!:Phaser.GameObjects.Text;private hintLabel!:Phaser.GameObjects.Text;private buttons!:Record<Action,ReturnType<typeof button>>;private flash?:Flash;private keys!:Record<Action,Phaser.Input.Keyboard.Key>;private finished=false;
 constructor(){super('Match');}
 create(){
 this.state='neutral';this.player=0;this.rival=0;this.remaining=MATCH_SECONDS;this.busy=false;this.threat=false;this.finished=false;this.cooldownUntil=0;this.groundUntil=0;this.pinAt=0;this.nextAttack=this.time.now+rivalAttackDelay(RIVAL_QUICK_OPENING_CHANCE,2400);
 addArena(this);
 this.add.rectangle(480,42,960,84,0x06172e,.95).setStrokeStyle(2,0x3067b7);
 label(this,150,23,'PANTHERS',19,'#a9d4ff');label(this,810,23,'RIVALS',19,'#ffadb2');
 this.scoreLabel=label(this,480,44,'0  —  0',34,C.white);
 this.timeLabel=label(this,480,76,'0:45',20,C.gold);
 this.playerSprite=this.add.image(328,310,'blue-neutral').setDisplaySize(230,230);
 this.opponentSprite=this.add.image(638,310,'red-neutral').setDisplaySize(230,230);
 this.hintLabel=label(this,480,120,'Watch the rival. Time your shot!',23,C.gold);
 this.buttons={shoot:button(this,192,482,240,67,'↓  SHOOT',()=>this.action('shoot')),defend:button(this,480,482,240,67,'↑  DEFEND',()=>this.action('defend')),escape:button(this,768,482,240,67,'→  ESCAPE',()=>this.action('escape'))};
 if(this.input.keyboard){this.keys={shoot:this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),defend:this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),escape:this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT)};this.input.keyboard.on('keydown-DOWN',()=>this.action('shoot'));this.input.keyboard.on('keydown-UP',()=>this.action('defend'));this.input.keyboard.on('keydown-RIGHT',()=>this.action('escape'));}
 this.refresh();safeSound(this,'whistle',.3);
 this.time.addEvent({delay:1000,loop:true,callback:()=>{if(this.finished)return;this.remaining=Math.max(0,this.remaining-1);this.timeLabel.setText(`0:${String(this.remaining).padStart(2,'0')}`);if(!this.remaining)this.finish();}});
 }
 private pose(player:string,opponent:string){this.playerSprite.setTexture('blue-'+player);this.opponentSprite.setTexture('red-'+opponent);}
 private flashText(message:string,color=C.gold){this.flash?.destroy();this.flash=label(this,480,190,message,39,color);this.tweens.add({targets:this.flash,y:155,alpha:0,delay:420,duration:750,onComplete:()=>{this.flash?.destroy();this.flash=undefined;}});}
 private refresh(){this.scoreLabel.setText(`${this.player}  —  ${this.rival}`);const enabled=actionsFor(this.state,this.threat);(['shoot','defend','escape'] as Action[]).forEach(a=>this.buttons[a].setEnabled(enabled[a]&&!this.busy&&!this.finished));}
 private setNeutral(afterRivalEscape=false){if(this.finished)return;this.state='neutral';this.busy=false;this.threat=false;this.defenseReady=false;this.pose('neutral','neutral');this.playerSprite.setPosition(328,310);this.opponentSprite.setPosition(638,310);this.playerSprite.setAngle(0);this.opponentSprite.setAngle(0);this.hintLabel.setText('Tap SHOOT to attack. DEFEND when warned.');this.cooldownUntil=this.time.now+500;const normalDelay=Phaser.Math.Between(1800,3100);this.nextAttack=this.time.now+(afterRivalEscape?rivalAttackDelay(RIVAL_QUICK_AFTER_ESCAPE_CHANCE,normalDelay):normalDelay);this.refresh();}
 private action(a:Action){if(this.finished||this.busy||!actionsFor(this.state,this.threat)[a])return;
 if(a==='shoot'&&this.time.now>=this.cooldownUntil){this.shoot();}
 else if(a==='defend'&&this.threat){this.defend();}
 else if(a==='escape'){this.escape();}}
 private shoot(){this.busy=true;this.pose('shoot','neutral');this.hintLabel.setText('SHOOT!');this.refresh();safeSound(this,'shoot');this.tweens.add({targets:this.playerSprite,x:456,duration:300,ease:'Cubic.easeOut'});
 this.time.delayedCall(390,()=>{if(this.finished)return;const success=Math.random()<.65; if(success){this.player+=TAKEDOWN_POINTS;this.state='playerTop';this.pose('top','bottom');this.playerSprite.setPosition(494,331);this.opponentSprite.setPosition(568,353);this.playerSprite.setDepth(4);this.opponentSprite.setDepth(3);this.flashText('TAKEDOWN! +3');safeSound(this,'score');this.hintLabel.setText('YOU HAVE CONTROL!');this.busy=true;this.refresh();this.groundUntil=this.time.now+2100;this.pinAt=this.time.now+900;}else{this.flashText('SHOT BLOCKED!','#f6d5d5');safeSound(this,'defend');this.time.delayedCall(620,()=>this.setNeutral());}});
 }
 private startThreat(){if(this.finished||this.busy||this.state!=='neutral'||this.threat)return;this.threat=true;this.defenseReady=false;this.nextAttack=this.time.now+99999;this.pose('neutral','shoot');this.hintLabel.setText('RIVAL SHOOTS! TAP DEFEND!');this.flashText('DEFEND!',C.gold);this.refresh();this.time.delayedCall(1100,()=>{if(this.finished||!this.threat)return;this.rivalTakedown();});}
 private rivalTakedown(){this.threat=false;this.busy=true;this.pose('bottom','top');this.playerSprite.setPosition(389,350);this.opponentSprite.setPosition(470,325);this.rival+=TAKEDOWN_POINTS;this.state='playerBottom';this.flashText('RIVAL TAKEDOWN! +3','#ff9da7');safeSound(this,'score');this.groundUntil=this.time.now+1400;this.hintLabel.setText('TAP ESCAPE TO GET FREE!');this.busy=false;this.refresh();}
 private defend(){if(Math.random()<PLAYER_DEFEND_FAILURE_CHANCE){this.rivalTakedown();return;}this.threat=false;this.busy=true;this.pose('defend','shoot');this.flashText('SPRAWL!','#9be2ff');safeSound(this,'defend');this.playerSprite.setPosition(439,317);this.opponentSprite.setPosition(536,330);this.refresh();this.time.delayedCall(750,()=>this.setNeutral());}
 private escape(){if(this.time.now<this.cooldownUntil||this.time.now>=this.groundUntil)return;if(Math.random()<PLAYER_ESCAPE_FAILURE_CHANCE){this.rivalPin();return;}this.groundUntil=Number.POSITIVE_INFINITY;this.busy=true;this.pose('bottom','top');this.hintLabel.setText('STAND UP!');this.refresh();safeSound(this,'escape');this.tweens.add({targets:this.playerSprite,x:315,y:300,duration:430});this.time.delayedCall(500,()=>{if(this.finished)return;this.player+=ESCAPE_POINTS;this.flashText('ESCAPE! +1');safeSound(this,'score');this.setNeutral();});}
 private rivalPin(){this.busy=true;this.groundUntil=Number.POSITIVE_INFINITY;this.refresh();this.flashText('RIVAL PIN!','#ffb6b6');this.time.delayedCall(600,()=>this.finish(true,'lose'));}
 private finish(pin=false,winner?:'win'|'lose'){if(this.finished)return;this.finished=true;this.scene.start('Result',{result:winner??decideWinner(this.player,this.rival),player:this.player,opponent:this.rival,pin});}
 update(){if(this.finished)return;
 if(this.state==='neutral'&&!this.busy&&!this.threat&&this.time.now>this.nextAttack)this.startThreat();
 if(this.state==='playerTop'&&this.time.now>this.pinAt){this.pinAt=Number.POSITIVE_INFINITY;if(Math.random()<RIVAL_ESCAPE_CHANCE){this.rival+=ESCAPE_POINTS;this.flashText('RIVAL ESCAPE! +1','#ff9da7');safeSound(this,'escape');this.setNeutral(true);}else{this.flashText('PIN! PANTHERS WIN!');safeSound(this,'victory');this.time.delayedCall(900,()=>this.finish(true,'win'));}}
 if(this.state==='playerBottom'&&this.time.now>=this.groundUntil)this.rivalPin();
 }
}
