// Runs within the isolated mock app, with temporary profiles and a deterministic clock.
{
 const oldClock=Date.now,random=Math.random
 let seed=64116,day=0
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 Date.now=()=>Date.parse('2026-12-21T08:00:00Z')+day*studyDay
 const sum=p=>Object.values(p.resources).reduce((a,b)=>a+b)
 function play(items,hits,mode='daily',dailySet=true){
  const p=P(),sessionId=uuid(),before=sum(p)
  quiz={sessionId,mode,dailySet,items,correct:hits,completed:items.length,newCount:0}
  items.forEach((q,i)=>{
   const correct=i<hits,eventId=uuid()
   p.history.push({sessionId,mode,eventId,time:new Date(Date.now()).toISOString(),key:q.key,status:q.status,correct,hints:0,skillIds:q.skillIds})
   if(correct&&queueAward(p,q.key,eventId))quiz.newCount++
  })
  settleRound();settleRound()
  assert.equal(sum(p)-before,quiz.earned)
  assert.equal(quiz.earned,quiz.grants.reduce((a,b)=>a+b))
  const result=quiz.earned
  quiz=null
  return result
 }
 for(const who of people){
  state=structuredClone(baseline);await persist(state);await profile(who);await useBook()
  validatePack(currentBook())
  const all=activeQ('daily'),freshState=structuredClone(state)
  assert.equal(new Set(all.map(x=>x.prompt.trim())).size,all.length)
  for(const k of kinds)assert.equal(all.filter(x=>genre(x)===k).length,all.length/4)
  for(const q of all){
   assert(q.hint&&q.explanation&&q.source&&q.skillIds.length&&q.level>=1&&q.level<=5)
   if(q.text)assert(visual(q).includes(esc(q.text)))
   if(q.grid)assert(visual(q).includes('<table'))
   if(q.type==='order'){quiz={items:[q],i:0};prepare();assert.notDeepEqual(quiz.opts,q.answer);quiz=null}
  }
  for(let hits=0;hits<=8;hits++){
   state=structuredClone(freshState)
   const batch=drawSet(all,false)
   assert.equal(play(batch,hits,'daily',false),[3,3,3,4,4,5,5,6,6][hits])
   assert.equal(ledger(P()).stars,Number(hits===8))
   assert(play(batch,hits,'daily',false)<=1);assert.equal(play(batch,hits,'daily',false),0)
  }
  console.log('PASS V1.0',who,'unique stems, evidence, visuals, all reward bands, repeat cap')
  for(const hits of [6,8]){
   state=structuredClone(freshState)
   const seen=new Set(),weeks=[],p=P()
   let total=0,models=3,firstPass=0
   for(let d=0;d<12;d++){
    day=Math.floor(d/3)*7+d%3*2
    for(let j=0;j<3;j++){
     const batch=drawSet(all,false)
     assert.equal(batch.length,Math.min(8,all.length-seen.size||8))
     if(!d&&!j)assert.equal(new Set(batch.map(q=>q.unit)).size,3)
     for(const q of batch){
      if(seen.size<all.length)assert(!seen.has(q.key))
      seen.add(q.key)
      if(!firstPass&&seen.size===all.length)firstPass=d*3+j+1
     }
     total+=play(batch,Math.round(hits*batch.length/8))
     for(;;){
      const can=Object.entries(catalog).filter(([k,m])=>!facility(k)&&Object.entries(m.cost).every(([t,n])=>p.resources[t]>=n))
      if(!can.length||models===49)break
      const [,m]=can[Math.floor(Math.random()*can.length)]
      for(const [t,n] of Object.entries(m.cost))p.resources[t]-=n
      models++
     }
    }
    if(d%3===2)weeks.push(models)
   }
   assert.equal(seen.size,all.length);assert.equal(firstPass,Math.ceil(all.length/8))
   assert(weeks[0]<17&&weeks[2]<40&&weeks[3]<49)
   console.log('PASS 36 rounds',who,hits+'/8','first pass',firstPass,'materials',total,'mixed models by week',weeks)
  }
  state=structuredClone(freshState)
  const seen=new Set()
  for(let j=0;seen.size<all.length;j++){
   const exam=j%6===2,batch=drawSet(all,exam)
   for(const q of batch){if(seen.size<all.length)assert(!seen.has(q.key));seen.add(q.key)}
   play(batch,batch.length,exam?'exam':'daily',!exam)
  }
  console.log('PASS mock and daily share a fresh cycle',who,seen.size)
  const prev=structuredClone(freshState);prev.profiles[who].turned={'2,2':true}
  const swapped=planRestore(freshState,prev,'game').state
  assert(swapped.profiles[who].turned['2,2'])
  assert(!planRestore(swapped,freshState,'game').state.profiles[who].turned)
 }
 Date.now=oldClock;Math.random=random
 state=structuredClone(baseline);await persist(state);quiz=feedback=null
}
