// Run with node regression.cjs beta1.html (supply original main/index.html)
const fs=require('node:fs'),assert=require('node:assert/strict')
function game(file,old=false){
 let code=fs.readFileSync(file,'utf8').split('<script>').at(-1).split('</script>')[0].replace(/boot\(\);\s*$/,'')
 if(!old||file==='idx55')code=fs.readFileSync('grade5.js','utf8')+'\n'+fs.readFileSync('lessons.js','utf8')+'\n'+code
 if(!old||['base41','base51','idx55'].includes(file))code=fs.readFileSync(file==='base41'?'studio41':'assets/studio.js','utf8')+'\n'+code
 return Function('assert','old',`
 const document={body:{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>({insertAdjacentHTML(){},style:{}})},window={scrollTo(){}},localStorage={setItem(){},getItem(){}},confirm=()=>true
 ${code}
 toast=download=()=>{}
 db={};for(let p of Object.values(state.profiles)){p.learnerId=uuid();p.createdAt=new Date().toISOString()}
 let fail=false
 persist=async s=>{if(fail)throw Error('quota');validate(s);const {meta,games,events}=split(s);join(meta,games,events);committed={state:structuredClone(s)}}
 committed={state:structuredClone(state)}
 async function idle(){while(busy)await new Promise(r=>setTimeout(r,1))}
 async function answer(i,ok=true){
 tab='learn';start('daily');let q=allQ()[i];quiz.items=[q];prepare()
 if(q.type==='choice')quiz.choice=ok?q.answer:q.options.find(x=>x!==q.answer)
 else if(q.type==='order')quiz.seq=[...q.answer]
 else quiz.mapping={...q.answer}
 await Promise.all([check(),check()]);await idle()
 }
 return async fixture=>{
 if(old){
 await answer(0);await profile('玩家二');if(typeof currentPack==='function'&&!currentPack())await useBook();await answer(typeof currentPack==='function'?6:1);await craft('path');state.disabled.push(allQ()[4].key);P().reports.push({key:allQ()[4].key,time:new Date().toISOString(),reason:'test'});await save()
 return backup()
 }
 {
 const resetForTest=structuredClone(state)
 for(const who of ['玩家一','玩家二']){
 await profile(who)
 for(const u of [0,...bookUnits()]){
 await useBook(u)
 const all=activeQ('daily')
 const freshState=structuredClone(state)
 for(const kind of kinds)assert.equal(drawSet(all,true).filter(q=>genre(q)===kind).length,5)
 const keys=new Set()
 while(keys.size<all.length){
  const block=drawSet(all,false)
  assert.equal(block.length,Math.min(8,all.length-keys.size))
  for(const q of block){
   if(keys.size===all.length)break
   assert(!keys.has(q.key),q.key)
   keys.add(q.key)
   P().history.push({key:q.key,sessionId:q.key,mode:'daily',time:new Date().toISOString(),hints:0,status:'verified',correct:keys.size%4!==0})
  }
 }
 assert.equal(missionState(all).seen.size,all.length)
 state=structuredClone(freshState);await persist(state)
 console.log('PASS fresh cycle and mock quotas',who,u,keys.size)
 }
 await useBook()
 const all=activeQ('daily')
 start('exam')
 for(let i=0;i<20;i++){
  const q=quiz.items[i]
  assert(!learn().includes('教材依據'))
  if(q.type==='choice')quiz.choice=i===0?q.options.find(v=>v!==q.answer):q.answer
  else if(q.type==='order')quiz.seq=q.answer.slice()
  else quiz.mapping={...q.answer}
  await check();await idle()
  if(i<19){assert.equal(quiz.i,i+1);assert(!feedback);assert(!quiz.settled)}
 }
 assert(learn().includes('95 分'));assert(learn().includes('查看錯題'))
 const missed=quiz.items[0]
 assert.equal(missionState(all).pending.length,1)
 quiz=feedback=null
 start('wrong')
 assert.equal(quiz.items.length,1)
 assert.notEqual(quiz.items[0].key,missed.key)
 const help=quiz.items[0]
 if(help.type==='choice')quiz.choice=help.answer
 else if(help.type==='order')quiz.seq=help.answer.slice()
 else quiz.mapping={...help.answer}
 await check();await idle()
 assert(quiz.notes.join().includes('求助任務'))
 assert.equal(missionItems(all).length,0)
 assert.equal(missionState(all).pending[0].days.size,1)
 const past=P().history
 for(const e of past)e.time=new Date(Date.parse(e.time)-studyDay).toISOString()
 assert.equal(missionItems(all).length,1)
 const nextHelp=missionItems(all)[0]
 past.push({...past.at(-1),key:nextHelp.key,time:new Date().toISOString(),sessionId:'second'})
 assert.equal(missionState(all).passed.length,1)
 past.push({...past.at(-1),correct:false,mode:'daily',sessionId:'miss'})
 past.push({...past.at(-1),correct:true,hints:1})
 const s=missionState(all)
 assert.equal(s.pending.length,1);assert.equal(s.pending[0].days.size,0);assert.equal(s.total,23);assert.equal(s.hits,21)
 assert.equal(missionItems(all).length,0)
 state=structuredClone(resetForTest);quiz=feedback=null;await persist(state)
 console.log('PASS delayed exam marks, exam mistakes, alternate form, reward, day lock, mastery, relapse and first try counts',who)
 }
 }
 const baseline=structuredClone(state)
 ${fs.readFileSync("release.cjs","utf8")}
 await useBook(4);const sample=activeQ('daily')[0]
 state.disabled.push(sample.key);await save()
 await profile('玩家二');assert.equal(gradeNow(),5)
 assert.equal(activeQ('daily').length,0);assert(!learn().includes('四上社會'))
 assert(learn().includes('開始五上社會'));await useBook();choosePack(0);
 assert.equal(activeQ('daily').length,288);assert.equal(progressBySkill().length,61);assert(studyReport().includes('Jasper · 五上社會'))
 {
 const prev=state;state=structuredClone(prev)
 const pool=activeQ('daily'),different=[...new Map(pool.map(q=>[q.skillIds[0],q])).values()].slice(0,27)
 const selected=different.concat(pool.filter(q=>!different.includes(q)&&different.some(d=>d.skillIds[0]===q.skillIds[0])).slice(0,3))
 P().history=[]
 assert(simpleReport().includes('尚未作答'))
 const event=(q,i)=>({sessionId:'r',key:q.key,time:new Date().toISOString(),correct:i>=4,status:'verified',mode:'exam'})
 P().history=selected.map(event)
 const html=studyReport()
 for(const x of ['30 題','258 題沒做過','87%','答對 26 次','27 / 61','4 個主題','求助任務 · 4 題'])assert(html.includes(x),x)
 assert(!html.includes('0/2'))
 P().history.push({...event(selected[0],4),hints:1})
 assert.equal(html,studyReport())
 P().history.push({...event(selected[0],4),sessionId:'new',mode:'wrong'})
 assert(simpleReport().includes('再答對一天')&&simpleReport().includes('求助任務 · 3 題'))
 state=prev
 console.log('PASS summary, exams, unique questions, retries, pending topics and next day')
 }
 for(const u of [0,3,4,5]){
 await useBook(u);const pool=activeQ('daily');assert(pool.every(q=>q.pack===fifth.id&&(!u||q.unit===u)))
 assert.equal(dailyBook(pool).length,8)
 for(const kind of ['是非','選擇','綜合','素養'])assert.equal(pool.filter(q=>section5(q)===kind).length,pool.length/4)
 for(let iter=0;iter<20;iter++)for(const mode of ['daily','exam']){
 start(mode);const items=quiz.items,n=mode==='daily'?2:5
 assert.equal(new Set(items.map(q=>q.id)).size,4*n)
 for(const kind of ['是非','選擇','綜合','素養'])assert.equal(items.filter(q=>section5(q)===kind).length,n)
 assert.equal(new Set(items.slice(0,n).map(q=>q.focus)).size,n)
 assert.equal(items[n*3].text,items[n*3+1].text)
 assert(learn().includes('是非題'));quiz=null
 }
 console.log('PASS balanced grade 5 daily and exam',u)
 
 for(const k of ['read','chart']){specialPractice(k);assert.equal(quiz.items.length,2);assert(quiz.items.every(q=>visual(q)));quiz=null}
 }
 await useBook();const before5=structuredClone(state)
 await useBook()
 for(const size of [64,128])for(const units of [[3,4],[4],[3]]){
 const legacy=structuredClone(state)
 legacy.packs.find(p=>p.id===fifth.id).questions.length=size
 if(size===64)legacy.packs.find(p=>p.id===fifth.id).title='五上社會｜開港通商與地形利用'
 legacy.settings.units=units
 const parts=split(legacy)
 const up=join(parts.meta,parts.games,parts.events)
 assert.equal(up.packs.find(p=>p.id===fifth.id).questions.length,256)
 assert.deepEqual(up.settings.units,size===64&&units.length===2?[3,4,5]:units)
 const normal=split(state);assert.deepEqual(up.profiles,join(normal.meta,normal.games,normal.events).profiles)
 }
 console.log('PASS 64/128 to 256 upgrade, all and single range preservation')
 const firstIndex=allQ().findIndex(q=>q.pack===fifth.id)
 await answer(firstIndex,false)
 assert.equal(activeQ('wrong').length,1)
 assert(studyReport().includes('上次錯選'))
 const snap5=await backup()
 await profile('玩家一')
 assert(!activeQ('wrong').length);assert(!studyReport().includes('上次錯選'))
 await restore(snap5,'full');await profile('玩家二')
 assert.equal(activeQ('wrong').length,1)
 assert.equal(dailyBook(activeQ('daily'))[0].skillIds[0],fifth.questions[0].skillIds[0])
 assert.notEqual(dailyBook(activeQ('daily'))[0].id,fifth.questions[0].id)
 state=structuredClone(before5);await persist(state)
 console.log('PASS cross-grade wrong answer isolation, adaptive substitution, backup')
 for(const item of activeQ('daily')){
 start('daily',[item]);learn();if(item.type==='choice')quiz.choice=item.answer;else if(item.type==='order')quiz.seq=item.answer.slice();else quiz.mapping={...item.answer}
 await check();assert(P().history.at(-1).correct);quiz=feedback=null
 }
 assert.equal(P().history.length,288);assert(studyReport().includes('61 / 61'))
 state=before5;await persist(state);console.log('PASS 288 grade five answers, report, ranges, reading and charts')
 start('daily',[sample]);assert(!quiz)
 assert(!state.disabled.includes(sample.key))
 const mock={...structuredClone(demo),id:'testg5',title:'測試五',grade:5,questions:[{...demo.questions[0],prompt:'隔離測試',unit:1,status:'verified',source:'測試頁',skillIds:['g5']}]}
 state.packs.push(mock);choosePack(state.packs.length-1);await idle()
 assert.equal(activeQ('daily').length,1);start('daily');assert.equal(quiz.items[0].pack,'testg5')
 quiz.choice=quiz.items[0].answer;await check();assert.equal(P().history.length,1)
 const courseSnap=await backup();await profile('玩家一')
 assert.equal(gradeNow(),4);assert(state.disabled.includes(sample.key))
 assert(activeQ('daily').every(q=>q.pack===book.id&&q.unit===4))
 assert.equal(P().history.length,0)
 await restore(courseSnap,'full');await profile('玩家二')
 assert.equal(activeQ('daily')[0].pack,'testg5');assert.equal(P().history.length,1)
 await changeGrade(4);assert.equal(gradeNow(),4);await changeGrade(5)
 assert.equal(currentPack().id,fifth.id)
 state=structuredClone(baseline);await persist(state);go('world')
 console.log('PASS grade routing, empty grade, foreign pack guard, separate ranges and disable lists, grade switch, backup')
 
 assert(await restore(fixture,'full'));assert.equal(P().history.length,1);assert.equal(P().inventory.path,1)
 await profile('玩家一');assert.equal(P().history[0].eventId,fixture.payload.events[0].eventId)
 await restore(fixture,'full');assert.equal(P().history.length,1);assert.equal(state.profiles.玩家二.reports.length,1)
 if(fixture.payload.meta.settings.pack===fifth.id)await profile('玩家二');const restored=await backup()
 for(let k of ['events','games'])assert.equal(canonical(restored.payload[k]),canonical(fixture.payload[k]))
 for(let k of ['reports','settings','disabled','packs','learners'])assert.equal(canonical(restored.payload.meta[k]),canonical(fixture.payload.meta[k]))
 for(const bad of [null,{...fixture,schemaVersion:4},{...fixture,checksum:'bad'}]){
 const before=canonical(state);await assert.rejects(restore(bad,'full'));assert.equal(canonical(state),before)}
 console.log('PASS prior version import, duplicate, two profiles, payload, invalid versions/checksums')
 const base=structuredClone(state)
 const incoming=structuredClone(state)
 incoming.profiles.玩家一.resources.wood=70
 incoming.profiles.玩家一.history.push({...structuredClone(P().history[0]),eventId:uuid()})
 const learning=planRestore(base,incoming,'learning')
 assert.equal(learning.state.profiles.玩家一.resources.wood,base.profiles.玩家一.resources.wood)
 assert.equal(learning.state.profiles.玩家一.history.length,2)
 const gameOnly=planRestore(base,incoming,'game')
 assert.equal(gameOnly.state.profiles.玩家一.resources.wood,70)
 assert.equal(gameOnly.state.profiles.玩家一.history.length,1)
 incoming.profiles.玩家一.history[0].correct=false
 assert.throws(()=>planRestore(base,incoming,'full'))
 incoming.profiles.玩家一.learnerId=uuid()
 assert.throws(()=>planRestore(base,incoming,'full'))
 assert.equal(canonical(base),canonical(state))
 console.log('PASS learning-only/game-only plans, event conflict, identity mismatch')
 state=baseline;await persist(state)
 start('exam');assert(!quiz)
 for(let ok of [false,true,true,false]){
 await answer(0,ok);assert.equal(activeQ('wrong').length,ok?0:1)}
 assert.equal(P().history.length,4);assert.deepEqual(P().resources,{wood:5,clay:4,idea:3})
 for(let i=1;i<4;i++){await answer(i);assert(feedback.ok)}
 assert.equal(P().history.length,7)
 {
 const beforeView=canonical(state),payload=split(state)
 const copy={schemaVersion:1,gameSaveVersion:1,payload,eventCount:payload.events.length,checksum:await checksum(payload)}
 const view=await readOnlyHistory(copy)
 assert(view.includes("Birdie · 7 次作答")&&view.includes("Jasper · 0 次作答"))
 assert(parent().includes("本機作答總覽"));assert.equal(view,parentHistory(state))
 await assert.rejects(readOnlyHistory({...copy,checksum:"bad"}))
 assert.equal(beforeView,canonical(state))
 console.log("PASS both players, read-only parent history and checksum")
 }
 const stable=canonical(state);fail=true;await answer(4);assert(storageIssue&&!feedback);assert.equal(canonical(state),stable);fail=false
 console.log('PASS exam exclusion, 4 types, duplicate submit, wrong queue, rewards, save failure')
 state=structuredClone(baseline);state.profiles.玩家一=fresh();Object.assign(P(),{learnerId:uuid(),createdAt:new Date().toISOString()});await persist(state)
 go('world');await craft('house');assert.deepEqual(P().resources,{wood:2,clay:2,idea:3})
 assert.equal(P().inventory.house,1);beginPlacement('house');pick('2,2');assert(!pending);pick('0,0');assert(!P().land['0,0']);confirmPlot();await idle()
 assert.equal(P().inventory.house,0);assert.equal(P().land['0,0'],'house')
 const hand={setPointerCapture(){}},actions=[]
 bindPup(hand,k=>actions.push(k))
 const finger={isPrimary:true,button:0,pointerId:1,clientX:2,clientY:2}
 const tapDog=()=>{hand.onpointerdown(finger);hand.onpointerup(finger);hand.onclick({detail:1,preventDefault(){}})}
 tapDog();tapDog();assert.equal(actions.at(-1),'hop')
 hand.onpointerdown(finger);hand.onpointermove({...finger,clientX:35});hand.onpointerup(finger)
 tapDog();assert.equal(actions.at(-1),'pet')
 assert(model('bridge',1).includes('url(#brookWater)'))
 await turnPiece();await idle();assert(P().turned['0,0']);assert(board().includes('scale(-1 1)'))
 {const {meta,games,events}=split(state);assert(join(meta,games,events).profiles[state.active].turned['0,0'])}
 console.log('PASS tap, jump, stroke, brook and orientation restore')
 moveFrom='0,0';pick('6,6');confirmPlot();await idle();assert.equal(P().land['6,6'],'house');assert.deepEqual(P().turned,{'6,6':true});putback();await idle();assert.deepEqual(P().turned,{});assert.equal(P().inventory.house,1)
 const snap=canonical(state);await craft('museum');go('workshop');go('world');assert.equal(canonical(state),snap)
 P().land={};P().inventory.path=49
 for(let p of plots){beginPlacement('path');pick(p.key);confirmPlot();await idle();assert.equal(P().land[p.key],'path')}
 assert.equal(Object.keys(P().land).length,49)
 for(let k of Object.keys(catalog).filter(k=>!facility(k))){P().resources={wood:9,clay:9,idea:9};await craft(k);assert.equal(revealModel,k)}
 console.log('PASS craft x8, cost, occupied, confirm, move, return, 49/49, panel isolation')
 state=initial()
 for(let p of Object.values(state.profiles)){p.learnerId=uuid();p.createdAt=new Date().toISOString()}
 await persist(state);await useBook();assert.equal(activeQ('exam').length,204)
 {
 const player=fresh(),q=activeQ('daily')[0],at=Date.parse('2026-12-20T15:58:00Z')
 pupDay(player,[demo.questions[0]],at);assert(!player.pup)
 for(let i=0;i<8;i++){
  for(let n=0;n<2;n++)pupDay(player,[q],at+i*studyDay)
  assert.equal(pupInfo(player).days,i+1)
  assert.equal(pupInfo(player).level,[1,1,2,2,3,3,3,4][i])
 }
 assert(!gardenReady(player.land))
 delete player.land['3,3'];player.land['2,3']='flower';gardenCheck(player);assert(player.pup.garden)
 for(const path of dogRoutes(player.land))for(const pos of path)assert(!player.land[pos.key])
 assert.equal(dogRoutes(Object.fromEntries(plots.map(p=>[p.key,'house']))).length,0)
 const local=structuredClone(state),remote=structuredClone(state)
 remote.profiles.玩家一.pup=player.pup
 assert(!planRestore(local,remote,'learning').state.profiles.玩家一.pup)
 assert.deepEqual(planRestore(local,remote,'game').state.profiles.玩家一.pup,player.pup)
 assert.throws(()=>checkPet({name:' ',days:[]}))
 petData().name='奶糖'
 await save()
 const pack=await backup();P().pup.name='豆豆';await save();await restore(pack,'full')
 assert.equal(pupInfo().name,'奶糖');assert.equal(pupInfo(state.profiles.玩家二).name,'奶油')
 console.log('PASS pup milestones, daily cap, demo excluded, garden, routes, full map, backup and isolation')
 }
 const empty=structuredClone(state)
 {
 const original=structuredClone(state)
 state=structuredClone(empty)
 const a=activeQ('daily').filter(q=>q.type==='choice')[0]
 const t=Date.parse('2026-12-20T00:00:00+08:00')
 const trial=(q,sessionId,ago,correct=true,hints=0)=>({sessionId,key:q.key,skillIds:q.skillIds,mode:'daily',status:'verified',time:new Date(t-ago*studyDay).toISOString(),correct,hints})
 const round={sessionId:'today',mode:'daily',dailySet:true,items:[a]}
 const sample=fresh()
 sample.history=[trial(a,'old',4),trial(a,'today',0)]
 assert.equal(roundBonus(sample,{...round,mode:'exam'},t).extra,0)
 assert.equal(roundBonus(sample,round,t).extra,1);assert.equal(sample.bonus.stars,1)
 assert.equal(roundBonus(sample,round,t).extra,0);assert.equal(sample.bonus.stars,1)
 sample.history=[trial(a,'old',1,false),trial(a,'today',0)]
 assert.equal(roundBonus(sample,round,t).extra,1);assert.equal(roundBonus(sample,round,t).extra,0)
 assert.equal(roundBonus(sample,round,t+studyDay).extra,2)
 const unit=activeQ('daily').filter(q=>q.unit===4)
 for(const id of new Set(unit.map(q=>q.skillIds[0]))){
  const [a,b]=unit.filter(q=>q.skillIds[0]===id)
  P().history.push(trial(a,'first',4),trial(b,'again',2),trial(a,'today',0))
 }
 roundBonus(P(),{...round,items:[unit[0]]},t)
 assert.deepEqual(P().bonus.units,[4])
 state=original
 console.log('PASS daily, correction, memory star, day cap, unit stable reward, exam exclusion')
 }

 {
 const previous=state
 state=structuredClone(empty)
 const clock=Date.parse('2026-12-19T00:00:00+08:00')
 const pool=activeQ('daily'),groups=progressBySkill(clock)
 const choices=i=>pool.filter(q=>q.skillIds[0]===groups[i].id)
 const ev=(id,ago,correct=true,hints=0,j=0)=>({key:choices(id)[j].key,sessionId:'s'+ago,status:'verified',mode:'daily',correct,hints,time:new Date(clock-ago*studyDay+1000).toISOString()})
 const seq=[ev(0,5),ev(0,4,true,0,1),ev(0,3),ev(0,2,true,0,1)]
 for(const [i,days] of [1,3,7,14].entries()){
  const plan=skillPlan(seq.slice(0,i+1).reverse(),clock)
  assert.equal(plan.due,clock+(days-5+i)*studyDay)
 }
 assert.equal(skillPlan([{...ev(0,0),time:new Date(clock-1).toISOString()}],clock).rank,1)
 const retry=[ev(0,1,false),ev(0,1,true,1)]
 const assisted=skillPlan(seq.concat(retry),clock)
 assert.equal(assisted.level,'需要提示');assert.equal(assisted.count,0)
 assert.equal(assisted.priority,skillPlan(retry.slice(1),clock).priority)
 P().history=[...retry,ev(1,1,false),ev(2,1,false),ev(3,1,false),ev(4,1,false),ev(4,2,false),ev(5,1),ev(6,2),ev(7,3),{...ev(8,2,false),mode:'exam'}]
 const plan=dailyBook(pool,clock),ranks=plan.map(q=>progressBySkill(clock).find(g=>g.id===q.skillIds[0]).rank)
 assert.deepEqual(ranks,[0,0,0,0,1,1,2,2])
 assert.equal(plan[0].skillIds[0],groups[4].id)
 assert.equal(progressBySkill(clock)[8].rank,2)
 assert.equal(dailyBook(choices(0),clock)[0].key!==retry[0].key,true)
 state.disabled.push(retry[0].key)
 assert.equal(progressBySkill(clock)[0].rank,2)
 assert(!dailyBook(pool,clock).some(q=>state.disabled.includes(q.key)))
 state=previous
 console.log('PASS 1/3/7/14 Taipei scheduling, retry deduplication, 4/2/2 mix, repeated errors, exam/disabled exclusion, variant')
 }

 const points=new Set(book.questions.map(q=>q.skillIds[0]))
 assert.equal(points.size,20)
 assert.equal(new Set(book.questions.map(q=>q.prompt)).size,204)
 for(let unit of [4,5,6]){
 await useBook(unit);start('daily');assert(quiz.items.every(q=>q.unit===unit))
 assert.equal(new Set(quiz.items.map(q=>q.key)).size,8)
 }
 await useBook();await answer(7,false);assert.equal(progressBySkill()[0].level,'待加強')
 start('daily');assert(!quiz.items.some(q=>q.key===P().history[0].key));assert.notEqual(quiz.items[0].key,P().history[0].key)
 await answer(7);assert.equal(progressBySkill()[0].level,'初步掌握')
 await answer(8);await answer(7);assert.notEqual(progressBySkill()[0].level,'穩定掌握')
 P().history[1].time=new Date(Date.now()-86400000).toISOString()
 P().history[0].time=new Date(Date.now()-86410000).toISOString()
 assert.equal(progressBySkill()[0].level,'穩定掌握')
 await answer(7,false);assert.equal(progressBySkill()[0].level,'待加強')
 await profile('玩家二');assert(progressBySkill().every(g=>!g.last))
 state=empty;await persist(state)
 for(let i=0;i<204;i++){await answer(i+6);assert(feedback.ok&&feedback.reward);assert(learn().includes('class="loot"'))}
 assert.equal(P().history.length,204);assert.equal(Object.values(P().resources).reduce((a,b)=>a+b),217)
 assert(records().includes('20 / 20'));assert(parent().includes('四上社會'));assert(parent().includes('Birdie · 教材設定'))
 const bundle=await backup();await restore(bundle,'full');assert.equal(P().history.length,204)
 console.log('PASS 204 question keys/feedback, 20 skills, unit limits, adaptive substitution, mastery evidence, player isolation, backup roundtrip')
 state=initial()
 for(let p of Object.values(state.profiles)){p.learnerId=uuid();p.createdAt=new Date().toISOString()}
 await persist(state);await useBook();go('learn')
 const eight=activeQ('daily').filter(q=>q.type==='choice').slice(0,8)
 async function send(ok=true){
 const q=quiz.items[quiz.i];quiz.choice=ok?q.answer:q.options.find(x=>x!==q.answer)
 await Promise.all([check(),check()]);await idle()
 }
 start('daily',eight)
 for(let i=0;i<7;i++){await send();assert.equal(P().resources.wood,5);assert(!learn().includes('獲得三種'));assert(learn().includes('tick'));next()}
 assert.equal(P().claimQueue.length,7)
 const save7=await backup(); await restore(save7,'full')
 assert.equal(P().claimQueue.length,7);assert.equal(P().resources.wood,5)
 await profile('玩家二');assert(!P().claimQueue);await profile('玩家一')
 start('daily',eight);for(let i=0;i<7;i++){await send();next()}
 fail=true;await send();assert(!quiz);assert.equal(P().resources.wood,5);assert.equal(P().claimQueue.length,7)
 fail=false;start('daily',eight)
 for(let i=0;i<8;i++){await send();next()}
 assert.deepEqual(P().resources,{wood:6,clay:6,idea:6});assert.equal(quiz.earned,6)
 assert(learn().includes('材料送到'));assert.equal(P().rewarded.length,8)
 await closeRound();assert.equal(P().resources.wood,6)
 start('daily',eight)
 for(let i=0;i<8;i++){await send();next()}
 assert.equal(quiz.earned,0);assert(!learn().includes('class="loot"'))
 start('daily',activeQ('daily').filter(q=>q.type==='choice').slice(8,10))
 await send();finishEarly();assert.equal(P().resources.wood,6)
 start('daily',[eight[0]]);await send(false);assert(feedback.retry);await next();await idle()
 assert.equal(quiz.earned,1);assert.equal(P().resources.wood,7)
 console.log('PASS 7 pending, restore, players, final save rollback, +6 total once, repeat +0, interrupted carry, final wrong')
 Object.assign(P().resources,{wood:14,clay:13,idea:12});ledger(P()).stars=0;await persist(state)
 const savedHistory=canonical(P().history)
 const beforeShop=structuredClone(state)
 fail=true;assert(!await redeem('feed'));fail=false
 assert.equal(canonical(state),canonical(beforeShop))
 const twice=await Promise.all([redeem('feed'),redeem('feed')])
 assert.deepEqual(twice,[true,false]);assert(!await redeem('invalid'))
 assert.deepEqual(P().resources,{wood:14,clay:12,idea:11})
 assert(await redeem('disc'));assert(await redeem('mat'))
 assert.deepEqual(P().resources,{wood:7,clay:10,idea:8})
 const gearBackup=await backup()
 assert.equal(canonical(P().history),savedHistory)
 await profile('玩家二');assert(!hasGood('mat'))
 const funds=P().resources.wood;P().resources.wood=0
 assert(!await redeem('mat'));assert.equal(P().resources.clay,4)
 P().resources.wood=funds;await profile('玩家一')
 delete P().pup.goods;delete P().inventory.mat;assert(await save());await restore(gearBackup,'learning')
 assert(!hasGood('disc'));await restore(gearBackup,'game')
 assert(hasGood('feed')&&hasGood('mat')&&hasGood('disc'))
 assert.throws(()=>checkPet({...P().pup,goods:['fake']}))
 console.log('PASS pet shop costs, rollback, double click, ownership, funds, backup, records')
 await profile('玩家一')
 assert(await redeem('pool'));assert(await redeem('fetch'));assert(!await redeem('glow'))
 ledger(P()).stars=1;assert(await redeem('glow'));assert.equal(P().bonus.stars,0)
 for(const id of ['mat','pool']){
  go('world');yardPlace(id);pick('2,2');assert(!pending);pick('0,0');confirmPlot();await idle()
  assert.equal(P().land['0,0'],id);assert.equal(yardStock()[id],0)
 moveFrom='0,0';pick('6,6');confirmPlot();await idle();assert.equal(P().land['6,6'],id)
  putback();await idle();assert.equal(yardStock()[id],1)
  assert(!await redeem(id))
 }
 const full=await backup();await restore(full,'full');assert(hasGood('glow')&&hasGood('fetch'))
 assert.equal(yardStock().pool,1)
 const badYard=structuredClone(state);badYard.profiles.玩家一.land['1,1']='pool'
 assert.throws(()=>validate(badYard))
 start('daily')
 for(const q of quiz.items){
  if(q.type==='choice')quiz.choice=q.answer
  else if(q.type==='order')quiz.seq=[...q.answer]
  else quiz.mapping={...q.answer}
  await check();if(!quiz.settled)next()
 }
 assert(quiz.notes.includes('每日完成 +1'))
 console.log('PASS both facilities, move, return, duplicate rejection, star redemption, daily end to end')
 }
 `)(assert,old)
}
;(async()=>{const fixture=await game(process.argv[2],true)();await game('index.html')(fixture)})().catch(e=>{console.error(e);process.exitCode=1})
