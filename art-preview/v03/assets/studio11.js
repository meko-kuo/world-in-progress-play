// Fixed orthographic camera. Each board step is 34 x 18 in SVG coordinates.
let pending=null
const plots=Array.from({length:49},(_,i)=>{
  const x=i%7,y=Math.floor(i/7)
  return {key:x+','+y,x:286+(x-y)*34,y:108+(x+y)*18,depth:x+y}
}).sort((a,b)=>a.depth-b.depth)
const sprite=k=>facility(k)?yardSprite(k):'assets/'+k+'.webp'
function thumb(k){return '<img class="thumb" alt="'+catalog[k].name+'" src="'+sprite(k)+'">'}
function turnPiece(){
 const p=P()
 if(busy||selected||moveFrom||!['house','bridge'].includes(p.land[clicked]))return
 const turns=p.turned??={}
 if(turns[clicked])delete turns[clicked]
 else turns[clicked]=true
 return commit()
}
const brook=`<g pointer-events="none">
 <path fill="#887448" d="M-36 -1 Q-32 -13 -15 -13 Q0 -21 18 -12 Q36 -11 36 0 Q34 13 16 14 Q-3 21 -20 12 Q-35 11 -36 -1"/>
 <ellipse rx="35" ry="16" fill="#b8eccc"/>
 <ellipse rx="33" ry="14.7" cy="-.5" fill="url(#brookWater)"/>
 <path d="M-30 2q4 3 9 1m-7 2q2 1 5 1M9 10q7 2 13 -2M15 6l4 -1" fill="none" stroke="#edffff" stroke-linecap="round"/>
 <g fill="#98916b" stroke="#e8d4a5" stroke-width=".7"><ellipse cx="-30" cy="-7" rx="4" ry="2.5"/><ellipse cx="-34" cy="-4" rx="2.8" ry="2"/><ellipse cx="25" cy="10" rx="4" ry="2.3"/></g>
 <path d="M23 10q-5 -8 -4 -10l5 7 1 -10 1 10 6 -5 -5 8Z" fill="#658630"/>
 <ellipse class="wave" cx="10" cy="9" rx="5" ry="1.5" stroke="white" fill="none"/>
 </g>`
function model(k,i,key){
  const width={mat:84,pool:85,house:103,tree:104,museum:98,flower:83,lantern:87,pond:97,path:99,bridge:75}[k]
  const fx={
    house:'<g transform="translate(16 -58)">'+[0,1,2].map(n=>`<circle class="puff" fill="#fff8e7" r="3.4" style="animation-delay:-${n*1.8}s"/>`).join('')+'</g>',
    pond:'<ellipse class="wave" cy="-6" rx="11" ry="5" fill="none" stroke="#edffff" stroke-width="1.5"/>',
    lantern:'<circle class="lamp" cy="-29" r="23" fill="url(#light)"/>'
  }
  return `<g transform="scale(${P().turned?.[key]?-1:1} 1)" class="piece ${k}" style="--offset:-${i*.47}s">
    ${k==='bridge'?brook:''}
    <image href="${sprite(k)}" x="${-width/2}" y="${-width*.675}" width="${width}" height="${width}" pointer-events="none"/>
    ${fx[k]||''}</g>`
}
function board(){
 const land=P().land, building=!!(selected||moveFrom)
 const translate=p=>'translate('+p.x+' '+p.y+')'
 const models=plots.filter(p=>land[p.key])
 const diamond='M-34 0L0 -18 34 0 0 18Z'
 return `<svg class="board ${building?'building':''}" viewBox="0 0 572 403" aria-label="微縮模型地圖">
 <defs><linearGradient id="brookWater" x2="0" y2="1"><stop stop-color="#196f84"/><stop offset=".64" stop-color="#28b8ca"/><stop offset="1" stop-color="#79e2de"/></linearGradient><radialGradient id="shade"><stop stop-color="#3c250f" stop-opacity=".68"/><stop offset="1" stop-color="#433020" stop-opacity="0"/></radialGradient>
 <radialGradient id="light"><stop stop-color="#fff3a3"/><stop offset="1" stop-color="#ffab24" stop-opacity="0"/></radialGradient></defs>
 <image href="assets/meadow.webp?v=3" width="572" height="572" y="-70" pointer-events="none"/>
 <g pointer-events="none">${models.map(p=>`<ellipse transform="${translate(p)}" cx="3" cy="2" rx="37" ry="17" fill="url(#shade)"/>`).join('')}</g>
 ${models.map((p,i)=>`<g transform="${translate(p)}" class="figure" onclick="pick('${p.key}')">
 <g class="${clicked===p.key?'bounce':''}">${model(land[p.key],i,p.key)}</g>
 ${building?'':`<ellipse rx="20" ry="${['pond','flower','path','bridge'].includes(land[p.key])?12:22}" cy="${['pond','flower','path','bridge'].includes(land[p.key])?-7:-26}" fill="transparent"/>`}</g>`).join('')}
 ${plots.map(p=>`<g class="tile" transform="${translate(p)}" onclick="pick('${p.key}')" ${building||land[p.key]?`role="button" tabindex="0" aria-label="${land[p.key]?catalog[land[p.key]].name:'空地'} ${p.key}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();pick('${p.key}')}"`:''}>
 <path class="plot" d="${diamond}" fill="${pending===p.key?'#ffe045aa':building?(land[p.key]?'#46391855':'#ffffda33'):'transparent'}" style="pointer-events:${building||land[p.key]?'all':'none'}"/>
 ${building&&!land[p.key]?'<circle pointer-events="none" r="3.5" fill="#fff9d3" stroke="#80602f"/>':''}</g>`).join('')}
 ${pending?`<g pointer-events="none" transform="${translate(plots.find(p=>p.key===pending))}"><g opacity=".75">${model(selected||land[moveFrom],0,moveFrom)}</g><path d="${diamond}" stroke="#fff" stroke-width="3" fill="none"/></g>`:''}
 </svg>`
}
function pick(key){
 if(busy)return
 if(!selected&&!moveFrom)return tile(key)
 if(P().land[key]){pending=null;render();return toast('這裡已有模型，請點空地')}
 pending=key;render()
}
function confirmPlot(){
 if(!pending||busy)return
 const key=pending;pending=null;tile(key)
}
function beginPlacement(k){
 clicked=pending=moveFrom=null;selected=k;workshopOpen=false;revealModel=null;render();window.scrollTo(0,0)
}
function world(){
 const p=P(), item=p.land[clicked],building=selected||p.land[moveFrom]
 const stock=Object.entries(yardStock(p)).filter(([,n])=>n>0)
 const days=new Set(p.pup?.days||[]).size
 const count=k=>Object.values(p.land).filter(x=>x===k).length+(p.inventory[k]||0)
 const models=Object.keys(catalog).filter(k=>!facility(k))
 const resources='<div class="supplies">'+Object.entries(p.resources).map(([k,n])=>`<span>${types[k]} <strong>${n}</strong></span>`).join('')+`<span>學習 ${days} 天</span><span>✦ ${p.bonus?.stars||0}</span></div>`
 const bag=stock.map(([k,n])=>`<button onclick="beginPlacement('${k}')">${catalog[k].name} ×${n}</button>`).join('')
 return `<div class="studio"><section class="scene">
 ${resources}${board()}
 ${building||item?'<div class="controls">':''}${building?`
 <b>${pending?'確認位置':'點選空地'} · ${catalog[building].name}</b>
 <button onclick="selected=moveFrom=pending=null;render()">取消</button>
 <button class="primary" ${pending?'':'disabled'} onclick="confirmPlot()">放這裡</button>`
 :item?`${thumb(item)}<b>${catalog[item].name}</b>${['house','bridge'].includes(item)?'<button onclick="turnPiece()">↔ 轉向</button>':''}<button onclick="moveFrom=clicked;render()">移動</button>${facility(item)?`<button onclick="yardPlay('${item}')">${item==='pool'?'玩水':'睡覺'}</button>`:''}<button onclick="putback()">收回</button><button aria-label="取消選取" onclick="clicked=null;render()">×</button>`
 :''}${building||item?'</div>':''}</section>
 </div>
 ${workshopOpen||revealModel?`<dialog aria-label="小小商店" oncancel="workshopOpen=false;revealModel=null;render()">
 ${revealModel?`<div class="celebrate"><h2>新模型完成！</h2>${thumb(revealModel)}<p>${catalog[revealModel].name}</p><button class="primary" onclick="beginPlacement(revealModel)">開始放置</button></div>`:
 `<div class="lid"><div class="row between"><h2>小小商店</h2><button onclick="go('world')">回地圖</button></div><small>已收藏 ${models.filter(count).length} / ${models.length} 種模型</small><br>${resources}<div class="aisles">${['建築模型','狗狗用品','特殊收藏'].map((n,i)=>`<button class="${aisle===i?'active':''}" onclick="aisle=${i};render()">${n}</button>`).join('')}</div></div>
 ${aisle?'<div class="pupShop"></div>':`${bag?'<h3>背包</h3><div class="row">'+bag+'</div>':''}
 ${Object.entries(catalog).filter(([k])=>!facility(k)).map(([k,v])=>`<div class="item">${thumb(k)}<div class="grow"><b>${v.name}</b>${count(k)?' ✓ ×'+count(k):''}${k==='bridge'?'<br><small>附小池塘，共占一格</small>':''}<br><small>${Object.entries(v.cost).map(([r,n])=>types[r]+' '+n).join(' · ')}</small><small>${Object.entries(v.cost).filter(([r,n])=>p.resources[r]<n).map(([r,n])=>' 缺'+types[r]+(n-p.resources[r])).join('')}</small></div><button ${Object.entries(v.cost).every(([r,n])=>p.resources[r]>=n)?'':'disabled'} onclick="craft('${k}')">製造</button></div>`).join('')}`}${bonusGuide()}`}</dialog>`:''}`
}
