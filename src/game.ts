export const START_TIME = 30_000;
export const MAX_TIME = 60_000;
export const WRONG_TIME = 5_000;
export const LEVEL_STEP = 10;
export type Question = { prompt: string; answer: number; choices: number[]; topic: string };
export type RecordScores = { best: number; last: number; bestInitials?: string; lastInitials?: string };
export const EMPTY_SCORES: RecordScores = {best:0,last:0};
export function levelOf(correct: number) { return Math.floor(correct / LEVEL_STEP) + 1; }
export function multiplier(combo: number) { return combo >= 30 ? 10 : combo >= 20 ? 5 : combo >= 15 ? 4 : combo >= 10 ? 3 : combo >= 5 ? 2 : 1; }
export function timeReward(level: number) { return level <= 20 ? 3000 : level <= 35 ? 4500 : 6000; }
export function adjustTime(remaining: number, right: boolean, level:number) {return Math.min(MAX_TIME, Math.max(0, remaining + (right ? timeReward(level) : -WRONG_TIME))); }
export function scoreFor(level: number, combo: number) {return (100 + (level - 1) * 20) * multiplier(combo);}
export function normalizeInitials(value: string) { return value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3); }
export function validInitials(value: unknown): value is string { return typeof value==='string' && /^[A-Z]{3}$/.test(value); }
export function mergeScore(scores: RecordScores, current: number): RecordScores {
  const next:RecordScores={best:Math.max(scores.best,current),last:current};
  if(current<=scores.best && validInitials(scores.bestInitials)) next.bestInitials=scores.bestInitials;
  return next;
}
export function nameScore(scores: RecordScores, initials: string): RecordScores {
  if(!validInitials(initials)) return scores;
  const next={...scores,lastInitials:initials};
  if(next.last>0 && next.last===next.best && !validInitials(next.bestInitials)) next.bestInitials=initials;
  return next;
}
export function generateQuestion(level: number, rng: () => number = Math.random): Question {
  const rand = (min:number,max:number) => min + Math.floor(rng() * (max-min+1));
  const unlocked = level <= 5 ? 0 : level <= 10 ? 1 : level <= 15 ? 2 : level <= 20 ? 3 : level <= 25 ? 4 : level <= 30 ? 5 : level <= 35 ? 7 : level <= 40 ? 8 : level <= 45 ? 9 : level <= 50 ? 10 : 11;
  const kind = unlocked && rng() < .72 ? (unlocked===7?rand(6,7):unlocked) : rand(0,unlocked);
  const scale = Math.min(150, 8+level*2);
  let a=rand(1,scale), b=rand(1,scale), c=rand(2,Math.min(15,3+level)), answer=0, prompt='',topic='';
  switch(kind) {
    case 0: answer=a+b;prompt=`${a} + ${b} = ?`;topic='Adição';break;
    case 1: if(a<b) [a,b]=[b,a];answer=a-b;prompt=`${a} − ${b} = ?`;topic='Subtração';break;
    case 2: a=rand(2,Math.min(25,5+level));b=rand(2,12);answer=a*b;prompt=`${a} × ${b} = ?`;topic='Multiplicação';break;
    case 3: answer=rand(2,24);prompt=`${answer*c} ÷ ${c} = ?`;topic='Divisão';break;
    case 4: a=rand(1,30);b=rand(2,12);answer=a+b*c;prompt=`${a} + ${b} × ${c} = ?`;topic='Operações combinadas';break;
    case 5: a=rand(2,12);b=rand(2,3);answer=a**b;prompt=`${a}${b===2?'²':'³'} = ?`;topic='Potenciação';break;
    case 6: a=rand(2,15);b=rand(2,9);answer=a;prompt=`1/${b} de ${a*b} = ?`;topic='Frações';break;
    case 7: answer=rand(2,25);prompt=`√${answer**2} = ?`;topic='Radiciação';break;
    case 8: a=rand(2,24);b=rand(2,15);answer=(a+b)*c;prompt=`(${a} + ${b}) × ${c} = ?`;topic='Expressões';break;
    case 9: answer=rand(1,18);a=rand(2,12);b=rand(1,30);prompt=`${a}x + ${b} = ${a*answer+b}`;topic='Equação de 1º grau · ache x';break;
    case 10: answer=rand(2,15);a=rand(1,20);prompt=`x² + ${a} = ${answer**2+a}`;topic='Equação de 2º grau · x > 0';break;
    default: answer=rand(2,15);a=rand(2,9);b=rand(1,20);prompt=`f(x) = ${a}x + ${b}; f(${answer}) = ?`;answer=a*answer+b;topic='Funções';
  }
  const choices=[answer];
  for(let i=0; choices.length<4; i++){
    const range=Math.max(4,Math.ceil(Math.abs(answer)*.15));
    let wrong=answer+(rng()<.5?-1:1)*rand(1,range);
    if(i>20) wrong=answer+i;
    if(!choices.includes(wrong)) choices.push(wrong);
  }
  for(let i=3;i>0;i--){const j=rand(0,i); [choices[i],choices[j]]=[choices[j],choices[i]];}
  return {prompt,answer,choices,topic};
}
