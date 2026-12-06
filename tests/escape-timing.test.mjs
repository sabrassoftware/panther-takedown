import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source=fs.readFileSync(new URL('../src/game/MatchScene.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const exports={};
const random={value:0,values:[]};
vm.runInNewContext(compiled,{exports,Math:{random:()=>random.values.length?random.values.shift():random.value},require(name){
 if(name==='phaser')return {default:{Scene:class {},Math:{Between:()=>2000}}};
 if(name==='./Shared')return {safeSound(){},addArena(){},label(){return {};},button(){return {};},C:{gold:'#fff'}};
 if(name==='./rules')return {TAKEDOWN_POINTS:3,ESCAPE_POINTS:1};
 throw new Error(`Unexpected import: ${name}`);
}});
const match=exports.MatchScene.prototype;

function matchAfterTakedown(){
 const callbacks=[];
 const sprite={setPosition(){}};
 const scene={finished:false,busy:false,state:'neutral',threat:false,rival:0,player:0,cooldownUntil:0,
  time:{now:1000,delayedCall(delay,callback){callbacks.push({delay,callback});}},
  pose(){},flashText(){},refresh(){},playerSprite:sprite,opponentSprite:sprite,
  hintLabel:{setText(){}},tweens:{add(){}},setNeutral(){this.state='neutral';}};
 scene.rivalPin=match.rivalPin.bind(scene);
 scene.rivalTakedown=match.rivalTakedown.bind(scene);
 match.startThreat.call(scene);
 scene.time.now=2100;
 callbacks.shift().callback();
 return {scene,callbacks};
}

test('a rival pin occurs 1.4 seconds after the takedown',()=>{
 const {scene,callbacks}=matchAfterTakedown();
 assert.equal(scene.groundUntil,3500);
 scene.time.now=3499;
 match.update.call(scene);
 assert.equal(callbacks.length,0);
 scene.time.now=3500;
 match.update.call(scene);
 assert.equal(scene.busy,true);
 assert.equal(callbacks[0].delay,600);
});

test('an escape started before the deadline completes without a pin',()=>{
 const {scene,callbacks}=matchAfterTakedown();
 random.value=.25;
 scene.time.now=3499;
 match.escape.call(scene);
 scene.time.now=3500;
 match.update.call(scene);
 assert.deepEqual(callbacks.map(({delay})=>delay),[500]);
 callbacks[0].callback();
 assert.equal(scene.state,'neutral');
 assert.equal(scene.player,1);
});

test('an escape at the deadline is too late',()=>{
 const {scene,callbacks}=matchAfterTakedown();
 scene.time.now=3500;
 match.escape.call(scene);
 assert.equal(callbacks.length,0);
 match.update.call(scene);
 assert.equal(callbacks[0].delay,600);
});

test('a failed escape immediately triggers one rival pin without scoring',()=>{
 const {scene,callbacks}=matchAfterTakedown();
 let outcome;
 scene.finish=(pin,result)=>{outcome={pin,result};};
 random.value=.2499;
 scene.time.now=2200;
 match.escape.call(scene);
 assert.equal(scene.busy,true);
 assert.equal(scene.player,0);
 assert.equal(scene.groundUntil,Infinity);
 assert.deepEqual(callbacks.map(({delay})=>delay),[600]);
 scene.time.now=3500;
 match.update.call(scene);
 assert.equal(callbacks.length,1);
 callbacks[0].callback();
 assert.deepEqual(outcome,{pin:true,result:'lose'});
});

function previewAfterTakedown(){
 const callbacks=[];
 const clock={now:1000};
 const canvas={getContext:()=>({}),addEventListener(){}};
 const context=vm.createContext({
  document:{getElementById:()=>canvas},window:{addEventListener(){}},
  Image:class {},Audio:class {play(){return Promise.resolve();}},
  performance:{now:()=>clock.now},requestAnimationFrame(){},
  setTimeout(callback,delay){callbacks.push({callback,delay});}
 });
 vm.runInContext(fs.readFileSync(new URL('../play-now.js',import.meta.url),'utf8'),context);
 vm.runInContext("mode='game';state='neutral';busyUntil=0;threatUntil=999;update(0,1000)",context);
 return {context,callbacks,clock};
}

test('standalone preview permits an escape started before the 1.4-second deadline',()=>{
 const {context,callbacks,clock}=previewAfterTakedown();
 assert.equal(vm.runInContext('groundUntil',context),2400);
 clock.now=2399;
 vm.runInContext("Math.random=()=>.25;act('escape');update(0,2400)",context);
 assert.equal(vm.runInContext('mode',context),'game');
 assert.equal(callbacks[0].delay,520);
 callbacks[0].callback();
 assert.equal(vm.runInContext('state',context),'neutral');
});

test('standalone preview pins at the 1.4-second deadline',()=>{
 const {context,callbacks,clock}=previewAfterTakedown();
 clock.now=2400;
 vm.runInContext("act('escape');update(0,2400)",context);
 assert.equal(callbacks.length,0);
 assert.equal(vm.runInContext('mode',context),'lose');
});

test('standalone failed escape immediately ends in a pin without scoring',()=>{
 const {context,callbacks,clock}=previewAfterTakedown();
 clock.now=1100;
 vm.runInContext("Math.random=()=>.2499;act('escape')",context);
 assert.equal(vm.runInContext('mode',context),'lose');
 assert.equal(vm.runInContext('pin',context),true);
 assert.equal(vm.runInContext('p',context),0);
 assert.equal(callbacks.length,0);
});

test('defending fails 25% of the time',()=>{
 for(const [roll,failed] of [[.2499,true],[.25,false]]){
  random.value=roll;
  const callbacks=[];
  const sprite={setPosition(){}};
  const scene={finished:false,state:'neutral',threat:false,busy:false,rival:0,time:{now:1000,delayedCall(delay,callback){callbacks.push({delay,callback});}},
   playerSprite:sprite,opponentSprite:sprite,pose(){},flashText(){},refresh(){},hintLabel:{setText(){}}};
  scene.rivalTakedown=match.rivalTakedown.bind(scene);
  match.startThreat.call(scene);
  match.defend.call(scene);
  assert.equal(scene.rival,failed?3:0);
  assert.equal(scene.state,failed?'playerBottom':'neutral');
  assert.deepEqual(callbacks.map(({delay})=>delay),failed?[1100]:[1100,750]);
  if(failed){
   callbacks[0].callback();
   assert.equal(scene.rival,3);
  }
 }
});

test('standalone defending fails 25% of the time',()=>{
 for(const [roll,failed] of [[.2499,true],[.25,false]]){
  const {context,callbacks,clock}=previewAfterTakedown();
  clock.now=1100;
  vm.runInContext(`state='neutral';o=0;threatUntil=2000;Math.random=()=>${roll};act('defend')`,context);
  assert.equal(vm.runInContext('o',context),failed?3:0);
  assert.equal(vm.runInContext('state',context),failed?'bottom':'neutral');
  assert.equal(callbacks.length,failed?0:1);
 }
});

test('shots succeed below 65% and are blocked at the threshold',()=>{
 for(const [roll,expected] of [[0.6499,true],[0.65,false]]){
  random.value=roll;
  const callbacks=[];
  const sprite={setPosition(){return this;},setDepth(){return this;}};
  const scene={finished:false,state:'neutral',player:0,time:{now:1000,delayedCall(delay,callback){callbacks.push(callback);}},
   playerSprite:sprite,opponentSprite:sprite,pose(){},refresh(){},flashText(){},hintLabel:{setText(){}},tweens:{add(){}}};
  match.shoot.call(scene);
  callbacks.shift()();
  assert.equal(scene.player,expected?3:0);
  assert.equal(scene.state,expected?'playerTop':'neutral');
 }
});

test('standalone shots use the same success threshold',()=>{
 for(const [roll,expected] of [[0.6499,true],[0.65,false]]){
  const {context,callbacks}=previewAfterTakedown();
  vm.runInContext(`mode='game';state='neutral';busyUntil=0;threatUntil=0;p=0;Math.random=()=>${roll};act('shoot')`,context);
  callbacks.shift().callback();
  assert.equal(vm.runInContext('p',context),expected?3:0);
  assert.equal(vm.runInContext('state',context),expected?'top':'neutral');
 }
});

test('rival can escape a takedown or be pinned',()=>{
 for(const [roll,escaped] of [[0.3999,true],[0.4,false]]){
  random.value=roll;
  const callbacks=[];
  const scene={finished:false,state:'playerTop',rival:0,pinAt:1000,time:{now:1001,delayedCall(delay,callback){callbacks.push({delay,callback});}},
   flashText(){},setNeutral(){this.state='neutral';}};
  match.update.call(scene);
  assert.equal(scene.rival,escaped?1:0);
  assert.equal(scene.state,escaped?'neutral':'playerTop');
  assert.equal(callbacks.length,escaped?0:1);
  if(!escaped)assert.equal(callbacks[0].delay,900);
 }
});

test('standalone rival escapes or is pinned at the same threshold',()=>{
 for(const [roll,escaped] of [[0.3999,true],[0.4,false]]){
  const {context}=previewAfterTakedown();
  vm.runInContext(`mode='game';state='top';pinAt=1000;o=0;Math.random=()=>${roll};update(0,1001)`,context);
  assert.equal(vm.runInContext('o',context),escaped?1:0);
  assert.equal(vm.runInContext('state',context),escaped?'neutral':'top');
  assert.equal(vm.runInContext('mode',context),escaped?'game':'win');
 }
});

test('rival has a 30% chance to attack early at the start',()=>{
 for(const [roll,delay] of [[0.2999,500],[0.3,2400]]){
  random.value=roll;
  const image={setDisplaySize(){return this;}};
  const shape={setStrokeStyle(){return this;}};
  const scene={time:{now:1000,addEvent(){}},add:{rectangle:()=>shape,image:()=>image},input:{keyboard:null},refresh(){}};
  match.create.call(scene);
  assert.equal(scene.nextAttack,1000+delay);
  let attacks=0;
  scene.startThreat=()=>attacks++;
  scene.time.now=1000+delay+1;
  match.update.call(scene);
  assert.equal(attacks,1);
 }
});

test('rival has a 70% chance to attack early after escaping',()=>{
 for(const [roll,delay] of [[0.6999,500],[0.7,2000]]){
  random.values=[0,roll];
  const sprite={setPosition(){},setAngle(){}};
  const scene={finished:false,state:'playerTop',rival:0,pinAt:1000,time:{now:1001},
   playerSprite:sprite,opponentSprite:sprite,pose(){},refresh(){},flashText(){},hintLabel:{setText(){}}};
  scene.setNeutral=match.setNeutral.bind(scene);
  match.update.call(scene);
  assert.equal(scene.state,'neutral');
  assert.equal(scene.rival,1);
  assert.equal(scene.nextAttack,1001+delay);
 }
});

test('standalone uses the same early attack chances',()=>{
 for(const [roll,delay] of [[0.2999,500],[0.3,2200]]){
  const {context}=previewAfterTakedown();
  vm.runInContext(`Math.random=()=>${roll};reset()`,context);
  assert.equal(vm.runInContext('nextAttack',context),1000+delay);
 }
 for(const [roll,delay] of [[0.6999,500],[0.7,2200]]){
  const {context}=previewAfterTakedown();
  vm.runInContext(`mode='game';state='top';pinAt=1000;let rolls=[0,${roll}];Math.random=()=>rolls.shift();update(0,1001)`,context);
  assert.equal(vm.runInContext('nextAttack',context),1001+delay);
 }
});
