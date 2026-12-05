import Phaser from 'phaser';
export const C={navy:'#071b36',blue:'#1768c7',bright:'#328df3',red:'#b83b4b',gold:'#ffd94d',white:'#f6f9ff',muted:'#b3c7e7'};
export function label(scene:Phaser.Scene,x:number,y:number,text:string,size=25,color='#ffffff',other:Phaser.Types.GameObjects.Text.TextStyle={}){
 return scene.add.text(x,y,text,{fontFamily:'Arial, sans-serif',fontStyle:'bold',fontSize:`${size}px`,color,align:'center',stroke:'#07182c',strokeThickness:3,...other}).setOrigin(.5);
}
export function button(scene:Phaser.Scene,x:number,y:number,w:number,h:number,text:string,handler:()=>void,color=0x116ad2){
 const shape=scene.add.rectangle(x,y,w,h,color,1).setStrokeStyle(3,0xb9deff).setInteractive({useHandCursor:true});
 const txt=label(scene,x,y,text,24);
 shape.on('pointerdown',()=>handler());
 shape.on('pointerover',()=>shape.setFillStyle(0x368ef0));
 shape.on('pointerout',()=>shape.setFillStyle(color));
 return {shape,txt,setEnabled(enabled:boolean){shape.disableInteractive();shape.setFillStyle(enabled?color:0x384b64);txt.setAlpha(enabled?1:.5);if(enabled)shape.setInteractive({useHandCursor:true});}};
}
export function header(scene:Phaser.Scene){
 scene.add.rectangle(480,32,960,64,0x06172e,.95).setStrokeStyle(2,0x2960ad);
 label(scene,480,32,'PANTHER TAKEDOWN',29,C.white);
}
export function sponsorFooter(scene:Phaser.Scene,y=515){
 label(scene,480,y,'Supported by Lightning Landscaping     •     Created by Sabras Software — Sabras.io',15,'#c0d4f5',{strokeThickness:2});
}
export function safeSound(scene:Phaser.Scene,key:string,volume=.45){try{if(scene.sound.locked)return;scene.sound.play(key,{volume});}catch{/* audio unavailable; game remains fully playable */}}
export function addArena(scene:Phaser.Scene){
 scene.add.image(480,270,'arena').setDisplaySize(960,540);
 scene.add.rectangle(480,484,960,112,0x071528,.94).setStrokeStyle(3,0x376fb9);
}
