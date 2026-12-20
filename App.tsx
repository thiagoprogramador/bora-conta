import React, {useEffect, useRef, useState} from 'react';
import {Animated, AppState, BackHandler, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import {adjustTime,EMPTY_SCORES,generateQuestion,levelOf,LEVEL_STEP,MAX_TIME,mergeScore,multiplier,nameScore,normalizeInitials,scoreFor,START_TIME,timeReward,WRONG_TIME,validInitials, type Question, type RecordScores} from './src/game';

import {PRIVACY_UPDATED,privacySections} from './src/privacy';

const C={bg:'#0B1020',panel:'#151D32',tile:'#1B263F',border:'#303C57',white:'#F4F7FF',muted:'#A0ADC6',mint:'#38F5A7',violet:'#8F75FF',red:'#FF5875',gold:'#FFC66B'};
const KEY='@mathclimb/scores/v1';
type Screen='home'|'help'|'records'|'privacy'|'play'|'over';
type Round={score:number; correct:number; combo:number; deadline:number; q:Question};
const newRound=():Round=>({score:0,correct:0,combo:0,deadline:Date.now()+START_TIME,q:generateQuestion(1)});
const format=(n:number)=>n.toLocaleString('pt-BR');

function Brand({small=false}:{small?:boolean}){
  return <Image source={require('./assets/logo.png')} accessibilityLabel="Bora Conta!" resizeMode="contain" style={{width:small?154:218,height:small?51:72}}/>;
}
function Action({title,onPress,secondary=false}:{title:string;onPress:()=>void;secondary?:boolean}) {return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[s.action,secondary&&s.secondary,pressed&&{opacity:.82,transform:[{scale:.98}]}]}><Text style={[s.actionText,secondary&&{color:C.white}]}>{title}</Text></Pressable>;}


const stages = [
  {first:1,last:5,topic:'Adição',symbol:'+'},
  {first:6,last:10,topic:'Subtração',symbol:'−'},
  {first:11,last:15,topic:'Multiplicação',symbol:'×'},
  {first:16,last:20,topic:'Divisão exata',symbol:'÷'},
  {first:21,last:25,topic:'Operações combinadas',symbol:'±'},
  {first:26,last:30,topic:'Potenciação',symbol:'x²'},
  {first:31,last:35,topic:'Frações e raízes',symbol:'√'},
  {first:36,last:40,topic:'Expressões numéricas',symbol:'( )'},
  {first:41,last:45,topic:'Equações de 1º grau',symbol:'x'},
  {first:46,last:50,topic:'Equações de 2º grau',symbol:'x²'},
  {first:51,last:null,topic:'Funções',symbol:'f(x)'},
];

function HowToPlay({onBack}:{onBack:()=>void}){
  const rules = [
    {value:`${START_TIME/1000}s`,title:'Contra o relógio',description:`Comece com ${START_TIME/1000} segundos. O limite é ${MAX_TIME/1000}s e o tempo continua correndo mesmo fora do app. Quando zerar, a partida acaba.`,color:C.white},
    {value:`+${timeReward(1)/1000}s`,title:'Acerte a resposta',description:`Escolha uma das quatro opções. Ganhe pontos e tempo: +${timeReward(1)/1000}s até o nível 20, +4,5s do 21 ao 35 e +${timeReward(36)/1000}s a partir do 36.`,color:C.mint},
    {value:`−${WRONG_TIME/1000}s`,title:'Evite os erros',description:'Uma resposta errada desconta tempo, zera o combo e não dá pontos. Os acertos acumulados permanecem.',color:C.red},
    {value:`${LEVEL_STEP}`,title:'Suba de nível',description:`A cada ${LEVEL_STEP} acertos na mesma partida, avance um nível. Não precisam ser consecutivos.`,color:C.violet},
  ];
  return <>
    <View style={s.top}>
      <Brand small/>
      <Pressable accessibilityRole="button" accessibilityLabel="Voltar ao início" onPress={onBack} style={({pressed})=>[s.helpBack,pressed&&{opacity:.72}]}><Text style={s.helpBackText}>‹ Voltar</Text></Pressable>
    </View>
    <ScrollView style={s.helpScroll} contentContainerStyle={s.helpContent} showsVerticalScrollIndicator>
      <Text accessibilityRole="header" style={s.helpTitle}>Como jogar</Text>
      <Text style={s.helpDescription}>Acerte, ganhe tempo e avance até os desafios mais difíceis.</Text>
      <View style={s.helpPanel}>{rules.map(rule=><View key={rule.title} style={s.helpRule}>
        <View style={s.ruleBadge}><Text style={[s.ruleValue,{color:rule.color}]}>{rule.value}</Text></View>
        <View style={s.ruleBody}><Text style={s.ruleTitle}>{rule.title}</Text><Text style={s.helpDescription}>{rule.description}</Text></View>
      </View>)}</View>
      <Text accessibilityRole="header" style={s.helpSection}>Pontuação e combo</Text>
      <Text style={s.helpDescription}>O acerto vale {scoreFor(1,1)} pontos no primeiro nível e cresce {scoreFor(2,1)-scoreFor(1,1)} pontos por nível, antes do multiplicador. Acerte em sequência para ganhar ainda mais.</Text>
      <View style={s.comboGrid}>{[0,5,10,15,20,30].map((count,i,steps)=><View key={count} style={s.comboCell}>
        <Text style={s.comboValue}>×{multiplier(count)}</Text><Text style={s.comboCaption}>{steps[i+1]===undefined?`${count}+`:`${count}–${steps[i+1]-1}`} seguidos</Text>
      </View>)}</View>
      <Text accessibilityRole="header" style={s.helpSection}>Progressão dos níveis</Text>
      <Text style={s.helpDescription}>Novas operações entram no jogo a cada etapa, sem excluir as anteriores. O número de acertos abaixo é o total necessário na mesma partida.</Text>
      <View style={s.helpPanel}>{stages.map((stage,i)=><View key={stage.first} style={[s.stageRow,i>0&&s.stageDivider]}>
        <View style={s.stageIcon}><Text style={s.stageSymbol}>{stage.symbol}</Text></View>
        <View style={s.ruleBody}><Text style={s.ruleTitle}>{stage.topic}</Text><Text style={s.helpDescription}>{stage.first===1?'Desde o início':`${(stage.first-1)*LEVEL_STEP} acertos`}</Text></View>
        <View style={s.stageRange}><Text style={s.stageLabel}>NÍVEIS</Text><Text style={s.stageNumber}>{stage.last===null?`${stage.first}+`:`${stage.first}–${stage.last}`}</Text></View>
      </View>)}</View>
      <Text style={s.helpDescription}>Cada nova partida começa do zero. Seu último resultado e recorde pessoal ficam salvos no aparelho.</Text>
      <Action secondary title="VOLTAR AO INÍCIO" onPress={onBack}/>
    </ScrollView>
  </>;
}

function Records({scores,ready,onBack}:{scores:RecordScores;ready:boolean;onBack:()=>void}){
  return <>
    <View style={s.top}>
      <Brand small/>
      <Pressable accessibilityRole="button" accessibilityLabel="Voltar ao início" onPress={onBack} style={({pressed})=>[s.helpBack,pressed&&{opacity:.72}]}><Text style={s.helpBackText}>‹ Voltar</Text></Pressable>
    </View>
    <ScrollView style={s.helpScroll} contentContainerStyle={s.helpContent}>
      <Text accessibilityRole="header" style={s.helpTitle}>Recordes</Text>
      <Text style={s.helpDescription}>Seu placar neste aparelho.</Text>
      {ready?<>
        <View style={[s.recordCard,s.recordHighlight]}>
          <View style={s.recordHeader}>
            <Text style={[s.label,{color:C.gold}]}>MELHOR PONTUAÇÃO</Text>
            <Text style={s.recordStar} accessibilityElementsHidden importantForAccessibility="no">★</Text>
          </View>
          <Text style={s.recordPoints}>{format(scores.best)} <Text style={s.recordUnit}>pts</Text></Text>
          <Text style={s.recordName}>{scores.bestInitials??(scores.best===0?'Ainda sem recorde':'Sem assinatura')}</Text>
        </View>
        <View style={s.recordCard}>
          <Text style={s.label}>ÚLTIMA PONTUAÇÃO</Text>
          <Text style={[s.recordPoints,{color:C.white}]}>{format(scores.last)} <Text style={s.recordUnit}>pts</Text></Text>
          <Text style={s.recordName}>{scores.lastInitials??'Sem assinatura'}</Text>
        </View>
      </>:<Text style={s.helpDescription} accessibilityLiveRegion="polite">Carregando pontuações…</Text>}
      <Action secondary title="VOLTAR AO INÍCIO" onPress={onBack}/>
    </ScrollView>
  </>;
}

function Privacy({onBack}:{onBack:()=>void}){
  return <>
    <View style={s.top}>
      <Brand small/>
      <Pressable accessibilityRole="button" accessibilityLabel="Voltar ao início" onPress={onBack} style={({pressed})=>[s.helpBack,pressed&&{opacity:.72}]}><Text style={s.helpBackText}>‹ Voltar</Text></Pressable>
    </View>
    <ScrollView style={s.helpScroll} contentContainerStyle={s.helpContent}>
      <Text accessibilityRole="header" style={s.helpTitle}>Política de Privacidade</Text>
      <Text style={s.helpDescription}>Atualizada em {PRIVACY_UPDATED}</Text>
      {privacySections.map(section=><View key={section.title} style={s.privacySection}>
        <Text accessibilityRole="header" style={s.helpSection}>{section.title}</Text>
        {section.paragraphs.map(paragraph=><Text selectable key={paragraph} style={s.helpDescription}>{paragraph}</Text>)}
      </View>)}
      <Action secondary title="VOLTAR AO INÍCIO" onPress={onBack}/>
    </ScrollView>
  </>;
}

function Arcade(){
  const [screen,setScreen]=useState<Screen>('home'), [scores,setScores]=useState<RecordScores>(EMPTY_SCORES),[ready,setReady]=useState(false),[round,setRound]=useState<Round>(()=>newRound()),[time,setTime]=useState(START_TIME),[feedback,setFeedback]=useState<{right:boolean;message:string}|null>(null),[selected,setSelected]=useState<number|null>(null),[initials,setInitials]=useState(''),[initialsSaved,setInitialsSaved]=useState(false);
  const roundRef=useRef(round),screenRef=useRef<Screen>('home'),scoresRef=useRef(scores),lock=useRef(false),pending=useRef<ReturnType<typeof setTimeout>|null>(null),writes=useRef(Promise.resolve()),shake=useRef(new Animated.Value(0)).current;
  const {width,height}=useWindowDimensions();
  useEffect(()=>{let active=true; AsyncStorage.getItem(KEY).then(raw=>{if(active&&raw){const p=JSON.parse(raw); if(Number.isFinite(p.best)&&Number.isFinite(p.last)&&p.best>=0&&p.last>=0){const clean:RecordScores={best:p.best,last:p.last};if(validInitials(p.bestInitials))clean.bestInitials=p.bestInitials;if(validInitials(p.lastInitials))clean.lastInitials=p.lastInitials;scoresRef.current=clean;setScores(clean);}}}).catch(()=>{}).finally(()=>{if(active)setReady(true)});return()=>{active=false;if(pending.current)clearTimeout(pending.current)};},[]);
  function persistScores(next:RecordScores){scoresRef.current=next;setScores(next);writes.current=writes.current.catch(()=>{}).then(()=>AsyncStorage.setItem(KEY,JSON.stringify(next))).catch(()=>{});}
  function persist(current:number){persistScores(mergeScore(scoresRef.current,current));}
  function saveInitials(){if(screenRef.current!=='over'||!validInitials(initials))return;persistScores(nameScore(scoresRef.current,initials));setInitialsSaved(true);}
  function go(target:Screen){screenRef.current=target;setScreen(target);}
  useEffect(()=>{if((screen!=='help'&&screen!=='records'&&screen!=='privacy')||Platform.OS!=='android')return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{go('home');return true;});return()=>sub.remove();},[screen]);
  function finish(){if(screenRef.current!=='play')return;if(pending.current)clearTimeout(pending.current);pending.current=null;lock.current=true;setTime(0);persist(roundRef.current.score);go('over');}
  function tick(){if(screenRef.current!=='play')return;const left=Math.max(0,roundRef.current.deadline-Date.now());setTime(left);if(left===0)finish();}
  useEffect(()=>{const id=setInterval(tick,80);const sub=AppState.addEventListener('change',state=>{if(state==='active')tick();});return()=>{clearInterval(id);sub.remove();};},[]);
  function start(){if(!ready||screenRef.current==='play')return;if(pending.current)clearTimeout(pending.current);const next=newRound();roundRef.current=next;setRound(next);setTime(START_TIME);setFeedback(null);setSelected(null);setInitials('');setInitialsSaved(false);lock.current=false;persist(0);go('play');}
  function answer(value:number){if(lock.current||screenRef.current!=='play')return;const old=roundRef.current;const remaining=old.deadline-Date.now();if(remaining<=0){finish();return;}lock.current=true;const right=value===old.q.answer;const level=levelOf(old.correct);const combo=right?old.combo+1:0;const correct=old.correct+Number(right);const next={...old,correct,combo,score:old.score+(right?scoreFor(level,combo):0),deadline:Date.now()+adjustTime(remaining,right,level)}; roundRef.current=next;setRound(next);setSelected(value);setFeedback({right,message:right?(levelOf(correct)>level?'NÍVEL '+levelOf(correct)+'!':'ACERTOU! +'+timeReward(level)/1000+'s'):'ERROU! −5s'});
    if(right) persist(next.score);
    if(Platform.OS!=='web')Haptics.notificationAsync(right?Haptics.NotificationFeedbackType.Success:Haptics.NotificationFeedbackType.Error).catch(()=>{});
    if(!right)Animated.sequence([Animated.timing(shake,{toValue:7,duration:45,useNativeDriver:true}),Animated.timing(shake,{toValue:-7,duration:70,useNativeDriver:true}),Animated.timing(shake,{toValue:0,duration:45,useNativeDriver:true})]).start();
    tick();if(screenRef.current!=='play')return;
    pending.current=setTimeout(()=>{if(screenRef.current!=='play')return;const q=generateQuestion(levelOf(roundRef.current.correct));const n={...roundRef.current,q};roundRef.current=n;setRound(n);setSelected(null);setFeedback(null);lock.current=false;pending.current=null;},right?200:380);
  }
  const level=levelOf(round.correct),urgent=time<=5000,seconds=Math.ceil(time/1000),compact=height<700;
  return <SafeAreaView style={s.safe}><StatusBar style="light"/><View style={[s.container,{maxWidth:520,paddingHorizontal:width<350?16:24,gap:compact?8:14}]}>
    {screen==='home'?<ScrollView style={s.helpScroll} contentContainerStyle={[s.homeContent,{gap:compact?8:14}]} showsVerticalScrollIndicator={false}>
      <View style={s.top}><Brand/><View style={s.offline}><View style={s.dot}/><Text style={s.label}>OFFLINE</Text></View></View>
      <View style={s.hero}><Image source={require("./assets/icon.png")} style={{width:compact?112:185,height:compact?112:185,borderRadius:24}} resizeMode="contain"/><Text style={s.eyebrow}>ARCADE MATEMÁTICO</Text><Text style={s.heading}>Suba mais alto.</Text><Text style={s.subtitle}>Acerte, ganhe tempo e supere seu recorde antes que o relógio zere.</Text></View>
      <View style={s.stats}><View style={s.stat}><Text style={s.label}>SEU RECORDE</Text><Text style={[s.statNum,{color:C.mint}]}>{format(scores.best)}</Text>{scores.bestInitials&&<Text style={s.savedName}>{scores.bestInitials}</Text>}</View><View style={s.stat}><Text style={s.label}>ÚLTIMA PARTIDA</Text><Text style={s.statNum}>{format(scores.last)}</Text>{scores.lastInitials&&<Text style={s.savedName}>{scores.lastInitials}</Text>}</View></View>
      <View style={s.bottom}><Action title={ready?'JOGAR AGORA  ↗':'CARREGANDO…'} onPress={start}/><View style={s.homeActions}><View style={s.homeAction}><Action secondary title="RECORDES" onPress={()=>go('records')}/></View><View style={s.homeAction}><Action secondary title="COMO JOGAR" onPress={()=>go('help')}/></View></View><Text style={s.note}>30s iniciais  •  Sem cadastro  •  Sem internet</Text><Pressable accessibilityRole="button" onPress={()=>go('privacy')} style={({pressed})=>[s.privacyLink,pressed&&{opacity:.7}]}><Text style={s.privacyLinkText}>Política de Privacidade</Text></Pressable></View>
    </ScrollView>:screen==='help'?<HowToPlay onBack={()=>go('home')}/>:screen==='records'?<Records scores={scores} ready={ready} onBack={()=>go('home')}/>:screen==='privacy'?<Privacy onBack={()=>go('home')}/>:screen==='play'?<>
      <View style={s.top}><Brand small/><Pressable accessibilityRole="button" accessibilityLabel="Encerrar partida" onPress={finish} style={s.quit}><Text style={{color:C.muted,fontSize:22}}>×</Text></Pressable></View>
      <View style={s.gameStats}><View><Text style={s.label}>PONTUAÇÃO</Text><Text style={s.gameNumber}>{format(round.score)}</Text></View><View style={{alignItems:'flex-end'}}><Text style={s.label}>NÍVEL</Text><Text style={[s.gameNumber,{color:C.violet}]}>{String(level).padStart(2,'0')}</Text></View></View>
      <View style={s.clock}><Text style={[s.clockText,{color:urgent?C.red:C.mint,fontSize:compact?40:50}]}>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</Text><View style={s.track}><View style={[s.fill,{backgroundColor:urgent?C.red:C.mint,width:`${time/MAX_TIME*100}%`}]}/></View><View style={s.progressRow}><Text style={s.label}>PRÓXIMO NÍVEL</Text><Text style={s.label}>{round.correct%10}/10</Text></View><View style={s.levelTrack}><View style={[s.fill,{backgroundColor:C.violet,width:`${round.correct%10*10}%`}]}/></View></View>
      <View style={s.comboRow}><View style={s.pill}><Text style={{color:C.gold,fontWeight:'800'}}>⚡ COMBO ×{multiplier(round.combo)}</Text></View><Text style={s.label}>{round.combo} acertos seguidos</Text></View>
      <Animated.View style={[s.question,{minHeight:compact?104:144,transform:[{translateX:shake}]}]}><Text style={s.label}>{round.q.topic.toUpperCase()}</Text><Text adjustsFontSizeToFit numberOfLines={1} style={[s.questionText,{fontSize:round.q.prompt.length>19?30:42}]}>{round.q.prompt}</Text></Animated.View>
      <View style={s.choices}>{round.q.choices.map(v=><Pressable key={v} accessibilityRole="button" accessibilityLabel={String(v)} disabled={selected!==null} onPress={()=>answer(v)} style={({pressed})=>[s.choice,{height:compact?68:88},selected!==null&&v===round.q.answer&&{borderColor:C.mint,backgroundColor:'#144234'},selected===v&&v!==round.q.answer&&{borderColor:C.red,backgroundColor:'#42203B'},pressed&&{transform:[{scale:.96}]}]}><Text style={[s.choiceText,selected!==null&&v===round.q.answer&&{color:C.mint}]}>{v}</Text></Pressable>)}</View>
      <View style={s.feedback}><Text style={{color:feedback?(feedback.right?C.mint:C.red):C.muted,fontWeight:'800',letterSpacing:1}}>{feedback?.message??'ESCOLHA A RESPOSTA'}</Text></View>
    </>:<ScrollView style={s.helpScroll} contentContainerStyle={[s.homeContent,{gap:compact?8:14}]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={s.top}><Brand small/><Text style={s.label}>FIM DE JOGO</Text></View>
      <View style={s.hero}><View style={[s.medal,compact&&{width:72,height:72}]}><Text style={{fontSize:compact?42:60,color:C.mint}}>↗</Text></View><Text style={s.eyebrow}>{round.score>0&&round.score===scores.best?'SEU MELHOR RESULTADO!':'PARTIDA ENCERRADA'}</Text><Text style={s.heading}>Boa escalada!</Text><Text style={s.finalNumber}>{format(round.score)}</Text><Text style={s.subtitle}>PONTOS</Text></View>
      <View style={s.stats}><View style={s.stat}><Text style={s.label}>NÍVEL</Text><Text style={s.statNum}>{level}</Text></View><View style={s.stat}><Text style={s.label}>ACERTOS</Text><Text style={s.statNum}>{round.correct}</Text></View></View>
      <View style={s.initialsPanel}>
        <Text style={s.ruleTitle}>Deixe sua marca</Text>
        <Text style={s.helpDescription}>Digite 3 letras para assinar sua pontuação.</Text>
        <View style={s.initialsRow}>
          <TextInput accessibilityLabel="Suas três iniciais" autoCapitalize="characters" autoCorrect={false} autoComplete="off" maxLength={3} value={initials} editable={!initialsSaved} onChangeText={value=>setInitials(normalizeInitials(value))} placeholder="AAA" placeholderTextColor={C.muted} style={s.initialsInput}/>
          <Pressable accessibilityRole="button" accessibilityState={{disabled:!validInitials(initials)||initialsSaved}} disabled={!validInitials(initials)||initialsSaved} onPress={saveInitials} style={({pressed})=>[s.initialsSave,(!validInitials(initials)||initialsSaved)&&s.initialsDisabled,pressed&&{opacity:.8}]}><Text style={s.initialsSaveText}>{initialsSaved?'SALVO ✓':'SALVAR'}</Text></Pressable>
        </View>
      </View>
      <View style={s.bottom}><Action title="JOGAR NOVAMENTE  ↗" onPress={start}/><Action secondary title="VOLTAR AO INÍCIO" onPress={()=>go('home')}/><Text style={s.note}>Recorde local: {format(scores.best)}</Text></View>
    </ScrollView>}
  </View></SafeAreaView>;
}
export default function App(){return <SafeAreaProvider><Arcade/></SafeAreaProvider>;}

const s=StyleSheet.create({
 privacySection:{gap:8},privacyLink:{minHeight:44,alignItems:'center',justifyContent:'center'},privacyLinkText:{color:C.muted,fontSize:12,textDecorationLine:'underline'},
 homeActions:{flexDirection:'row',flexWrap:'wrap',gap:10},homeAction:{flexBasis:120,flexGrow:1},
 recordCard:{backgroundColor:C.panel,borderColor:C.border,borderWidth:1,borderRadius:18,padding:20,gap:10},recordHighlight:{borderColor:C.gold},recordHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},recordStar:{color:C.gold,fontSize:24},recordPoints:{color:C.mint,fontSize:40,fontWeight:'900',fontVariant:['tabular-nums']},recordUnit:{color:C.muted,fontSize:15,fontWeight:'800'},recordName:{color:C.gold,fontSize:16,fontWeight:'800'},
 savedName:{color:C.gold,fontSize:14,fontWeight:'900',letterSpacing:2},initialsPanel:{backgroundColor:C.panel,borderWidth:1,borderColor:C.border,borderRadius:16,padding:12,gap:7},initialsRow:{flexDirection:'row',gap:10,alignItems:'center'},initialsInput:{flex:1,minWidth:0,minHeight:48,borderWidth:1,borderColor:C.violet,borderRadius:10,backgroundColor:C.tile,color:C.gold,fontWeight:'900',fontSize:24,letterSpacing:8,textAlign:'center',paddingVertical:6,paddingHorizontal:8},initialsSave:{minHeight:48,flex:1,alignItems:'center',justifyContent:'center',backgroundColor:C.mint,borderRadius:10,paddingHorizontal:8},initialsDisabled:{opacity:.55},initialsSaveText:{color:C.bg,fontWeight:'900',fontSize:13},
 homeContent:{flexGrow:1},helpScroll:{flex:1},helpContent:{gap:14,paddingBottom:16},helpBack:{minHeight:44,minWidth:76,alignItems:'center',justifyContent:'center',borderRadius:12,borderWidth:1,borderColor:C.border,paddingHorizontal:12},helpBackText:{color:C.white,fontSize:15,fontWeight:'800'},helpTitle:{color:C.white,fontSize:34,fontWeight:'900',letterSpacing:-1.2},helpSection:{color:C.white,fontSize:22,fontWeight:'900',marginTop:10},helpDescription:{color:C.muted,fontSize:14,lineHeight:21},helpPanel:{backgroundColor:C.panel,borderColor:C.border,borderWidth:1,borderRadius:18,padding:12,gap:12},helpRule:{flexDirection:'row',alignItems:'flex-start',gap:12},ruleBadge:{width:58,minHeight:52,borderRadius:12,backgroundColor:C.tile,alignItems:'center',justifyContent:'center',padding:6},ruleValue:{fontSize:18,fontWeight:'900'},ruleBody:{flex:1,minWidth:0,gap:3},ruleTitle:{color:C.white,fontSize:15,fontWeight:'800'},comboGrid:{flexDirection:'row',flexWrap:'wrap',gap:8},comboCell:{flexBasis:'30%',flexGrow:1,backgroundColor:C.panel,borderColor:C.border,borderWidth:1,borderRadius:12,paddingVertical:12,paddingHorizontal:4,alignItems:'center',gap:4},comboValue:{color:C.gold,fontSize:23,fontWeight:'900'},comboCaption:{color:C.muted,fontSize:12,textAlign:'center'},stageRow:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:6},stageDivider:{borderTopWidth:1,borderTopColor:C.border,paddingTop:14},stageIcon:{width:42,minHeight:42,borderRadius:10,backgroundColor:C.tile,alignItems:'center',justifyContent:'center',padding:4},stageSymbol:{color:C.mint,fontWeight:'900',fontSize:20},stageRange:{minWidth:48,alignItems:'flex-end',gap:2},stageLabel:{fontSize:9,color:C.muted,fontWeight:'800',letterSpacing:.5},stageNumber:{fontSize:15,color:C.violet,fontWeight:'900'},
 safe:{flex:1,backgroundColor:C.bg},container:{flex:1,width:'100%',alignSelf:'center',paddingTop:14,paddingBottom:12,gap:14},top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',minHeight:40},brand:{flexDirection:'row',gap:10,alignItems:'center'},brandIcon:{width:38,height:38,borderRadius:11,backgroundColor:C.mint,alignItems:'center',justifyContent:'center'},brandGlyph:{color:C.bg,fontSize:32,lineHeight:35,fontWeight:'900'},brandText:{fontSize:32,fontWeight:'900',letterSpacing:-1.7,color:C.white,fontStyle:'italic'},offline:{flexDirection:'row',alignItems:'center',gap:5},dot:{width:7,height:7,borderRadius:9,backgroundColor:C.mint},label:{fontSize:10,fontWeight:'800',letterSpacing:1.15,color:C.muted},hero:{flex:1,justifyContent:'center',alignItems:'center',gap:8},mountain:{width:240,height:145,position:'relative',overflow:'hidden',alignItems:'center',justifyContent:'center'},peakBack:{position:'absolute',width:126,height:126,backgroundColor:'#342B68',transform:[{rotate:'45deg'}],left:20,top:65,borderRadius:12},peakFront:{position:'absolute',width:130,height:130,backgroundColor:C.mint,transform:[{rotate:'45deg'}],left:69,top:55,borderRadius:12},peakSmall:{position:'absolute',width:95,height:95,backgroundColor:'#167758',transform:[{rotate:'45deg'}],right:1,top:96,borderRadius:10},peakMath:{position:'absolute',top:0,color:C.muted,fontSize:15,fontWeight:'800',letterSpacing:6},peakArrow:{position:'absolute',top:48,color:C.bg,fontWeight:'900',fontSize:72},eyebrow:{color:C.mint,fontWeight:'900',fontSize:11,letterSpacing:2},heading:{color:C.white,fontWeight:'900',fontSize:36,letterSpacing:-1.6,textAlign:'center'},subtitle:{color:C.muted,fontSize:15,textAlign:'center',lineHeight:22,maxWidth:320},stats:{flexDirection:'row',gap:10},stat:{flex:1,backgroundColor:C.panel,borderWidth:1,borderColor:C.border,borderRadius:18,padding:16,gap:8},statNum:{color:C.white,fontSize:26,fontWeight:'900'},bottom:{gap:10,paddingTop:6},action:{backgroundColor:C.mint,borderRadius:16,alignItems:'center',justifyContent:'center',height:62},actionText:{color:C.bg,fontWeight:'900',letterSpacing:1,fontSize:16,textAlign:'center'},secondary:{backgroundColor:C.panel,borderColor:C.border,borderWidth:1,height:52},note:{textAlign:'center',fontSize:11,color:C.muted},quit:{width:38,height:38,borderRadius:12,borderWidth:1,borderColor:C.border,alignItems:'center',justifyContent:'center'},gameStats:{flexDirection:'row',justifyContent:'space-between'},gameNumber:{color:C.white,fontSize:34,fontWeight:'900',fontVariant:['tabular-nums']},clock:{gap:8},clockText:{fontSize:50,fontWeight:'900',letterSpacing:-2,textAlign:'center',fontVariant:['tabular-nums']},track:{height:10,borderRadius:8,backgroundColor:C.tile,overflow:'hidden'},fill:{height:'100%',borderRadius:8},progressRow:{flexDirection:'row',justifyContent:'space-between'},levelTrack:{height:4,borderRadius:4,backgroundColor:C.tile,overflow:'hidden'},comboRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},pill:{paddingHorizontal:12,paddingVertical:8,backgroundColor:'#332B31',borderRadius:10},question:{borderRadius:20,borderColor:C.border,borderWidth:1,backgroundColor:C.panel,alignItems:'center',justifyContent:'center',padding:12,gap:12},questionText:{color:C.white,fontWeight:'900',letterSpacing:-1,width:'100%',textAlign:'center'},choices:{flexDirection:'row',flexWrap:'wrap',gap:12},choice:{flexBasis:'47%',flexGrow:1,borderWidth:2,borderColor:C.border,borderRadius:16,backgroundColor:C.tile,alignItems:'center',justifyContent:'center'},choiceText:{color:C.white,fontSize:32,fontWeight:'900'},feedback:{flex:1,alignItems:'center',justifyContent:'center',minHeight:24},medal:{width:112,height:112,borderWidth:2,borderColor:C.mint,borderRadius:56,backgroundColor:'#14352E',alignItems:'center',justifyContent:'center'},finalNumber:{color:C.mint,fontSize:62,fontWeight:'900',letterSpacing:-3}
});
