export type Action = 'shoot'|'defend'|'escape';
export type Position = 'neutral'|'playerTop'|'playerBottom';
export type MatchResult = 'win'|'lose'|'draw';
export const MATCH_SECONDS = 45;
export const TAKEDOWN_POINTS = 3;
export const ESCAPE_POINTS = 1;
export const ATTACK_COOLDOWN_MS = 1100;
export function actionsFor(position:Position, threat:boolean): Record<Action, boolean>{
  return {shoot:position==='neutral'&&!threat,defend:position==='neutral'&&threat,escape:position==='playerBottom'};
}
export function decideWinner(player:number, opponent:number):MatchResult{return player>opponent?'win':player<opponent?'lose':'draw'};
