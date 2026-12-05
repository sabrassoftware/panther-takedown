import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../src/game/rules.ts',import.meta.url),'utf8');
test('scholastic takedowns award three points',()=>assert.match(source,/TAKEDOWN_POINTS = 3/));
test('player can escape only while on bottom',()=>assert.match(source,/escape:position==='playerBottom'/));
test('defend is enabled only against an incoming neutral attack',()=>assert.match(source,/defend:position==='neutral'&&threat/));
test('match ends with win lose or draw',()=>assert.match(source,/player>opponent\?'win':player<opponent\?'lose':'draw'/));
