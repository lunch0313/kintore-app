{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=v=>{const n=parseFloat(String(v).replace(/[０-９．]/g,c=>c==='．'?'.':String.fromCharCode(c.charCodeAt(0)-65248)));return isFinite(n)&&n>=0?n:0};
const f1=v=>String(Math.round(v*10)/10), f2=v=>String(Math.round(v*100)/100), md=s=>{const d=E.date(s);return (d.getMonth()+1)+'/'+d.getDate()}, wd=s=>'日月火水木金土'[E.date(s).getDay()];
const U={w:'kg',r:'回',s:'秒'}, PL={gym:'ジム',home:'家'}, NM=['胸','背中','肩','腕の前','腕の裏','もも前','もも裏・お尻','腹'], names=a=>a.map(m=>NM[m]).join('・');
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let ui={tab:'today',place:'gym',draft:{},ob:null,run:null,...ls.get('kin-ui3')};
const P0={gym:null,home:null,equip:[],swaps:{},gymOff:[],body:null,food:null};
let plan={...P0}, logs=[], bodies=[], meals=[], checks=[], foods=[], sets=[], runs=[], ready=false, col=null, note='', undoFn=null, late=false, wait=false, busy=false, armed='', sheetFn=null, CH=null;
const keep=()=>ls.set('kin-ui3',ui), clean=v=>JSON.parse(JSON.stringify(v));

/* ---------- 保存 ---------- */
const same=new Map();
function write(id,data){const p=(same.get(id)||Promise.resolve()).catch(()=>{}).then(()=>col?(data?col.doc(id).set(data):col.doc(id).delete()):local());same.set(id,p);return p}
// SOLO：Claudeの外に置く版。記録はこの端末の中だけに残る
const SOLO=!!window.KIN_SOLO, dump=()=>({plan,logs,bodies,meals,checks,foods,sets,runs});
function local(){try{localStorage.setItem('kin-local',JSON.stringify(dump()))}catch(e){throw{code:e?.name==='QuotaExceededError'?'quota_exceeded':'local'}}}
async function savePlan(p){const old=plan;plan=p;try{await write('plan',{type:'plan',...clean(p)});return true}catch(e){plan=old;fail(e);return false}}
async function saveLog(l){const old=logs;logs=[...logs.filter(x=>x.id!==l.id),l];try{await write(l.id,{type:'log',...clean(l)});return true}catch(e){logs=old;fail(e);return false}}
async function delLog(id){const old=logs;logs=logs.filter(x=>x.id!==id);try{await write(id,null);return true}catch(e){logs=old;fail(e);return false}}
async function saveRun(x){const old=runs;runs=[...runs.filter(y=>y.id!==x.id),x];try{await write(x.id,{type:'run',...clean(x)});return true}catch(e){runs=old;fail(e);return false}}
async function delRun(id){const old=runs;runs=runs.filter(x=>x.id!==id);try{await write(id,null);return true}catch(e){runs=old;fail(e);return false}}
async function put(name,type,rec,key='date'){const get={bodies:()=>bodies,meals:()=>meals,checks:()=>checks}[name],set=v=>{if(name==='bodies')bodies=v;else if(name==='meals')meals=v;else checks=v},old=get(),id=type[0]+'-'+rec[key];
  set([...old.filter(x=>x[key]!==rec[key]),...(rec.gone?[]:[rec])]);try{await write(id,rec.gone?null:{type,...clean(rec)});return true}catch(e){set(old);fail(e);return false}}
async function saveFoods(l,t=sets){const old=foods,ot=sets;foods=l;sets=t;try{await write('foods',{type:'foods',list:clean(l),sets:clean(t)});return true}catch(e){foods=old;sets=ot;fail(e);return false}}
function fail(e){say(e?.code==='local'?'この端末に保存できませんでした。Safariのプライベートブラウズを切って、もう一度押してください。':e?.code==='quota_exceeded'?'保存できる量の上限に達しました。古い記録を消してください。':'保存できませんでした。通信を確認して、もう一度押してください。入力は残っています。')}
let sayT=0;
function say(t,undo){note=t;undoFn=undo||null;clearTimeout(sayT);$('msg').innerHTML=t?`<span></span>${undo?'<button data-a="undo">元に戻す</button>':''}<button data-a="ok" aria-label="閉じる">×</button>`:'';if(t){$('msg').firstChild.textContent=t;if(undo)sayT=setTimeout(()=>say(''),7000)}}
function load(l){plan={...P0,...l.plan};logs=l.logs||[];bodies=l.bodies||[];meals=l.meals||[];checks=l.checks||[];foods=l.foods||[];sets=l.sets||[];runs=l.runs||[]}
function useLocal(){const l=ls.get('kin-local');if(l)load(l);ready=true;boot();if(SOLO)navigator.storage?.persist?.().catch?.(()=>{});else say('この端末だけに保存しています。Claudeにサインインすると、ほかの端末でも使えます。')}
async function connect(){
  if(SOLO)return useLocal();
  const slow=setTimeout(()=>{late=true;if(!ready)say('記録の読み込みに時間がかかっています。通信を確認してください。')},10000);
  let db=null,id=null;
  try{if(window.claude?.use){const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]);db=d;id=await u?.id()}}catch{}
  if(!db||!id){clearTimeout(slow);return useLocal()}
  col=db.collection('data/users/'+id);
  col.onSnapshot(s=>{
    if(s.metadata.fromCache&&!ready&&!s.docs.length)return;
    const L=[],B=[],Me=[],Ck=[],Ru=[],D=/^\d{4}-\d\d-\d\d$/;let P=null,Fo=[],Se=[];
    for(const d of s.docs){const v=clean(d.data());
      if(d.id==='plan')P=v;
      else if(v.type==='log'&&Array.isArray(v.items)&&D.test(v.date))L.push({...v,id:d.id});
      else if(v.type==='run'&&D.test(v.date)&&num(v.km)&&num(v.min))Ru.push({id:d.id,date:v.date,at:num(v.at),km:num(v.km),min:num(v.min)});
      else if(v.type==='body'&&D.test(v.date)&&num(v.w))B.push({date:v.date,w:num(v.w),bf:num(v.bf)});
      else if(v.type==='meal'&&D.test(v.date)&&Array.isArray(v.items))Me.push({date:v.date,items:v.items.map(i=>({...i,g:num(i.g),k:num(i.k),p:num(i.p),f:num(i.f),c:num(i.c)}))});
      else if(v.type==='check'&&D.test(v.week))Ck.push({week:v.week,fatigue:v.fatigue,rest:Array.isArray(v.rest)?v.rest:[]});
      else if(v.type==='foods'&&Array.isArray(v.list)){Fo=v.list;Se=Array.isArray(v.sets)?v.sets.filter(x=>x?.n&&Array.isArray(x.items)&&x.items.length):[]}}
    logs=L;bodies=B;meals=Me;checks=Ck;foods=Fo;sets=Se;runs=Ru;if(P)plan={...P0,...P};
    if(!s.metadata.fromCache){clearTimeout(slow);if(late){late=false;say('')}
      const o=ls.get('kin-local');
      if(o&&!o.sent){o.sent=true;ls.set('kin-local',o);if(!P&&(o.plan?.gym||o.plan?.home))savePlan({...P0,...o.plan});for(const l of o.logs||[])if(!L.some(x=>x.id===l.id))saveLog(l);for(const x of o.runs||[])if(!Ru.some(y=>y.id===x.id))saveRun(x);for(const x of o.bodies||[])if(!B.some(y=>y.date===x.date))put('bodies','body',x);for(const x of o.meals||[])if(!Me.some(y=>y.date===x.date))put('meals','meal',x);if((o.foods?.length||o.sets?.length)&&!Fo.length&&!Se.length)saveFoods(o.foods||[],o.sets||[])}}
    if(!ready){ready=true;boot()}else soft();
  },()=>{clearTimeout(slow);say(ready?'記録との接続が切れました。ページを開き直してください。':'記録を読み込めませんでした。ページを開き直してください。')});
}
function soft(){if(document.activeElement?.tagName==='INPUT'||$('dlg').open||busy)wait=true;else{wait=false;render()}}
addEventListener('focusout',()=>setTimeout(()=>wait&&soft(),60));
function boot(){const h=location.hash.slice(1);if(TABS[h])ui.tab=h;if(!TABS[ui.tab])ui.tab='today';if(!plan[ui.place])ui.place=plan.gym?'gym':plan.home?'home':ui.place;render(true)}

/* ---------- 共通の部品 ---------- */
// v: 部位ごとの濃さ 0〜1。act を渡すとタップで選べる
function body(v,{h=300,act,c='var(--hot)'}={}){
  const side=k=>`<svg viewBox="${k==='f'?0:724} 100 724 1260" ${act?'':'aria-hidden="true"'}>${BODY[k].map(([m,p])=>{const x=m>=0?v[m]:0;return `<path d="${p}" ${m<0?'class="z"':`data-m="${m}"${act?` data-a="${act}" data-v="${m}"`:''}${x>0?` style="fill:color-mix(in srgb,${c} ${Math.round(18+Math.min(1,x)*82)}%,#3b3e46)"`:''}`}/>`}).join('')}</svg>`;
  return `<div class="body" style="--h:${h}px">${side('f')}${side('b')}</div>`;
}
const musOf=a=>{const v=Array(8).fill(0);for(const x of a){x.m[1].forEach(m=>v[m]=Math.max(v[m],.3));x.m[0].forEach(m=>v[m]=1)}return v};
const X=(it,p)=>E.ex(it.ex,p||it.place||ui.place,it.k), th=(x,t=1)=>`<span class="th">${FIG.svg(x.id,x.m,t)}</span>`, big=x=>`<div class="bigfig">${FIG.svg(x.id,x.m,0,'mv')}</div>`;
const monday=(d=E.ymd())=>E.add(d,-((E.date(d).getDay()+6)%7)), check=()=>checks.find(c=>c.week===monday())||{week:monday(),fatigue:'ok',rest:[]};
const lastW=()=>bodies.length?bodies.reduce((a,b)=>b.date>a.date?b:a).w:0;
const ring=(p,html,sz)=>`<div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="var(--c2)" stroke-width="8"/><circle class="arc" cx="50" cy="50" r="44" fill="none" stroke="var(--hot)" stroke-width="8" stroke-linecap="round" stroke-dasharray="276.500" stroke-dashoffset="${276.5*(1-Math.min(1,Math.max(0,p)))}" ${p<=0?'opacity="0"':''}/></svg><div>${html}</div></div>`;
const dial=(id,v,u,step,wide)=>`<div class="dial"><button data-hold="${id}" data-s="${-step}" aria-label="${u}を減らす">−</button><label><input id="${id}" data-dial="${id}" class="${wide?'w4':''}" inputmode="decimal" value="${esc(v)}" aria-label="${u}">${u}</label><button data-hold="${id}" data-s="${step}" aria-label="${u}を増やす">＋</button></div>`;
// 消費カロリー。その日までで最後に量った体重を使う（なければ最初の体重）
const wAt=d=>{const B=[...bodies].sort((a,b)=>a.date<b.date?-1:1);return (B.filter(b=>b.date<=d).pop()||B[0])?.w||0};
const kcalL=l=>E.liftKcal(l.items,wAt(l.date)), kcalR=x=>E.runKcal(x,wAt(x.date)), k10=v=>Math.round(v/5)*5, kc=v=>'約'+k10(v).toLocaleString()+'kcal';
const pace=x=>{const t=Math.round(x.min*60/x.km);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'/km'}, dur=m=>m>=60?Math.floor(m/60)+'時間'+(Math.round(m%60)?Math.round(m%60)+'分':''):f1(m)+'分';
// 一定の日数、鍛えていない部位（休ませている部位は除く）。長い順
const gapL=()=>(E.gaps(logs)||[]).filter(g=>g.days>=E.GAP&&!check().rest.includes(g.m)).sort((a,b)=>b.days-a.days);
// 動く絵：始めと終わりの姿勢を往復
const still=matchMedia('(prefers-reduced-motion:reduce)');let last=0;
function anim(t){requestAnimationFrame(anim);if(t-last<33||document.hidden)return;last=t;for(const s of document.querySelectorAll('.fig.mv')){const id=s.dataset.fig;if(!id)continue;const c=t%3000/3000,k=still.matches?1:c<.1?0:c<.45?(c-.1)/.35:c<.6?1:c<.95?1-(c-.6)/.35:0;s.innerHTML=FIG.draw(id,E.ex(id).m,k*k*(3-2*k))}}
requestAnimationFrame(anim);

/* ---------- はじめの3問 ---------- */
function onboard(){
  const o=ui.ob||(ui.ob={step:0,place:null,goal:null,days:{gym:3,home:2}}),dots=`<div class="top">${o.step?'<button class="ic" data-a="obback" aria-label="戻る">‹</button>':'<span class="ic"></span>'}<div class="dots" aria-label="${o.step+1}/3">${[0,1,2].map(i=>`<i class="${i<=o.step?'on':''}"></i>`).join('')}</div><span class="ic"></span></div>`;
  if(o.step===0)return `<div class="w">${dots}${SOLO&&!homeApp()?'<div class="adv" style="margin-bottom:22px"><h3>先にホーム画面に追加してください</h3><p class="s">Safariの共有ボタン（□に↑）を押して「ホーム画面に追加」を選びます。追加したアイコンから開くと、記録が別々になりません。</p></div>':''}<h1>どこでトレーニングしますか？</h1><div class="pick"><button data-a="obplace" data-v="gym">${FIG.svg('lat',[[1],[]],0)}<span>ジム<small>マシンやバーベル</small></span></button><button data-a="obplace" data-v="home">${FIG.svg('pushup',[[0],[]],0)}<span>家<small>道具なしでもできる</small></span></button><button data-a="obplace" data-v="both">${FIG.svg('goblet',[[5],[]],1)}<span>ジムと家の両方<small>メニューを分けて作る</small></span></button></div>${SOLO?'<button class="pl" data-a="restore" style="margin-top:12px">控えから記録を戻す</button>':''}</div>`;
  if(o.step===1)return `<div class="w">${dots}<h1>どうなりたいですか？</h1><p class="s" style="margin-top:4px">種目や回数は、これに合わせてアプリが決めます。</p>${goals(o.goal,'obgoal')}</div>`;
  const row=p=>`<h2>${PL[p]}</h2>${days(p,o.days[p],'obdays')}`,ps=o.place==='both'?['gym','home']:[o.place];
  return `<div class="w">${dots}<h1>週に何回できそうですか？</h1><p class="s" style="margin-top:4px">1回45分までで組みます。はじめは週2〜3回がおすすめです。あとで変えられます。</p>${ps.map(row).join('')}</div><div class="foot w"><button class="go" data-a="obdone" ${busy?'disabled':''}>メニューを作る</button></div>`;
}
const homeApp=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const musV=f=>NM.map((_,i)=>f.includes(i)?1:0);
const days=(p,v,a)=>`<div class="nums">${[1,2,3,4,5].map(n=>`<button data-a="${a}" data-p="${p}" data-v="${n}" aria-pressed="${n===v}" aria-label="週${n}回">${n}</button>`).join('')}</div>`;
// ざっくりした目標の4択
const GF={big:'incdb',strong:'squat',lean:'legp',health:'bsq'},GS={big:'種目を多めに、8〜12回で',strong:'重めを少ない回数で',lean:'10〜15回でたくさん動く',health:'無理のない量で全身を'};
const goals=(v,a)=>`<div class="pick gl">${Object.entries(E.GOAL).map(([k,g])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${k===v}">${FIG.svg(GF[k],E.byId[GF[k]].m,1)}<span>${g.name}<small>${GS[k]}</small></span></button>`).join('')}</div>`;
const newPlan=(p,f,d,goal)=>({...(goal?{goal}:{}),kind:f.length?'part':'all',f,ex:p==='gym'?'bench':'pushup',level:'new',aim:E.GOAL[goal]?.aim||'size',days:d,mins:45,start:E.ymd(),end:E.add(E.ymd(),84)});

/* ---------- 今日 ---------- */
function draft(p=ui.place){
  const g=plan[p];if(!g)return null;const mine=logs.filter(l=>l.place===p),sig=JSON.stringify([g,plan.equip,plan.gymOff,plan.swaps,check(),mine.length,E.ymd()]),d=ui.draft[p];
  const begun=d?.items.some(i=>i.sets.some(s=>s.ok));
  if(d&&(d.sig===sig||(d.touched&&(begun||d.began===E.ymd()))))return d;
  return ui.draft[p]={sig,...E.menu(p,plan,logs,E.ymd(),check())};
}
const touch=d=>{d.touched=true;d.began??=E.ymd();keep()};
const setText=it=>{const s=it.sets.find(s=>!s.ok)||it.sets[0];return `${it.k==='w'?f2(num(s.w))+'<small>kg</small> ':''}${f2(num(s.r))}<small>${it.k==='s'?'秒':'回'}</small>`};
const label=d=>{const v=Array(8).fill(0);d.items.forEach(i=>X(i).m[0].forEach(m=>v[m]+=i.sets.length));const t=v.map((n,m)=>[n,m]).filter(a=>a[0]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(a=>a[1]);return t.length?names(t):'休み'};
const mins=d=>Math.max(5,Math.round(d.items.reduce((a,i)=>a+i.sets.length,0)*3/5)*5);
function today(){
  const g=plan[ui.place],d=draft(),both=plan.gym&&plan.home,wk=monday(),on=new Set([...logs,...runs].map(l=>l.date)),started=d.items.some(i=>i.sets.some(s=>s.ok)),c=check();
  const w=E.weekOf(g),done=logs.filter(l=>l.place===ui.place&&l.date>=w.from).length;
  const got=E.M.map(()=>0);d.items.forEach(i=>{const x=X(i);x.m[0].forEach(m=>got[m]+=i.sets.length);x.m[1].forEach(m=>got[m]+=i.sets.length/2)});const gp=gapL().filter(a=>got[a.m]<1),rt=runs.filter(x=>x.date===E.ymd()),kq=E.liftKcal(d.items,lastW());
  return `<div class="w"><div class="top">${both?`<div class="seg" style="flex:1">${['gym','home'].map(p=>`<button data-a="place" data-v="${p}" aria-pressed="${p===ui.place}">${PL[p]}</button>`).join('')}</div>`:`<h3>${PL[ui.place]}</h3>`}<button data-a="cond" style="font-size:14px">${c.fatigue==='tired'||c.rest.length?'体調に合わせ中':'体調'}</button></div>
  <div class="days">${[0,1,2,3,4,5,6].map(i=>{const x=E.add(wk,i);return `<div class="${on.has(x)?'on':''} ${x===E.ymd()?'td':''}">${'月火水木金土日'[i]}<b class="n">${+x.slice(8)}</b></div>`}).join('')}</div>
  <button style="display:block;width:100%;height:auto;background:none;padding:16px 0 10px" data-a="part" aria-label="今日鍛えるところを変える">${body(musOf(d.items.map(i=>X(i))),{h:225})}</button>
  <button data-a="part" style="display:block;margin:0 auto 14px;font-size:14px">今日鍛えるところを変える</button><h1>${d.items.length?label(d)+'の日':'今日できる種目がありません'}</h1><p class="s">${d.items.length}種目・約${mins(d)}分${kq?'・'+kc(kq):''}${done>=g.days?'・今週の分は終わっています':`・今週${done+1}/${g.days}回目`}${w.ph==='軽めの週'?'・軽めの週':''}</p>
  ${g.goal?'':`<div class="adv" style="margin-top:14px"><h3>目標と日数だけで、メニューを決められます</h3><p class="s">種目、重さ、回数、セット数はアプリが決めます。今までの記録はそのまま使います。</p><button data-a="prog">目標を選ぶ</button></div>`}
  ${gp.length?`<button class="gapb" data-a="gapgo"><span><b>${names(gp.slice(0,3).map(a=>a.m))}</b>${gp.length>3?'など':''}<small>${gp[0].never?'まだ鍛えていません':gp[0].days+'日鍛えていません'}</small></span><em>今日鍛える</em></button>`:''}
  <div style="margin-top:14px">${d.items.map((it,i)=>{const x=X(it);return `<button class="card" data-a="item" data-i="${i}">${th(x)}<span><h3>${esc(x.name)}</h3><small>${it.main?'目標の種目':names(x.m[0].slice(0,2))||'その他'}<br>${it.sets.length}セット</small></span><span class="r n">${setText(it)}</span></button>`}).join('')}</div>
  <button class="pl" data-a="addex" style="margin-top:8px">＋ 種目を追加</button>
  <h2>ランニング</h2>${rt.map(runCard).join('')}<button class="card" data-a="run"><span class="th">${FIG.svg('run',[[5],[6]],0)}</span><span><h3>${rt.length?'もう1本記録する':'走った記録をつける'}</h3><small>距離と時間から消費カロリーを出します</small></span><span style="font-size:22px">＋</span></button></div>
  <div class="foot w"><button class="go" data-a="start" ${d.items.length?'':'disabled'}>${started?'続きから':'はじめる'}</button></div>`;
}

/* ---------- トレーニング中 ---------- */
function runView(){
  const r=ui.run,d=draft(r.place);if(!d||!d.items.length){ui.run=null;return today()}
  r.i=Math.min(r.i,d.items.length-1);const it=d.items[r.i],x=X(it,r.place);r.j=Math.min(r.j,it.sets.length-1);const s=it.sets[r.j];
  const strip=`<div class="strip" id="strip">${d.items.map((a,i)=>{const y=X(a,r.place);return `<button data-a="jump" data-i="${i}" class="${i===r.i?'cur':''} ${a.sets.every(s=>s.ok)?'dn':''}" aria-label="${esc(y.name)}">${FIG.svg(y.id,y.m,1)}</button>`}).join('')}</div>`;
  const top=`<div class="top"><button class="ic" data-a="pause" aria-label="中断して戻る">‹</button><span class="s">${r.i+1} / ${d.items.length} 種目</span><button class="pl" style="width:auto;padding:0 4px" data-a="finish">終える</button></div>`;
  if(r.phase==='rest'){const nx=nextOf(d,r),y=nx&&X(d.items[nx[0]],r.place),q=nx&&d.items[nx[0]].sets[nx[1]];
    return `<div class="w">${top}${strip}<div class="rest"><h1>休憩</h1><div style="margin:18px 0">${ring(1,'<b class="n" id="left"></b>')}</div>${r.felt!=null&&d.items[r.felt]&&nextText(d.items[r.felt],r.place)?`<p class="nx"><small>${esc(X(d.items[r.felt],r.place).name)}の次回</small><b class="n">${nextText(d.items[r.felt],r.place)}</b></p>`:''}${nx?`<p class="s">次は</p><h3 style="font-size:19px">${esc(y.name)} ${nx[1]+1}セット目</h3><p class="n" style="font-size:19px">${y.k==='w'?f2(num(q.w))+'kg × ':''}${f2(num(q.r))}${y.k==='s'?'秒':'回'}</p>`:''}</div></div><div class="foot w two"><button data-a="more30" style="min-height:58px;border-radius:18px">＋30秒</button><button class="go" data-a="skip">次へ</button></div>`}
  if(r.phase==='feel')return `<div class="w">${top}${strip}${big(x)}<h1 style="margin-top:18px">あと何回できそうでしたか？</h1><p class="s">${r.trial?'次のセットの重さを、この答えに合わせて変えます。':'次の重さを決めるのに使います。'}</p><div class="pick" style="gap:10px">${[[4,'まだ余裕','あと4回以上'],[2,'ちょうどいい','あと2回くらい'],[0,'限界だった','もう無理']].map(([v,a,b])=>`<button data-a="feel" data-v="${v}" style="min-height:70px;grid-template-columns:1fr auto;padding:10px 20px">${a}<small>${b}</small></button>`).join('')}</div></div>`;
  if(r.phase==='done')return doneView(d,r);
  const pl=x.bar&&num(s.w)>=20?E.plates(num(s.w)):null,wu=it.sets.some(q=>q.ok)||it.test&&!num(s.w)?[]:E.warm(x,num(s.w));
  return `<div class="w">${top}${strip}<div class="${wu.length?'hw':''}">${big(x)}<h1 style="margin-top:14px;font-size:24px">${esc(x.name)}</h1><p class="s tp">${x.tip||''}</p>${wu.length?`<div class="wu"><b>先に準備運動</b><span class="n">${wu.map(a=>`${f2(a.w)}kg×${a.r}`).join('　')}</span></div>`:''}</div>
  <div class="sets">${it.sets.map((q,j)=>`<button data-a="set" data-j="${j}" class="${j===r.j?'cur':''} ${q.ok?'dn':''}" aria-label="${j+1}セット目">${q.ok?`${it.k==='w'?f2(num(q.w))+'×':''}${f2(num(q.r))} ✓`:j+1+'セット'}</button>`).join('')}</div>
  ${it.k==='w'?dial('dw',f2(num(s.w)),'kg',x.step,true):''}${dial('dr',f2(num(s.r)),it.k==='s'?'秒':'回',it.k==='s'?5:1)}
  <p class="vs" id="vs">${vsText(it,r.j)}</p>${x.bar?`<p class="s" style="text-align:center;margin-top:4px" id="plate">${pl?plText(pl):''}</p>`:''}</div>
  <div class="foot w"><button class="go" data-a="did">${s.ok?'直して次へ':'できた'}</button></div>`;
}
// 前回の同じセットと、今入っている値との差
function vsText(it,j){const l=E.lastOf(it.ex,logs);if(!l)return esc(it.note||'はじめての種目です');const p=l.sets[j]||l.sets[l.sets.length-1],q=it.sets[j],u=it.k==='s'?'秒':'回',g=(d,u)=>`<b>${d>0?'＋':'−'}${f2(Math.abs(d))}${u}</b>`,w=it.k==='w'?num(q.w)-num(p.w):0,r=num(q.r)-num(p.r);
  return `前回 ${it.k==='w'?f2(num(p.w))+'kg × ':''}${f2(num(p.r))}${u}<small>${md(l.date)}</small>${Math.abs(w)>.001?g(w,'kg'):''}${r?g(r,u):''}${!w&&!r?'<b>同じ</b>':''}`}
// 今日の結果を記録したとして、次回に出す内容
function nextText(i,p){const x=X(i,p),L=doneItems({items:[i]})[0];if(!L||i.main)return '';const n=E.sub(x,plan[p],[...logs,{date:E.ymd(),at:Date.now(),place:p,items:[L]}]).sets[0];return `${i.k==='w'?f2(n.w)+'kg × ':''}${n.r}${i.k==='s'?'秒':'回'}`}
const plText=p=>p.out.length?'片側に '+p.out.join(' + ')+' kg':'バーだけ（20kg）';
function nextOf(d,r){for(let j=0;j<d.items[r.i].sets.length;j++)if(!d.items[r.i].sets[j].ok)return[r.i,j];for(let n=1;n<=d.items.length;n++){const i=(r.i+n)%d.items.length,j=d.items[i].sets.findIndex(s=>!s.ok);if(j>=0)return[i,j]}return null}
function advance(){const r=ui.run,d=draft(r.place),n=nextOf(d,r);if(!n)r.phase='done';else{[r.i,r.j]=n;r.phase='set'}render(true)}
const doneItems=d=>d.items.map(i=>({ex:i.ex,k:i.k,rir:+(i.rir??2),sets:i.sets.filter(s=>s.ok).map(s=>({w:num(s.w),r:num(s.r)}))})).filter(i=>i.sets.length);
function doneView(d,r){
  const L=doneItems(d),xs=L.map(i=>X(i,r.place)),v=L.reduce((a,i)=>a+(i.k==='w'?i.sets.reduce((b,s)=>b+s.w*s.r,0):0),0);
  const pr=L.filter(i=>{const o=logs.flatMap(l=>l.items.filter(z=>z.ex===i.ex&&z.k===i.k));return o.length&&E.bestOf(i)>Math.max(...o.map(E.bestOf))+.01});
  const sk=E.streak([...logs,...runs,...(L.length?[{date:d.date||E.ymd()}]:[])]),nx=d.items.map(i=>[i,nextText(i,r.place)]).filter(a=>a[1]);
  return `<div class="w"><div class="top"><button class="ic" data-a="resume" aria-label="戻る">‹</button></div><h1 style="text-align:center">おつかれさまでした</h1>${sk>1?`<p class="s" style="text-align:center">${sk}週続けてトレーニングしています</p>`:''}<div style="margin:20px 0">${body(musOf(xs),{h:300})}</div>
  <div class="stats"><div><b class="n">${L.length}</b><small>種目</small></div><div><b class="n">${L.reduce((a,i)=>a+i.sets.length,0)}</b><small>セット</small></div><div><b class="n">${v?Math.round(v).toLocaleString():L.reduce((a,i)=>a+i.sets.reduce((b,s)=>b+s.r,0),0)}</b><small>${v?'kg 合計':'回・秒 合計'}</small></div></div>
  ${wAt(d.date||E.ymd())?`<p style="text-align:center">消費カロリー <b class="n" style="font-size:20px">${kc(E.liftKcal(L,wAt(d.date||E.ymd())))}</b></p>`:'<p class="s" style="text-align:center">「自分」で体重を入れると、消費カロリーも出ます。</p>'}
  ${pr.map(i=>`<div class="card" style="grid-template-columns:76px 1fr">${th(X(i,r.place))}<span><h3>自己ベスト更新</h3><small>${esc(X(i,r.place).name)}</small></span></div>`).join('')}
  ${nx.length?`<details><summary>次回の内容を見る</summary><table>${nx.map(([i,t])=>`<tr><td>${esc(X(i,r.place).name)}</td><td class="n">${t}</td></tr>`).join('')}</table></details>`:''}
  <label class="f"><span>日付</span><input type="date" id="ddate" value="${d.date||E.ymd()}" max="${E.ymd()}"></label></div><div class="foot w"><button class="go" data-a="save" ${L.length&&!busy?'':'disabled'}>記録する</button></div>`;
}

/* ---------- 食事 ---------- */
const mday=()=>ui.md&&ui.md<=E.ymd()&&ui.mdOn===E.ymd()?ui.md:E.ymd(), meal=()=>meals.find(x=>x.date===mday())||{date:mday(),items:[]};
const sum=m=>m.items.reduce((a,i)=>({k:a.k+i.k,p:a.p+i.p,f:a.f+i.f,c:a.c+i.c}),{k:0,p:0,f:0,c:0});
const findFood=n=>foods.find(x=>x.n===n)||FOODS.find(x=>x.n===n), one=x=>{const q=x.g?x.g/100:1;return{n:x.n,q:1,g:x.g||0,k:x.k*q,p:x.p*q,f:x.f*q,c:x.c*q}}, unit=n=>{const x=findFood(n);return x?.g||0};
// 何食分か。前の版の記録には q がないので、量か栄養の値から求める
const qty=i=>{if(i.q>0)return i.q;const u=unit(i.n);if(i.g&&u)return i.g/u;const x=findFood(i.n),h=x&&!x.g?x:null;return h?.k?i.k/h.k||1:h?.p?i.p/h.p||1:1};
function foodView(){
  if(!plan.food)return `<div class="w"><h1 style="margin-top:20px">食事も記録しますか？</h1><p class="s" style="margin-top:6px">食べたものを絵からタップするだけです。</p><div class="pick"><button data-a="food" data-v="protein" style="min-height:92px;grid-template-columns:76px 1fr">${FOODPIC['卵']}<span>たんぱく質だけ<small>筋肉づくりに必要な量だけ見る</small></span></button><button data-a="food" data-v="full" style="min-height:92px;grid-template-columns:76px 1fr">${FOODPIC['ごはん（白米）']}<span>カロリーも<small>体重も変えたい人向け</small></span></button><button data-a="food" data-v="off" style="min-height:70px;grid-template-columns:1fr"><span>使わない<small>あとから「自分」で変えられます</small></span></button></div></div>`;
  const d=mday(),m=meal(),s=sum(m),t=plan.body&&lastW()?E.food(plan.body,lastW()):null,ok=t&&!t.no,full=plan.food==='full',cnt=n=>m.items.filter(i=>i.n===n).reduce((a,i)=>a+qty(i),0);
  const R=(l,v,g,u)=>`<div>${ring(ok?v/g:0,`<b class="n">${Math.round(v).toLocaleString()}</b><small>${ok?'/ '+g.toLocaleString():''}${u}</small>`)}<p style="margin-top:6px">${l}</p></div>`;
  return `<div class="w"><div class="top"><button class="ic" data-a="mday" data-v="-1" aria-label="前の日">‹</button><h3>${d===E.ymd()?'今日':md(d)+'（'+wd(d)+'）'}</h3><button class="ic" data-a="mday" data-v="1" aria-label="次の日" ${d===E.ymd()?'disabled':''}>›</button></div>
  <div class="rings">${R('たんぱく質',s.p,t?.p,'g')}${full?R('カロリー',s.k,t?.k,'kcal'):''}</div>${full&&ok?`<p class="s" style="text-align:center">脂質 ${Math.round(s.f)}/${t.f}g・炭水化物 ${Math.round(s.c)}/${t.c}g</p>`:''}
  ${!t?'<button class="sec" data-a="editbody">体のデータを入れて目安を出す</button>':t.no||t.note?`<p class="s" style="text-align:center">${t.no||t.note}</p>`:''}
  ${sets.length?`<h2>いつものセット</h2>${sets.map((x,i)=>{const t=sum(x);return `<div class="set"><button data-a="eatset" data-i="${i}"><span class="pics">${x.items.slice(0,3).map(z=>FOODPIC[z.n]||FOODPIC.other).join('')}</span><span><h3>${esc(x.n)}</h3><small>${full?Math.round(t.k)+'kcal・':''}<span style="white-space:nowrap">たんぱく質 ${f1(t.p)}g</span></small></span><em>＋</em></button><button class="ic" data-a="setedit" data-i="${i}" aria-label="${esc(x.n)}を変える">✎</button></div>`}).join('')}`:''}
  <h2>タップで追加</h2><div class="foods">${[...foods,...FOODS].map(x=>{const c=cnt(x.n),o=one(x);return `<button data-a="eat" data-v="${esc(x.n)}">${c?`<em class="n">${f1(c)}</em>`:''}${FOODPIC[x.n]||FOODPIC.other}<span>${esc(x.n.replace(/（.*）/,'').replace(' 皮なし','').replace(' 脂身つき',''))}</span><small>${esc(x.u||'1食')}<br>${full?Math.round(o.k)+'kcal':f1(o.p)+'g'}</small></button>`}).join('')}<button data-a="newfood"><span style="font-size:30px;line-height:46px">＋</span><span>ほかの食べ物</span></button></div>
  ${m.items.length?`<h2>${d===E.ymd()?'今日':'この日'}食べたもの</h2><p class="s">名前を押すと、量や栄養の値を変えられます。</p>${m.items.map((i,n)=>{return `<div class="eat"><button class="et" data-a="emeal" data-i="${n}" aria-label="${esc(i.n)}の内容を変える"><h3>${esc(i.n)} <span class="s">✎</span></h3><small>${i.g?f1(i.g)+'g・':''}${full?Math.round(i.k)+'kcal・':''}たんぱく質 ${f1(i.p)}g</small></button><div><button data-a="amt" data-i="${n}" data-v="-1" aria-label="減らす">−</button><button data-a="amt" data-i="${n}" data-v="1" aria-label="増やす">＋</button><button style="width:auto;padding:0 12px;font-size:14px" data-a="rmeal" data-i="${n}" aria-label="${esc(i.n)}を削除">削除</button></div></div>`}).join('')}${m.items.length>1?'<button class="sec" data-a="setnew">この組み合わせをセットにする</button>':''}`:meals.some(x=>x.date===E.add(d,-1)&&x.items.length)?'<button class="sec" data-a="copyday">前の日と同じにする</button>':''}
  <details style="margin-top:20px"><summary>目安の決め方</summary><p class="s">${ok?`基礎代謝は約${t.base.toLocaleString()}kcal、1日の消費は約${t.tdee.toLocaleString()}kcalと推定しています。`:''}基礎代謝の式と活動量の倍率は「<a href="https://www.mhlw.go.jp/content/10904750/001316461.pdf">日本人の食事摂取基準（2025年版）</a>」、たんぱく質（体重1kgあたり1.6g）は<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/">49件の研究の分析</a>をもとにしています。体重が重い場合は、BMI25にあたる体重で計算します。減量は<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8471721">週0.5〜1%とする研究</a>の低いほうに合わせました。増量の＋300kcalと、2週間ごとの150kcalの調整は、このアプリで控えめに決めた値です。食品の値は「日本食品標準成分表（八訂）増補2023年」です。腎臓の病気などで食事の指導を受けている方は、そちらを優先してください。</p></details></div>`;
}

/* ---------- 記録 ---------- */
const bestV=(i,m)=>m==='est'&&i.k==='w'?E.bestOf(i):Math.max(...i.sets.map(s=>num(i.k==='w'?s.w:s.r)));
function pts(id,m='est'){const o=new Map();for(const l of [...logs].sort((a,b)=>a.date<b.date?-1:1))for(const i of l.items)if(i.ex===id&&i.sets.length){const v=bestV(i,m),p=o.get(l.date);o.set(l.date,{d:l.date,v:Math.max(v,p?.v||0),n:i.sets.length+(p?.n||0)})}return [...o.values()]}
const spark=P=>{const v=P.slice(-12).map(p=>p.v),a=Math.min(...v),b=Math.max(...v),q=v.map((y,i)=>`${4+(v.length>1?i/(v.length-1):.5)*76},${33-(b>a?(y-a)/(b-a):.5)*28}`);return `<svg class="sp" viewBox="0 0 84 38" aria-hidden="true"><polyline points="${q.join(' ')}" fill="none" stroke="var(--hot)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${q[q.length-1].split(',')[0]}" cy="${q[q.length-1].split(',')[1]}" r="4" fill="var(--hot)"/></svg>`};
function recView(){
  const sk=E.streak([...logs,...runs]),gv=ui.rv==='gap',ga=E.gaps(logs),wk=E.doneSets(logs,monday()),f=[...new Set([...(plan.gym?.f||[]),...(plan.home?.f||[])])],goal=NM.map((_,i)=>f.includes(i)?10:4),mo=ui.mo||E.ymd().slice(0,7),[y,m]=mo.split('-').map(Number),n=new Date(y,m,0).getDate(),pad=(new Date(y,m-1,1).getDay()+6)%7,by=d=>[...logs,...runs].filter(l=>l.date===d);
  const ex=[...new Map([...logs].sort((a,b)=>a.date<b.date?1:-1).flatMap(l=>l.items.map(i=>[i.ex,E.ex(i.ex,l.place,i.k)]))).values()],tot=wk.reduce((a,b)=>a+b,0),low=goal.map((g,i)=>[g-wk[i],i]).filter(a=>a[0]>=1).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);
  return `<div class="w"><div class="seg"><button data-a="rv" data-v="wk" aria-pressed="${!gv}">今週鍛えた</button><button data-a="rv" data-v="gap" aria-pressed="${gv}">鍛えていない</button></div>${gv?gapView(ga):`<h1 style="margin-top:18px;font-size:24px">今週鍛えたところ</h1><p class="s">${tot?low.length?'これから鍛えたいのは '+names(low.slice(0,3))+(low.length>3?'など':''):'全身の目安に届きました':'トレーニングすると、ここに色がつきます'}</p><button style="display:block;width:100%;height:auto;background:none;padding:16px 0 0" data-a="weeksets" aria-label="部位ごとのセット数を見る">${body(wk.map((v,i)=>v/goal[i]),{h:280})}</button><p class="s" style="text-align:center">濃いほど、週の目安に近づいています</p>`}${sk?`<div class="stk"><b class="n">${sk}</b><span>週続けてトレーニング中${[...logs,...runs].some(l=>l.date>=monday())?'':'<small>今週も1回やると、のびます</small>'}</span></div>`:''}
  ${burnView()}${runs.length?`<h2>ランニング</h2>${(()=>{const P=runPts(),W=runs.filter(x=>x.date>=monday());return `<button class="card" data-a="runs"><span class="th">${FIG.svg('run',[[5],[6]],0)}</span><span><h3>今週 ${f1(W.reduce((a,x)=>a+x.km,0))}km</h3><small>${W.length}回・これまで${runs.length}回</small></span>${spark(P)}</button>`})()}`:''}
  <div class="top" style="margin-top:26px"><button class="ic" data-a="mo" data-v="-1" aria-label="前の月">‹</button><h3>${y}年${m}月</h3><button class="ic" data-a="mo" data-v="1" aria-label="次の月" ${mo>=E.ymd().slice(0,7)?'disabled':''}>›</button></div>
  <div class="cal">${[...'月火水木金土日'].map(d=>`<small>${d}</small>`).join('')}${'<i></i>'.repeat(pad)}${Array.from({length:n},(_,i)=>{const d=mo+'-'+String(i+1).padStart(2,'0');return by(d).length?`<button class="on n" data-a="day" data-v="${d}" aria-label="${m}月${i+1}日の記録">${i+1}</button>`:`<i class="n ${d===E.ymd()?'td':''}">${i+1}</i>`}).join('')}</div>
  <h2>種目ごとの伸び</h2>${ex.length?ex.map(x=>{const P=pts(x.id),df=P[P.length-1]&&Math.max(...P.map(p=>p.v))-P[0].v;return `<button class="card" data-a="exd" data-v="${esc(x.id)}">${th(x)}<span><h3>${esc(x.name)}</h3><small>${P.length>1&&df>0?`＋${f1(df)}${U[x.k]}`:`${P.length}回記録`}</small></span>${spark(P)}</button>`}).join(''):'<p class="s">まだ記録がありません。</p>'}
  ${logs.length||runs.length?'<button class="pl" data-a="copy" style="margin-top:14px">全記録を表形式でコピー</button>':''}</div>`;
}
// 鍛えていない部位：青いほど長くあいている
const COLD='#4da3ff';
function gapView(ga){
  if(!ga)return `<h1 style="margin-top:18px;font-size:24px">鍛えていないところ</h1><p class="s">トレーニングを記録すると、最後に鍛えてからの日数が出ます。</p><div style="margin-top:16px">${body(NM.map(()=>0),{h:280})}</div>`;
  const rest=check().rest,L=[...ga].sort((a,b)=>b.days-a.days),n=gapL();
  return `<h1 style="margin-top:18px;font-size:24px">鍛えていないところ</h1><p class="s">${n.length?names(n.slice(0,3).map(a=>a.m))+(n.length>3?'など、':'は、')+E.GAP+'日以上あいています':`${E.GAP}日以上あいているところはありません`}</p><div style="padding-top:16px">${body(ga.map(g=>g.days<E.GAP||rest.includes(g.m)?0:g.days>=14?1:.55),{h:280,c:COLD})}</div><p class="lg s"><i style="background:color-mix(in srgb,${COLD} 63%,#3b3e46)"></i>7日以上　<i style="background:${COLD}"></i>14日以上</p>
  <div class="rows" style="margin-top:12px">${L.map(g=>`<div class="gr"><span>${NM[g.m]}</span><span ${g.days>=E.GAP&&!rest.includes(g.m)?`style="color:${COLD};font-weight:700"`:''}>${rest.includes(g.m)?'休ませ中・':''}${g.never?'まだ鍛えていません':g.days?g.days+'日前':'今日'}</span></div>`).join('')}</div>${n.length?'<button class="sec" data-a="gapgo">あいているところを今日鍛える</button>':''}`;
}
function burnView(){
  const L=logs.filter(l=>l.date>=monday()),R=runs.filter(x=>x.date>=monday());if(!bodies.length)return logs.length||runs.length?'<h2>今週の消費カロリー</h2><button class="sec" data-a="weigh" style="margin-top:0">体重を入れると計算できます</button>':'';
  const a=L.reduce((t,l)=>t+kcalL(l),0),b=R.reduce((t,x)=>t+kcalR(x),0);
  return `<h2>今週の消費カロリー</h2><div class="burn"><b class="n">${k10(a+b).toLocaleString()}<small>kcal</small></b><div>筋トレ <span class="n">${k10(a).toLocaleString()}</span><br>ランニング <span class="n">${k10(b).toLocaleString()}</span></div></div><details><summary>計算のしかた</summary><p class="s">運動の強さ（METs）×体重×時間で計算した、おおよその値です。じっとしていても使う分を含みます。強さは<a href="https://pacompendium.com/">2024年版の身体活動の一覧</a>をもとに、ランニングは速さから、筋トレは重りを使う種目を3.5、自重の種目を3.0としています。筋トレの時間は、休憩を含めて1セット3分として見積もっています。実際の消費は人によって変わります。食事の目標は、ふだんの動きをもとに計算しているので、ここの数字は足していません。</p></details>`;
}
const runPts=()=>{const o={};for(const x of runs)o[x.date]=(o[x.date]||0)+x.km;return Object.keys(o).sort().map(d=>({d,v:o[d]}))};
const runCard=x=>`<button class="card" data-a="run" data-v="${esc(x.id)}"><span class="th">${FIG.svg('run',[[5],[6]],0)}</span><span><h3>${f2(x.km)}km・${dur(x.min)}</h3><small>${pace(x)}${kcalR(x)?'・'+kc(kcalR(x)):''}</small></span><span class="s">✎</span></button>`;
let hot=[],sel=-1;
function draw(){
  const svg=$('ch');if(!svg||!svg.clientWidth||!CH?.P.length)return;const {P,g,u}=CH,W=svg.clientWidth,H=210,L=36,R=14,T=22,B=26,vs=P.map(p=>p.v).concat(g||[]),a=Math.min(...vs),b=Math.max(...vs),raw=Math.max(b-a,u==='kg'?2:4)/3,mg=10**Math.floor(Math.log10(raw)),st=[1,2,2.5,5,10].map(n=>n*mg).find(n=>n>=raw&&(u==='kg'||Number.isInteger(n)))||10*mg,lo=Math.max(0,Math.floor(a/st-.2)*st),hi=Math.ceil(b/st+.2)*st,sp=Math.max(1,E.diff(P[0].d,P[P.length-1].d)),X=d=>P.length===1?(L+W-R)/2:L+8+(W-L-R-16)*E.diff(P[0].d,d)/sp,Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
  let s='';for(let v=lo;v<=hi+1e-6;v+=st)s+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--c2)"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${f1(v)}</text>`;
  if(g)s+=`<line x1="${L}" x2="${W-R}" y1="${Y(g)}" y2="${Y(g)}" stroke="var(--sub)" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${L+4}" y="${Y(g)-7}">目標 ${f1(g)}${u}</text>`;
  hot=P.map(p=>({...p,x:X(p.d),y:Y(p.v)}));if(sel>=0&&hot[sel])s+=`<line x1="${hot[sel].x}" x2="${hot[sel].x}" y1="${T}" y2="${H-B}" stroke="var(--sub)"/>`;
  s+=`<polyline points="${hot.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="var(--hot)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  hot.forEach((p,i)=>{if(hot.length<=30||i===hot.length-1||i===sel)s+=`<circle cx="${p.x}" cy="${p.y}" r="${i===sel?7:5}" fill="var(--hot)" stroke="#17181b" stroke-width="2"/>`});
  s+=P.length===1?`<text x="${hot[0].x}" y="${H-5}" text-anchor="middle">${md(P[0].d)}</text>`:`<text x="${L}" y="${H-5}">${md(P[0].d)}</text><text x="${W-R}" y="${H-5}" text-anchor="end">${md(P[P.length-1].d)}</text>`;
  svg.innerHTML=s;const q=hot[sel]||hot[hot.length-1];if($('tip'))$('tip').innerHTML=`<b class="n big">${f1(q.v)}</b>${u}　<small>${md(q.d)}（${wd(q.d)}）</small>`;
}
const chart=(P,g,u,name)=>{CH={P,g,u};sel=-1;return `<p id="tip"></p><svg class="ch" id="ch" role="img" tabindex="0" aria-label="${esc(name)}の推移。数値は下の表にあります"></svg>`};
const ro=new ResizeObserver(draw), watch=()=>{ro.disconnect();if($('ch')){ro.observe($('ch'));draw()}};

/* ---------- 自分 ---------- */
const liftG=()=>['gym','home'].filter(p=>plan[p]&&E.isLift(plan[p])).map(p=>[p,plan[p]]), gName=(g,p)=>{const x=E.ex(g.ex,p);return `${x.name} ${x.k==='w'?f2(g.tw)+'kg':g.tr+U[x.k]}`};
function meView(){
  const b=plan.body,w=lastW(),R=E.review({plan,logs,bodies,meals}).filter(r=>r.act||!r.good),ps=['gym','home'].filter(p=>plan[p]),G=liftG(),t=E.trend(bodies),row=(a,l,v,x='')=>`<button data-a="${a}" ${x}>${l}<span>${v} ›</span></button>`;
  const adv=R.filter(r=>r.act).slice(0,2);
  return `<div class="w"><h1 style="margin-top:8px">自分</h1>
  ${SOLO&&logs.length+runs.length+meals.length>=3&&(!ls.get('kin-bak')||E.diff(ls.get('kin-bak'),E.ymd())>=30)?'<div class="adv"><p>記録の控えを保存しておくと、消えても戻せます。</p><button data-a="backup">控えを保存する</button></div>':''}${adv.map(r=>`<div class="adv"><p>${esc(r.t)}</p><button data-a="apply" data-act="${r.act}" data-v="${r.v??''}">${r.b}</button></div>`).join('')}
  <h2>体重</h2>${b?`<div style="background:var(--c1);border-radius:20px;padding:14px"><div style="display:flex;justify-content:space-between;align-items:end"><p><b class="n big">${w?f1(w):'–'}</b> kg</p><p class="s" style="text-align:right">${b.goal?`目標 ${f1(b.goal)}kg`:{lose:'減らす',keep:'維持する',gain:'増やす'}[b.aim]}${t!=null?`<br>週${t>=.05?'+':''}${f1(Math.abs(t)<.05?0:t)}%`:''}</p></div><div class="two" style="margin-top:10px"><button data-a="weigh">今日の体重</button><button data-a="wchart" ${bodies.length>1?'':'disabled'}>グラフ</button></div></div>`:'<button class="card" style="grid-template-columns:1fr auto" data-a="editbody"><span><h3>体のデータを入れる</h3><small>体重の変化と食事の目安が出ます</small></span><span>›</span></button>'}
  <h2>重さの目標</h2>${G.map(([p,g])=>{const s=E.schedule(g,logs),x=E.ex(g.ex,p),u=U[x.k],c=E.curMax(g);return `<button class="card" data-a="goal" data-p="${p}">${th(x)}<span><h3>${esc(gName(g,p))}</h3><small>${s.reached?'達成しました':`${md(g.end)}まで・今 ${f1(s.best)}${u}`}</small></span><span>${ringS((s.best-c)/Math.max(.1,s.target-c))}</span></button>`}).join('')}${ps.filter(p=>!E.isLift(plan[p])).map(p=>`<button class="sec" data-a="goal" data-p="${p}" style="background:var(--c1)">＋ ${ps.length>1?PL[p]+'の':''}目標を立てる</button>`).join('')}
  <h2>トレーニング</h2><div class="rows">${row('prog','目標と日数',(E.goalOf(plan[ps[0]])?.name||'目標は未設定')+'<br>'+ps.map(p=>(ps.length>1?PL[p]:'')+'週'+plan[p].days+'回').join('・'))}${row('weekmenu','1週間のメニュー','見る')}${row('where','場所と道具',ps.map(p=>PL[p]).join('と'))}</div>
  <h2>食事と体</h2><div class="rows">${row('foodset','食事管理',{full:'カロリーも',protein:'たんぱく質だけ',off:'使わない'}[plan.food]||'未設定')}${b?row('editbody','体のデータ',`${f1(b.h)}cm・${E.ageOf(b)}歳`):''}</div>
  ${SOLO?`<h2>記録の控え</h2><p class="s" style="margin-bottom:10px">記録はこのiPhoneの中だけにあります。アイコンやSafariのデータを消すと、記録も消えます。</p><div class="rows">${row('backup','控えを保存する',ls.get('kin-bak')?md(ls.get('kin-bak'))+'に保存':'まだありません')}${row('restore','控えから戻す','')}</div>`:''}
  <details style="margin-top:24px"><summary>メニューの決め方</summary><p class="s">目標と日数から、次のように決めています。<br>・<b>セット数</b>：筋肉を大きくする目標は、1部位あたり週10セット（<a href="https://acsm.org/resistance-training-guidelines-update-2026/">ACSM 2026年の指針</a>）を目指します。力の目標は週6セット、引き締めは8セット、健康は4セットが基本です。はじめは少なめから増やし、日数が多いときは増やし、時間に入らないときは減らします。<br>・<b>重さと回数</b>：力の目標は、同じ指針の「最大の約8割の重さで2〜3セット、週2回以上」に近づくよう、6〜8回で組みます（<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10933212/">8割の重さは、ベンチプレスで9回ほどが限界</a>）。健康の目標の8〜12回は<a href="https://www.mhlw.go.jp/content/001195869.pdf">厚生労働省のガイド</a>に合わせました。<br>・<b>数え方</b>：主に使う部位は1セット、補助の部位は<a href="https://sportrxiv.org/index.php/server/preprint/view/460">0.5セット</a>と数えます。</p><p class="s" style="margin-top:8px">最大重量は「重量×（1＋回数÷30）」の推定式で、回数が多いほど誤差が大きくなります。週10セット以外のセット数、引き締めの10〜15回、腕と腹を少なめにする配分、種目の選び方、はじめての種目の重さの上げ下げ、1週間に伸ばす量、4週ごとの軽めの週、準備運動の重さ（本番の4割・6割・8割）、限界が2回続いたら約1割軽くする調整は、このアプリの設定です。医師やトレーナーの指導に代わるものではありません。痛みがあるときは中止してください。</p><p class="s" style="margin-top:8px">体の図：react-native-body-highlighter（MIT License）</p></details></div>`;
}
const ringS=p=>`<svg width="44" height="44" viewBox="0 0 100 100" style="transform:rotate(-90deg)"><circle cx="50" cy="50" r="40" fill="none" stroke="var(--c2)" stroke-width="14"/>${p>0?`<circle cx="50" cy="50" r="40" fill="none" stroke="var(--hot)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${251*Math.min(1,p)} 260"/>`:''}</svg>`;

/* ---------- 下から出る画面 ---------- */
function sheet(fn){sheetFn=fn;const d=$('dlg');d.innerHTML='<div class="w"><button class="x" data-a="close" aria-label="閉じる">×</button>'+fn()+'</div>';if(!d.open)d.showModal();watch()}
const re=()=>{const d=$('dlg'),y=d.scrollTop,o=[...d.querySelectorAll('details')].map(x=>x.open);sheet(sheetFn);d.querySelectorAll('details').forEach((x,i)=>x.open=o[i]);d.scrollTop=y};
const shut=()=>{if($('dlg').open)$('dlg').close()};
$('dlg').addEventListener('close',()=>{sheetFn=null;CH=null;armed='';render()});
const itemSheet=i=>()=>{const d=draft(),it=d.items[i],x=X(it);return `<h2>${esc(x.name)}</h2>${big(x)}<p style="margin-top:12px">${x.tip||''}</p><p class="s">${names(x.m[0])}${x.m[1].length?'（補助に'+names(x.m[1])+'）':''}${it.note?'<br>'+esc(it.note):''}</p>
  <div class="two" style="margin-top:14px"><button data-a="nset" data-i="${i}" data-v="-1" ${it.sets.length<2?'disabled':''}>セットを減らす</button><button data-a="nset" data-i="${i}" data-v="1">セットを増やす</button></div><p class="s" style="text-align:center;margin-top:8px">今は${it.sets.length}セット</p>
  <button class="sec" data-a="swap" data-i="${i}">別の種目に替える</button>${E.byId[x.id]&&!it.main?`<button class="sec" data-a="goal" data-p="${ui.place}" data-v="${x.id}">この種目で目標を立てる</button>`:''}<button class="pl" data-a="rmex" data-i="${i}">今日は外す</button>`};
const chooser=(act,i)=>()=>{const d=draft(),cur=i==null?null:X(d.items[i]),used=d.items.map(x=>x.ex),c=E.X.filter(x=>x.place===ui.place&&!used.includes(x.id)&&(!x.need||plan.equip.includes(x.need))&&!(x.eq&&plan.gymOff.includes(x.eq))),sc=x=>cur?x.m[0].filter(m=>cur.m[0].includes(m)).length*2+(x.p===cur.p?1:0):0;c.sort((a,b)=>sc(b)-sc(a)||a.m[0][0]-b.m[0][0]);
  return `<h2>${cur?'どれに替えますか？':'種目を追加'}</h2>${c.map(x=>`<button class="card" data-a="${act}" data-i="${i??''}" data-v="${x.id}">${th(x)}<span><h3>${x.name}</h3><small>${names(x.m[0])}</small></span><span></span></button>`).join('')}<label class="f"><span>ここにない種目</span><input id="own" maxlength="30" placeholder="種目名"></label><button class="sec" data-a="${act}" data-i="${i??''}" data-own="1">この名前で使う</button>`};
const condSheet=()=>{const c=check();return `<h2>今週の体調</h2><div class="two"><button class="opt" style="min-height:64px" data-a="fat" data-v="ok" aria-pressed="${c.fatigue!=='tired'}">いつもどおり</button><button class="opt" style="min-height:64px" data-a="fat" data-v="tired" aria-pressed="${c.fatigue==='tired'}">疲れ気味</button></div><h2>休ませたいところ</h2><p class="s">${c.rest.length?names(c.rest)+'を使う種目を外します':'痛みや張りのあるところをタップ'}</p><div style="margin:14px 0">${body(musV(c.rest),{h:300,act:'resty'})}</div><p class="s">痛みが続くときは、医療機関に相談してください。</p><button class="go" data-a="close" style="margin-top:14px">メニューに反映</button>`};
const partSheet=()=>{const f=ui.ts,d=draft(),n=d.items.filter(i=>i.sets.some(s=>s.ok)).length,m=f.length?E.dayMenu(ui.place,plan,logs,f,d.items.filter(i=>i.sets.some(s=>s.ok)),E.ymd(),check()):null;return `<h2>今日鍛えたいところ</h2><p class="s">${f.length?names(f)+(f.length>=3?'（3つまで）':''):'体の図をタップ。3つまで選べます'}</p><div style="margin:14px 0">${body(musV(f),{h:320,act:'tsmus'})}</div>${m?`<p class="s" style="margin-bottom:12px">${m.items.length}種目・約${mins(m)}分${n?`。始めた${n}種目はそのまま残ります`:''}${m.miss.length?`<br>${names(m.miss)}の種目は、今の道具や体調、時間では入れられません`:''}</p>`:''}<button class="go" data-a="tssave" ${m?.items.length?'':'disabled'}>今日のメニューを変える</button>${d.part?'<button class="pl" data-a="tsreset">いつものメニューに戻す</button>':''}<p class="s" style="margin-top:8px">変わるのは今日だけです。</p>`};
const progPlan=v=>{const n={...plan};for(const p of['gym','home']){const g=plan[p];if(!g)continue;const L=E.isLift(g),nw=!L&&(g.goal!==v.goal||g.end<=E.ymd());n[p]={...g,goal:v.goal,days:v.days[p],f:v.f,mins:v.mins,level:v.level,kind:L?'lift':v.f.length?'part':'all',aim:L?g.aim:E.GOAL[v.goal].aim,...(nw?{start:E.ymd(),end:E.add(E.ymd(),84)}:{})}}return n};
// 1週間のメニューを日ごとに並べる
function weekList(p,pl){const g=pl[p],w=E.week(p,pl,E.ymd(),check());return w.days.map((l,i)=>{const v=Array(8).fill(0);for(const a of l)E.ex(a.ex,p).m[0].forEach(m=>v[m]+=a.n);const t=v.map((n,m)=>[n,m]).filter(a=>a[0]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(a=>a[1]);
  return `<div class="wd"><h3>${i+1}日目<small>${t.length?names(t)+'・約'+Math.max(5,Math.round(l.reduce((a,b)=>a+b.n,0)*3/5)*5)+'分':'できる種目がありません'}</small></h3>${l.map(a=>{const x=E.ex(a.ex,p);if(a.main)return `<p>${esc(x.name)}<span>目標の種目</span></p>`;const s=E.sub(x,g,logs,a.n),q=s.sets[0];return `<p>${esc(x.name)}<span class="n">${x.k==='w'&&!s.first?f2(q.w)+'kg ':''}${q.r}${x.k==='s'?'秒':'回'} × ${a.n}セット</span></p>`}).join('')}</div>`}).join('')}
// 選んだ日数で、目標の目安の量に届くか
function reach(p,pl){const g=pl[p],G=E.goalOf(g);if(!G)return '';const d=E.fullDays(g),both=pl.gym&&pl.home;return !both&&!E.enough(g,g.days)?`週${g.days}回・${g.mins}分では、目安の量（1部位あたり週${G.full}セット）より少なくなります。${d?`週${d}回なら届きます。`:''}続けられる日数で大丈夫です。`:''}
const progSheet=()=>{const v=ui.pf,ps=['gym','home'].filter(p=>plan[p]),n=v.goal&&progPlan(v),sm='style="font-size:15px;font-family:inherit;font-weight:700;height:56px"';
  return `<h2>どうなりたいですか？</h2>${goals(v.goal,'pfgoal')}${ps.map(p=>`<h2>${ps.length>1?PL[p]+'は':''}週に何回？</h2>${days(p,v.days[p],'pfday')}${n&&reach(p,n)?`<p class="s" style="margin-top:8px">${reach(p,n)}</p>`:''}`).join('')}
  <details style="margin-top:14px"><summary>もっと細かく決める（決めなくても大丈夫です）</summary><h3>特に鍛えたいところ</h3><p class="s">${v.f.length?names(v.f):'選ばないと全身になります'}</p><div style="margin:12px 0">${body(musV(v.f),{h:260,act:'pfmus'})}</div><h3>1回の時間</h3><div class="nums" style="grid-template-columns:repeat(3,1fr)">${[30,45,60].map(m=>`<button ${sm} data-a="pfmin" data-v="${m}" aria-pressed="${v.mins===m}">${m}分</button>`).join('')}</div><h3 style="margin-top:18px">筋トレ歴</h3><div class="nums" style="grid-template-columns:repeat(3,1fr)">${[['new','はじめて'],['mid','半年以上'],['adv','2年以上']].map(([k,l])=>`<button ${sm} data-a="pflv" data-v="${k}" aria-pressed="${v.level===k}">${l}</button>`).join('')}</div></details>
  ${n?`${ps.map(p=>`<h2>${ps.length>1?PL[p]+'の':''}1週間のメニュー</h2>${weekList(p,n)}<p class="s" style="margin-top:8px">${short(p,n)}</p>`).join('')}<p class="s" style="margin-top:8px">はじめての種目の重さは、1セットごとの感想に合わせてアプリが決めます。${v.goal==='lean'?'体重も減らしたいときは、「自分」の体重から体のデータを入れると、食事の目安も出ます。':''}</p>`:'<p class="s" style="margin-top:16px">目標を選ぶと、メニューができます。</p>'}<div class="foot"><button class="go" data-a="pfsave" ${n&&!busy?'':'disabled'}>このメニューにする</button></div>`};
const weekMenu=()=>{const ps=['gym','home'].filter(p=>plan[p]);return `${ps.map(p=>`<h2>${ps.length>1?PL[p]+'の':''}1週間のメニュー</h2>${weekList(p,plan)}`).join('')}<p class="s" style="margin-top:10px">重さと回数は、記録に合わせて毎回変わります。</p><button class="sec" data-a="prog">目標と日数を変える</button>`};
function short(p,pl){const w=E.week(p,pl,E.ymd(),check()),n=w.noGear;return n.length?`${names(n)}を主に鍛える種目は、今の道具にはありません。`:''}
const whereSheet=()=>`<h2>場所</h2><div class="two">${['gym','home'].map(p=>`<button class="opt" style="min-height:60px" data-a="wh" data-v="${p}" aria-pressed="${!!plan[p]}">${PL[p]}</button>`).join('')}</div>${plan.home?`<h2>家にあるもの</h2><div class="two"><button class="opt" style="min-height:60px" data-a="eq" data-v="db" aria-pressed="${plan.equip.includes('db')}">ダンベル</button><button class="opt" style="min-height:60px" data-a="eq" data-v="bar" aria-pressed="${plan.equip.includes('bar')}">懸垂バー</button></div>`:''}${plan.gym?`<h2>ジムにないものを消す</h2><p class="s">別の種目に置き換わります。</p>${E.GYM.map(q=>{const x=E.X.find(x=>x.eq===q),o=plan.gymOff.includes(q);return `<button class="card" data-a="gear" data-v="${q}" aria-pressed="${!o}" style="${o?'opacity:.4':''}">${th(x)}<h3>${q}</h3><span>${o?'なし':'✓'}</span></button>`}).join('')}`:''}`;
const foodSet=()=>`<h2>食事管理</h2><div class="pick" style="margin-top:0">${[['protein','たんぱく質だけ'],['full','カロリーも'],['off','使わない']].map(([v,l])=>`<button data-a="food" data-v="${v}" aria-pressed="${plan.food===v}" style="min-height:64px;grid-template-columns:1fr;padding:10px 20px">${l}</button>`).join('')}</div><p class="s" style="margin-top:12px">「使わない」にしても、記録は消えません。</p>`;
// 目標：今と目標を入れると、無理のない期限を計算
function goalSheet(){const g=ui.gf,x=E.ex(g.ex),k=x.k,u=k==='s'?'秒':'回',list=E.X.filter(z=>z.place===g.place&&(!z.need||plan.equip.includes(z.need))&&!(z.eq&&plan.gymOff.includes(z.eq))).sort((a,b)=>E.GOALS[g.place].includes(b.id)-E.GOALS[g.place].includes(a.id));
  const known=E.lastOf(x.id,logs),now=`<h3>今できるのは</h3>${k==='w'?dial('cw',f2(g.cw),'kg',x.step,true):''}${dial('cr',f2(g.cr),u,k==='s'?5:1)}`;
  return `<h2>${x.name}の目標</h2><div class="strip">${list.map(z=>`<button data-a="gex" data-v="${z.id}" class="${z.id===x.id?'cur':''}" aria-label="${z.name}">${FIG.svg(z.id,z.m,1)}</button>`).join('')}</div>
  ${known?'':now}<h3 style="margin-top:20px">目標は</h3>${k==='w'?dial('tw',f2(g.tw),'kg',x.step,true)+`<p class="s" style="text-align:center;margin-top:6px">1回挙げられる重さ</p>`:dial('tr',f2(g.tr),u,k==='s'?5:1)}
  <div id="gres" style="margin:20px 0 14px">${goalRes()}</div>${known?`<details><summary>今の力は記録から計算しています（直す）</summary>${now}</details>`:''}<button class="go" data-a="gsave" ${busy?'disabled':''}>この目標にする</button>${E.isLift(plan[g.place])?`<button class="pl" data-a="gdel">${armed==='gdel'?'もう一度押すと、目標をやめます':'目標をやめる'}</button>`:''}`}
const gObj=()=>{const g=ui.gf,k=E.ex(g.ex).k;return {...plan[g.place],kind:'lift',ex:g.ex,cw:num(g.cw),cr:num(g.cr),tw:k==='w'?num(g.tw):0,tr:k==='w'?1:num(g.tr),start:E.ymd()}};
function goalRes(){const o=gObj(),j=E.judge({...o,end:E.add(E.ymd(),84)});if(E.curMax(o)<=0||j.level==='done')return `<div class="adv"><h3>${E.curMax(o)<=0?'今できる数字を入れてください':'もう届いている計算です'}</h3><p class="s">${E.curMax(o)<=0?'':'目標を上げてみましょう。'}</p></div>`;
  const w=Math.max(2,j.need),nat=E.add(E.ymd(),w*7),end=ui.gf.end||nat,left=E.diff(E.ymd(),end)/7,r=E.judge({...o,end},undefined,Math.max(1,left)),y=E.date(end).getFullYear();
  return `<div class="adv"><p class="s">無理のないペースなら 約${w}週間</p><h3 style="font-size:24px">${y!==E.date(E.ymd()).getFullYear()?y+'年':''}${E.date(end).getMonth()+1}月${E.date(end).getDate()}日ごろに達成</h3>${r.level==='over'?'<p style="margin-top:6px">この日付だと急ぎすぎです。毎週の伸びには上限をかけるので、届かない見込みです。</p>':r.level==='hard'?'<p style="margin-top:6px">少し攻めたペースです。休養をしっかり取りましょう。</p>':''}<details ${ui.gf.end?'open':''}><summary>期限を自分で決める</summary><input type="date" id="gend" aria-label="期限" value="${end}" min="${E.add(E.ymd(),14)}" max="${E.add(E.ymd(),730)}"></details></div>`}
function bodySheet(){const b=ui.bf,p=(id,o)=>`<div class="nums" style="grid-template-columns:repeat(${o.length},1fr)">${o.map(([v,l])=>`<button data-a="bset" data-f="${id}" data-v="${v}" aria-pressed="${b[id]===v}" style="font:inherit;font-weight:700;font-size:15px;height:56px">${l}</button>`).join('')}</div>`;
  const W=`<h2>今の体重</h2>${dial('bw',f1(num(b.w)),'kg',.5,true)}`;
  return `<h2>体重をどうしたいですか？</h2>${p('aim',[['lose','減らす'],['keep','維持'],['gain','増やす']])}${plan.body?'':W}${b.aim!=='keep'?`<h2>目標の体重</h2>${dial('bg',f1(num(b.goal)||num(b.w)),'kg',.5,true)}`:''}${plan.body?`<details style="margin-top:14px"><summary>体重・身長・年齢などを直す</summary>${W}`:''}<h2>身長</h2>${dial('bh',f1(num(b.h)),'cm',1,true)}<h2>年齢</h2>${dial('ba',num(b.age),'歳',1)}<h2>性別</h2><p class="s">基礎代謝の計算に使います。</p>${p('sex',[['m','男性'],['f','女性']])}<h2>ふだんの動き</h2>${p('act',[['low','座りがち'],['mid','よく動く'],['high','体を使う仕事']])}${plan.body?'</details>':''}<button class="go" data-a="bsave" style="margin-top:22px" ${busy?'disabled':''}>保存する</button>${plan.body?`<button class="pl" data-a="bdel">${armed==='bdel'?'もう一度押すと、体の設定を消します':'体のデータを使わない'}</button>`:''}<p class="s" style="margin-top:8px">持病がある方、妊娠中や授乳中の方は、食事や運動の量を医師に相談してください。</p>`}
const weighSheet=()=>`<h2>今日の体重</h2>${dial('tw0',f1(num(ui.wv)),'kg',.1,true)}<button class="go" data-a="wsave" style="margin-top:18px">記録する</button>`;
const wchart=()=>`<h2>体重の動き</h2>${chart([...bodies].sort((a,b)=>a.date<b.date?-1:1).slice(-120).map(b=>({d:b.date,v:b.w})),plan.body?.goal||0,'kg','体重')}<details><summary>表で見る</summary><table>${[...bodies].sort((a,b)=>a.date<b.date?1:-1).map(b=>`<tr><td>${b.date.replaceAll('-','/')}</td><td>${f1(b.w)}kg</td><td><button data-a="wdel" data-v="${b.date}">消す</button></td></tr>`).join('')}</table></details>`;
const exSheet=id=>()=>{const l=logs.flatMap(l=>l.items.map(i=>[i,l])).find(a=>a[0].ex===id);if(!l)return '<h2>記録がありません</h2>';const x=E.ex(id,l[1].place,l[0].k),m=ui.gm||'est',P=pts(id,m),g=['gym','home'].map(p=>plan[p]).find(g=>g&&E.isLift(g)&&g.ex===id),gv=g?x.k==='w'?m==='est'?E.tgtMax(g):num(g.tw):num(g.tr):0;
  return `<h2>${esc(x.name)}</h2>${big(x)}${x.k==='w'?`<div class="seg" style="margin:14px 0"><button data-a="gm" data-v="est" aria-pressed="${m==='est'}">推定の最大重量</button><button data-a="gm" data-v="top" aria-pressed="${m==='top'}">使った重さ</button></div>`:'<div style="height:14px"></div>'}${chart(P,gv,U[x.k],x.name)}<details><summary>表で見る</summary><table>${[...P].reverse().map(p=>`<tr><td>${p.d.replaceAll('-','/')}</td><td>${f1(p.v)}${U[x.k]}</td><td>${p.n}セット</td></tr>`).join('')}</table></details>`};
const weekSheet=()=>{const w=E.doneSets(logs,monday()),ps=['gym','home'].filter(p=>plan[p]),nd=ps.map(p=>E.week(p,plan,E.ymd(),check()).need),f=ps.flatMap(p=>plan[p].f||[]);return `<h2>今週のセット数</h2><table><tr><th>部位</th><th>やった</th><th>目安</th></tr>${NM.map((n,i)=>`<tr><td>${n}</td><td>${f1(w[i])}</td><td>${ps.every(p=>plan[p].goal)?nd.reduce((a,n)=>a+n[i],0):f.includes(i)?10:4}</td></tr>`).join('')}</table>`};
const daySheet=d=>()=>`<h2>${md(d)}（${wd(d)}）</h2>${runs.filter(x=>x.date===d).map(runCard).join('')}${logs.filter(l=>l.date===d).map(l=>`<div style="margin:12px 0">${body(musOf(l.items.map(i=>E.ex(i.ex,l.place,i.k))),{h:190})}</div>${kcalL(l)?`<p class="s" style="text-align:center">筋トレの消費 ${kc(kcalL(l))}</p>`:''}${l.items.map(i=>{const x=E.ex(i.ex,l.place,i.k);return `<div class="card">${th(x)}<span><h3>${esc(x.name)}</h3><small>${i.sets.map(s=>i.k==='w'?f2(num(s.w))+'×'+num(s.r):num(s.r)+U[i.k]).join('、')}</small></span><span></span></div>`}).join('')}<div class="two" style="margin-top:10px"><button data-a="edlog" data-v="${esc(l.id)}">直す</button><button data-a="dellog" data-v="${esc(l.id)}">消す</button></div>`).join('')||(runs.some(x=>x.date===d)?'':'<p class="s">記録はありません。</p>')}`;
const editSheet=()=>{const l=ui.ed;return `<h2>記録を直す</h2><label class="f"><span>日付</span><input type="date" id="edd" value="${l.date}" max="${E.ymd()}"></label>${l.items.map((i,a)=>`<h3 style="margin-top:20px">${esc(E.ex(i.ex,l.place,i.k).name)}</h3>${i.sets.map((s,j)=>`<div class="ed"><span class="n">${j+1}</span>${i.k==='w'?`<div class="u"><input data-ed="${a},${j},w" inputmode="decimal" value="${num(s.w)}" aria-label="重さ"><em>kg</em></div>`:'<span></span>'}<div class="u"><input data-ed="${a},${j},r" inputmode="decimal" value="${num(s.r)}" aria-label="回数"><em>${i.k==='s'?'秒':'回'}</em></div><button class="ic" data-a="eddel" data-i="${a}" data-j="${j}" aria-label="このセットを消す">×</button></div>`).join('')}`).join('')}<button class="go" data-a="edsave" style="margin-top:22px">保存する</button>`};
const newFood=()=>{const o=foods.find(x=>x.n===ui.ef);return `<h2>${o?'登録した食べ物を変える':'ほかの食べ物'}</h2><p class="s">${o?'次に追加する分から変わります。これまでの記録はそのままです。':'パッケージの栄養成分表示を見て、1食分を入れてください。次からはタップで選べます。'}</p><label class="f"><span>名前</span><input id="nn" maxlength="40" value="${esc(o?.n||'')}"></label><div class="two">${[['np','たんぱく質','g','p'],['nk','カロリー','kcal','k'],['nf','脂質','g','f'],['nc','炭水化物','g','c']].map(([i,l,u,k])=>`<label class="f"><span>${l}</span><div class="u"><input id="${i}" inputmode="decimal" value="${o?f1(o[k]):''}"><em>${u}</em></div></label>`).join('')}</div><p id="nerr" class="s" role="alert" style="margin-top:10px"></p><button class="go" data-a="${o?'savefood':'addfood'}" style="margin-top:10px">${o?'変更を保存する':'追加する'}</button>${o?'<button class="pl" data-a="efcancel">やめる</button>':foods.length?`<h2>登録したもの</h2>${foods.map(x=>`<div class="eat"><div><h3>${esc(x.n)}</h3><small>${Math.round(x.k)}kcal・たんぱく質 ${f1(x.p)}g</small></div><div><button style="width:auto;font-size:14px;padding:0 12px" data-a="efood" data-v="${esc(x.n)}">変える</button><button style="width:auto;font-size:14px;padding:0 12px" data-a="forget" data-v="${esc(x.n)}">消す</button></div></div>`).join('')}`:''}`};
const NU=[['mp','たんぱく質','g','p'],['mk','カロリー','kcal','k'],['mf','脂質','g','f'],['mc','炭水化物','g','c']];
const mealSheet=()=>{const v=ui.me,t=v.amt/v.b.amt;return `<h2>食べた内容を変える</h2><label class="f"><span>名前</span><input id="mn" maxlength="40" value="${esc(v.n)}"></label><h3 style="margin-top:18px">食べた量</h3>${dial('mq',f1(v.amt),v.g?'g':'食分',v.g?10:.5,true)}<p class="s" style="margin-top:8px">量を変えると、下の値も合わせて変わります。</p><div class="two">${NU.map(([i,l,u,k])=>`<label class="f"><span>${l}</span><div class="u"><input id="${i}" data-nu="${k}" inputmode="decimal" value="${f1(v.b[k]*t)}"><em>${u}</em></div></label>`).join('')}</div><button class="go" data-a="msave" style="margin-top:20px">変更を保存する</button><button class="pl" data-a="mdel">この記録を削除</button>`};
const backSheet=()=>`<h2>控えを保存する</h2><p class="s">「ファイルに保存」を選ぶと、iCloud Driveなどに残せます。体重や食事の記録も入っているので、人に送らないでください。</p><button class="go" data-a="bakfile" style="margin-top:16px">ファイルに保存する</button><button class="sec" data-a="bakcopy">文字でコピーする</button><p id="bmsg" class="s" role="status" style="margin-top:10px"></p>`;
const restSheet=()=>`<h2>控えから戻す</h2><p class="s">今ある記録に、控えの記録を足します。同じ日の体重と食事、メニューの設定は、控えの内容になります。</p><label class="f"><span>控えのファイル</span><input type="file" id="bfile" accept=".json,application/json,text/plain" style="padding-top:12px"></label><label class="f"><span>または、コピーした文字を貼り付け</span><input id="btext" autocomplete="off"></label><p id="bmsg" class="s" role="alert" style="margin-top:10px"></p><button class="go" data-a="bakload" style="margin-top:10px">戻す</button>`;
const isL=v=>Array.isArray(v)?v:[],DAY=/^\d{4}-\d\d-\d\d$/;
function readBack(t){let o;try{o=JSON.parse(t)}catch{return null}if(o?.app!=='kin'||!o.data)return null;const d=o.data,N=v=>typeof v==='number'&&isFinite(v)&&v>=0,F=i=>i&&typeof i.n==='string'&&[i.g,i.k,i.p,i.f,i.c].every(N);
  return{plan:d.plan&&typeof d.plan==='object'?d.plan:null,logs:isL(d.logs).filter(l=>l&&typeof l.id==='string'&&DAY.test(l.date)&&PL[l.place]&&isL(l.items).length&&l.items.every(i=>typeof i?.ex==='string'&&U[i.k]&&isL(i.sets).length&&i.sets.every(s=>N(s?.w)&&N(s?.r)))),runs:isL(d.runs).filter(x=>x&&typeof x.id==='string'&&DAY.test(x.date)&&x.km>0&&x.min>0),bodies:isL(d.bodies).filter(b=>b&&DAY.test(b.date)&&b.w>0),meals:isL(d.meals).filter(m=>m&&DAY.test(m.date)&&isL(m.items).every(F)),checks:isL(d.checks).filter(c=>c&&DAY.test(c.week)&&Array.isArray(c.rest)),foods:isL(d.foods).filter(F),sets:isL(d.sets).filter(s=>typeof s?.n==='string'&&isL(s.items).length&&s.items.every(F))}}
const bakText=()=>JSON.stringify({app:'kin',v:1,at:E.ymd(),data:dump()}),baked=t=>{ls.set('kin-bak',E.ymd());shut();say(t)};
const runSheet=()=>{const v=ui.rf;return `<h2>${v.id?'ランニングを直す':'ランニングを記録'}</h2><div class="bigfig">${FIG.svg('run',[[5],[6]],0,'mv')}</div><h3 style="margin-top:14px">距離</h3>${dial('rk',f2(v.km),'km',.5,true)}<h3 style="margin-top:14px">時間</h3>${dial('rm',f2(v.min),'分',1,true)}<div id="rres" style="min-height:76px;margin-top:14px">${runRes()}</div><label class="f" style="margin-top:0"><span>日付</span><input type="date" id="rdate" value="${v.date}" max="${E.ymd()}"></label><button class="go" data-a="runsave" style="margin-top:18px">${v.id?'変更を保存する':'記録する'}</button>${v.id?'<button class="pl" data-a="rundel">この記録を消す</button>':''}`};
const runBad=v=>!(v.km>0)||!(v.min>0)?'距離と時間を入れてください。':v.km>300||v.min>2880||v.km/(v.min/60)>25?'速すぎるか、長すぎます。距離と時間を確認してください。':'';
function runRes(){const v=ui.rf,b=runBad(v);if(b)return `<p class="s" style="text-align:center">${b}</p>`;const k=kcalR(v);return `<div class="stats" style="grid-template-columns:1fr 1fr;margin:0"><div><b class="n">${pace(v).replace('/km','')}</b><small>1kmあたり</small></div><div>${k?`<b class="n">${k10(k).toLocaleString()}</b><small>kcal（約）</small>`:'<small>「自分」で体重を入れると消費カロリーが出ます</small>'}</div></div>`}
const runsSheet=()=>{if(!runs.length)return '<h2>ランニング</h2><p class="s">記録がありません。</p>';return `<h2>走った距離</h2>${chart(runPts(),0,'km','走った距離')}${[...runs].sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.at-a.at).map(x=>`<p class="s" style="margin-top:14px">${md(x.date)}（${wd(x.date)}）</p>${runCard(x)}`).join('')}`};
// 食事のセット。編集のときは、その日食べたものも候補に出して足せる
const setSheet=()=>{const v=ui.se;return `<h2>${v.old?'セットを変える':'いつものセットを作る'}</h2><p class="s">${v.old?'その日に食べたものも、ここで足せます。':'次から1回のタップでまとめて追加できます。'}</p><label class="f"><span>名前</span><input id="sn" maxlength="20" value="${esc(v.n)}"></label><div class="chips" style="margin-top:10px">${['朝ごはん','昼ごはん','夜ごはん','間食'].map(n=>`<button data-a="sname" data-v="${n}" aria-pressed="${v.n===n}">${n}</button>`).join('')}</div><h2>入れるもの</h2>${v.items.map((x,i)=>`<button class="card pickf" data-a="stog" data-i="${i}" aria-pressed="${x.on}"><span>${FOODPIC[x.i.n]||FOODPIC.other}</span><span><h3>${esc(x.i.n)}</h3><small>${x.i.g?f1(x.i.g)+'g・':''}${Math.round(x.i.k)}kcal・<span style="white-space:nowrap">たんぱく質 ${f1(x.i.p)}g</span></small></span><span>${x.on?'✓':''}</span></button>`).join('')}<p id="serr" class="s" role="alert" style="margin-top:10px"></p><button class="go" data-a="setsave" style="margin-top:10px">${v.old?'変更を保存する':'セットを作る'}</button>${v.old?'<button class="pl" data-a="setdel">このセットを消す</button>':''}`};
const joinFood=(L,o)=>{const i=L.find(i=>i.n===o.n&&!!i.g===!!o.g),q=qty(o);if(i){i.q=qty(i)+q;for(const k of['g','k','p','f','c'])i[k]+=o[k]}else L.push({...o,q});return L};

/* ---------- 画面 ---------- */
const TABS={today:['今日','<path d="M3 12h18M6 7v10M18 7v10M9 9v6M15 9v6"/>',()=>today()],food:['食事','<path d="M7 3v7a2 2 0 002 2v9M5 3v5M9 3v5M11 3v7a2 2 0 01-2 2M17 3c-2 1-3 4-3 7h3v11"/>',foodView],log:['記録','<path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4"/>',recView],me:['自分','<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-5 3-8 7-8s7 3 7 8"/>',meView]};
let was='';
function render(top){
  if(!ready)return;const m=$('main'),y=m.scrollTop,has=plan.gym||plan.home,run=has&&ui.run;if(ui.tab==='food'&&plan.food==='off')ui.tab='today';if(has&&!plan[ui.place])ui.place=plan.gym?'gym':'home';
  const o=[...m.querySelectorAll('details')].map(d=>d.open);m.innerHTML=!has?onboard():run?runView():TABS[ui.tab][2]();
  const key=!has?'ob':run?'run':ui.tab;if(!top&&key===was){m.scrollTop=y;m.querySelectorAll('details').forEach((d,i)=>d.open=!!o[i])}else m.scrollTop=0;was=key;
  $('nav').innerHTML=!has||run?'':Object.entries(TABS).filter(([k])=>k!=='food'||plan.food!=='off').map(([k,[t,i]])=>`<button data-a="tab" data-v="${k}" ${k===ui.tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${t}</button>`).join('');
  const c=m.querySelector('#strip .cur');if(c)c.parentElement.scrollLeft=c.offsetLeft-140;keep();clock();
}
function go(t){ui.tab=t;try{history.replaceState(null,'','#'+t)}catch{}render(true)}
function clock(){const r=ui.run;if(r?.phase!=='rest')return;const l=Math.ceil((r.end-Date.now())/1000);if(l<=0){advance();return}const e=$('left');if(e){e.textContent=Math.floor(l/60)+':'+String(l%60).padStart(2,'0');const a=document.querySelector('.rest .arc');if(a)a.setAttribute('stroke-dashoffset',276.5*(1-Math.min(1,l/r.len)))}}
setInterval(clock,250);

/* ---------- 操作 ---------- */
// ダイヤル（−／＋と直接入力）の値の置き場所
const runSet=()=>{const r=ui.run,d=draft(r.place);return [d,d.items[r.i],r.j]};
const BIND={
  dw:v=>setRun('w',v), dr:v=>setRun('r',v),
  cw:v=>gset('cw',v), cr:v=>gset('cr',v), tw:v=>gset('tw',v), tr:v=>gset('tr',v),
  bw:v=>ui.bf.w=v, bg:v=>ui.bf.goal=v, bh:v=>ui.bf.h=v, ba:v=>ui.bf.age=v, tw0:v=>ui.wv=v,
  rk:v=>{ui.rf.km=v;$('rres').innerHTML=runRes()}, rm:v=>{ui.rf.min=v;$('rres').innerHTML=runRes()},
  mq:v=>{const m=ui.me;m.amt=v;if(v>0)for(const [i,,,k] of NU)$(i).value=f1(m.b[k]*v/m.b.amt)},
};
function setRun(f,v){const [d,it,j]=runSet();it.sets.forEach((s,n)=>{if(n===j||(n>j&&!s.ok))s[f]=v});touch(d);if(f==='w'){const x=X(it,ui.run.place),p=x.bar&&v>=20&&E.plates(v);if($('plate'))$('plate').textContent=p?plText(p):''}if($('vs'))$('vs').innerHTML=vsText(it,j)}
function gset(f,v){ui.gf[f]=v;ui.gf.end=null;$('gres').innerHTML=goalRes()}
function bump(b){const id=b.dataset.hold,i=$(id),v=Math.max(0,Math.round((num(i.value)+ +b.dataset.s)*100)/100);i.value=v;BIND[id](v)}
let hT=0,hI=0;const stopHold=()=>{clearTimeout(hT);clearInterval(hI)};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-hold]');if(b){stopHold();hT=setTimeout(()=>{hI=setInterval(()=>b.isConnected?bump(b):stopHold(),90)},420)}if(e.target.closest('#ch'))near(e)});
for(const n of['pointerup','pointercancel','pointerleave','contextmenu'])document.addEventListener(n,stopHold);
document.addEventListener('pointermove',e=>{if(e.target.closest?.('#ch'))near(e)});
const near=e=>{const r=$('ch').getBoundingClientRect(),x=e.clientX-r.left;if(hot.length){sel=hot.reduce((b,p,i)=>Math.abs(p.x-x)<Math.abs(hot[b].x-x)?i:b,0);draw()}};
const toggle3=(a,v)=>{if(a.includes(v))return a.filter(x=>x!==v);if(a.length>=3){say('選べるのは3つまでです。');return a}return [...a,v]};
async function setCheck(o){if(await put('checks','check',{...check(),...o},'week'))re()}
async function upd(n){if(busy)return false;busy=true;const ok=await savePlan(n);busy=false;return ok}
const pick=e=>{if(!e.own)return E.byId[e.v];const n=$('own').value.trim();if(!n){$('own').focus();return null}return E.X.find(x=>x.name===n&&x.place===ui.place)||E.custom(n,ui.place)};
function readFood(old){const n=$('nn').value.trim(),v=i=>num($(i).value),x={n,g:0,k:v('nk'),p:v('np'),f:v('nf'),c:v('nc')},no=(t,i)=>{$('nerr').textContent=t;$(i).focus();return null};if(!n)return no('名前を入れてください。','nn');if(!x.k&&!x.p)return no('たんぱく質かカロリーを入れてください。','np');if([...FOODS,...foods].some(y=>y.n===n&&n!==old))return no('同じ名前の食べ物があります。別の名前にしてください。','nn');return x}
async function eatSave(items,msg){const o=clean(meal());if(await put('meals','meal',{date:o.date,items})){render();if(msg)say(msg,async()=>{await put('meals','meal',o);render()})}}
const A={
  tab:e=>{if(note&&!note.startsWith('この端末'))say('');go(e.v)}, ok:()=>say(''), undo:async()=>{const f=undoFn;say('');if(f)await f()}, close:shut,
  obplace:e=>{const o=ui.ob;o.place=e.v;o.step=1;render(true)}, obback:()=>{ui.ob.step--;render(true)}, obgoal:e=>{ui.ob.goal=e.v;ui.ob.step=2;render(true)}, obdays:e=>{ui.ob.days[e.p]=+e.v;render()},
  obdone:async()=>{const o=ui.ob,n={...plan,gym:null,home:null};for(const p of o.place==='both'?['gym','home']:[o.place])n[p]=newPlan(p,[],o.days[p],o.goal||'health');if(await upd(n)){ui.ob=null;ui.place=n.gym?'gym':'home';ui.draft={};go('today')}},
  place:e=>{ui.place=e.v;render(true)}, cond:()=>sheet(condSheet), fat:e=>setCheck({fatigue:e.v}), resty:e=>{const r=check().rest,v=+e.v;setCheck({rest:r.includes(v)?r.filter(x=>x!==v):[...r,v]})},
  part:()=>{const d=draft(),v=musOf(d.items.map(i=>X(i)));ui.ts=d.part||NM.map((_,i)=>i).filter(i=>v[i]===1).slice(0,3);sheet(partSheet)}, tsmus:e=>{ui.ts=toggle3(ui.ts,+e.v);re()},
  tssave:()=>{const d=draft(),m=E.dayMenu(ui.place,plan,logs,ui.ts,d.items.filter(i=>i.sets.some(s=>s.ok)),E.ymd(),check());if(!m.items.length)return;const old=clean(d),p=ui.place;d.items=m.items;d.part=[...ui.ts];touch(d);shut();say('今日のメニューを変えました。',()=>{ui.draft[p]=old;render()})},
  tsreset:()=>{const p=ui.place,k=draft().items.filter(i=>i.sets.some(s=>s.ok));delete ui.draft[p];if(k.length){const d=draft();d.items=[...k,...d.items.filter(i=>!k.some(z=>z.ex===i.ex))];touch(d)}shut()},
  item:e=>sheet(itemSheet(+e.i)), addex:()=>sheet(chooser('doadd')), swap:e=>sheet(chooser('doswap',+e.i)),
  nset:e=>{const d=draft(),s=d.items[e.i].sets;if(+e.v>0)s.push({...s[s.length-1],ok:false});else if(s.length>1)s.pop();touch(d);re()},
  rmex:e=>{const d=draft(),[x]=d.items.splice(e.i,1);touch(d);shut();say(X(x).name+'を外しました。',()=>{d.items.splice(e.i,0,x);keep();render()})},
  doadd:e=>{const x=pick(e);if(!x)return;const d=draft();d.items.push(E.sub(x,plan[ui.place],logs));touch(d);shut()},
  doswap:e=>{const x=pick(e);if(!x)return;const d=draft(),o=d.items[e.i];d.items[e.i]={...E.sub(x,plan[ui.place],logs,o.sets.length),slot:o.slot};touch(d);shut();if(o.slot&&E.byId[x.id])savePlan({...plan,swaps:{...plan.swaps,[o.slot]:x.id}})},
  start:()=>{const d=draft();ui.run={place:ui.place,i:0,j:0,phase:'set'};say('');const n=nextOf(d,ui.run);if(n)[ui.run.i,ui.run.j]=n;else ui.run.phase='done';touch(d);render(true)},
  pause:()=>{ui.run=null;render(true)}, jump:e=>{const r=ui.run,s=draft(r.place).items[e.i].sets.findIndex(s=>!s.ok);r.i=+e.i;r.j=Math.max(0,s);r.phase='set';render(true)}, set:e=>{ui.run.j=+e.j;render()},
  did:()=>{const [d,it,j]=runSet(),r=ui.run;if(!num(it.sets[j].r)){say('回数を入れてください。');return}const was=it.sets[j].ok;it.sets[j].ok=true;touch(d);if(note)say('');if(was){advance();return}r.trial=false;if(it.sets.every(s=>s.ok)){r.phase='feel'}else if(it.first&&!it.main){r.trial=true;r.phase='feel'}else rest(it);render(true)},
  feel:e=>{const [d,it,j]=runSet();it.rir=+e.v;if(ui.run.trial){const w=E.tune(X(it,ui.run.place),num(it.sets[j].w),it.rir);for(const s of it.sets)if(!s.ok)s.w=w;if(it.rir<4)it.first=false;ui.run.trial=false}touch(d);if(nextOf(d,ui.run)){const n=ui.run.i;rest(it);ui.run.felt=it.sets.every(s=>s.ok)?n:null;render(true)}else advance()},
  skip:()=>advance(), more30:()=>{const r=ui.run;r.end+=30000;r.len+=30;clock()}, finish:()=>{ui.run.phase='done';render(true)}, resume:()=>{const r=ui.run,n=nextOf(draft(r.place),r);if(n)[r.i,r.j]=n;r.phase='set';render(true)},
  save:async()=>{const r=ui.run,d=draft(r.place),items=doneItems(d);if(busy||!items.length)return;busy=true;render();const l={id:'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),date:d.date||E.ymd(),at:Date.now(),place:r.place,items},ok=await saveLog(l);busy=false;if(!ok){render();return}delete ui.draft[r.place];ui.run=null;ui.mo=null;go('log');say('記録しました。')},
  food:async e=>{if(await upd({...plan,food:e.v})){shut();render(true);if(e.v==='off')say('食事管理をオフにしました。「自分」からいつでも戻せます。')}}, foodset:()=>sheet(foodSet),
  mday:e=>{const d=E.add(mday(),+e.v);if(d<=E.ymd()){ui.md=d;ui.mdOn=E.ymd();render(true)}},
  eat:async e=>{const x=findFood(e.v),o=one(x),m=clean(meal());joinFood(m.items,o);await eatSave(m.items,`${x.n}を追加しました。`)},
  backup:()=>sheet(backSheet), restore:()=>sheet(restSheet),
  bakfile:async()=>{const n='kintore-'+E.ymd()+'.json',f=new File([bakText()],n,{type:'application/json'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});baked('控えを書き出しました。');return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);baked('控えを書き出しました。')}catch(e){if(e?.name!=='AbortError')$('bmsg').textContent='ファイルに保存できませんでした。「文字でコピーする」を使ってください。'}},
  bakcopy:async()=>{try{await navigator.clipboard.writeText(bakText());baked('コピーしました。メモなどに貼り付けて保存してください。')}catch{$('bmsg').textContent='コピーできませんでした。'}},
  bakload:async()=>{const f=$('bfile').files[0],t=f?await f.text():$('btext').value.trim(),d=t&&readBack(t);if(!d){$('bmsg').textContent=t?'この内容は控えとして読めませんでした。':'ファイルを選ぶか、文字を貼り付けてください。';return}
    const old=clean(dump()),by=(a,b,k)=>[...a.filter(x=>!b.some(y=>y[k]===x[k])),...b];load({plan:d.plan||plan,logs:by(logs,d.logs,'id'),runs:by(runs,d.runs,'id'),bodies:by(bodies,d.bodies,'date'),meals:by(meals,d.meals,'date'),checks:by(checks,d.checks,'week'),foods:by(foods,d.foods,'n'),sets:by(sets,d.sets,'n')});
    try{local()}catch(e){load(old);fail(e);shut();return}ui.ob=null;ui.draft={};ui.run=null;shut();render(true);say(`控えから戻しました（トレーニング${d.logs.length}回）。`,()=>{load(old);try{local()}catch(e){fail(e)}ui.draft={};render(true)})},
  rv:e=>{ui.rv=e.v;render()},
  gapgo:()=>{const n=gapL();if(!n.length)return;ui.tab='today';render(true);ui.ts=n.slice(0,3).map(a=>a.m);sheet(partSheet)},
  run:e=>{const x=runs.find(x=>x.id===e.v),l=[...runs].sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.at-a.at)[0];ui.rf=x?{...x}:{id:'',date:E.ymd(),km:l?.km||3,min:l?.min||25};sheet(runSheet)},
  runs:()=>sheet(runsSheet),
  runsave:async()=>{const v=ui.rf;if(runBad(v)||busy)return;busy=true;const n={id:v.id||'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),date:v.date,at:v.at||Date.now(),km:v.km,min:v.min},ok=await saveRun(n);busy=false;if(ok){shut();say(v.id?'ランニングの記録を直しました。':'ランニングを記録しました。')}},
  rundel:async()=>{const x=runs.find(x=>x.id===ui.rf.id);if(x&&await delRun(x.id)){shut();say('ランニングの記録を消しました。',async()=>{await saveRun(x);render()})}},
  eatset:async e=>{const x=sets[e.i];if(x)await eatSave(clean(x.items).reduce(joinFood,clean(meal()).items),`${x.n}を追加しました。`)},
  setnew:()=>{const h=new Date().getHours(),n=h<10?'朝ごはん':h<15?'昼ごはん':'夜ごはん';ui.se={old:'',n:sets.some(x=>x.n===n)?'':n,items:clean(meal().items).map(i=>({i,on:true}))};sheet(setSheet)},
  setedit:e=>{const x=sets[e.i];if(!x)return;ui.se={old:x.n,n:x.n,items:[...clean(x.items).map(i=>({i,on:true})),...clean(meal().items).filter(i=>!x.items.some(z=>z.n===i.n)).map(i=>({i,on:false}))]};sheet(setSheet)},
  sname:e=>{ui.se.n=e.v;re()}, stog:e=>{const x=ui.se.items[e.i];x.on=!x.on;re()},
  setsave:async()=>{const v=ui.se,n=v.n.trim(),I=v.items.filter(x=>x.on).map(x=>x.i),no=t=>{$('serr').textContent=t};if(!n){no('名前を入れてください。');$('sn').focus();return}if(!I.length)return no('食べ物を1つ以上選んでください。');if(sets.some(x=>x.n===n&&n!==v.old))return no('同じ名前のセットがあります。別の名前にしてください。');const x={n,items:I};if(await saveFoods(foods,v.old?sets.map(y=>y.n===v.old?x:y):[...sets,x])){shut();say(v.old?'セットを変えました。':`「${n}」を作りました。上の「いつものセット」から追加できます。`)}},
  setdel:async()=>{const o=sets,n=ui.se.old;if(await saveFoods(foods,sets.filter(x=>x.n!==n))){shut();say(n+'のセットを消しました。',async()=>{await saveFoods(foods,o);render()})}},
  amt:async e=>{const m=clean(meal()),i=m.items[e.i];if(!i)return;const c=qty(i),n=Math.round((c+ +e.v*.5)*2)/2;if(n<=0)m.items.splice(e.i,1);else{for(const k of['g','k','p','f','c'])i[k]*=n/c;i.q=n}await eatSave(m.items,n<=0?i.n+'を削除しました。':'')},
  emeal:e=>{const i=meal().items[e.i];if(!i)return;ui.me={i:+e.i,d:mday(),was:JSON.stringify(i),q:qty(i),amt:i.g||qty(i),g:!!i.g,n:i.n,b:{amt:i.g||qty(i),k:i.k,p:i.p,f:i.f,c:i.c}};sheet(mealSheet)},
  msave:async()=>{const v=ui.me,n=v.n.trim(),m=clean(meal()),o=m.items[v.i];if(!n||!(v.amt>0)||v.amt>5000){$(n?'mq':'mn').focus();return}if(v.d!==mday()||!o||JSON.stringify(o)!==v.was){shut();say('この記録はほかの画面で変わっています。もう一度開いてください。');return}
    const t=v.amt/v.b.amt;m.items[v.i]={n,g:v.g?v.amt:0,q:v.g?v.q*t:v.amt,k:v.b.k*t,p:v.b.p*t,f:v.b.f*t,c:v.b.c*t};shut();await eatSave(m.items,'食事の内容を変えました。')},
  mdel:async()=>{const v=ui.me;shut();if(v.d===mday())await A.rmeal({i:v.i})},
  efood:e=>{const x=foods.find(x=>x.n===e.v);if(x){ui.ef=x.n;sheet(newFood)}}, efcancel:()=>{ui.ef=null;re()},
  rmeal:async e=>{const m=clean(meal()),[x]=m.items.splice(e.i,1);if(x)await eatSave(m.items,x.n+'を削除しました。')},
  copyday:async()=>{const p=meals.find(x=>x.date===E.add(mday(),-1));if(p)await eatSave(clean(p.items))}, newfood:()=>{ui.ef=null;sheet(newFood)},
  savefood:async()=>{const x=readFood(ui.ef);if(x&&await saveFoods(foods.map(y=>y.n===ui.ef?x:y))){ui.ef=null;shut();say('登録した食べ物を変えました。')}},
  addfood:async()=>{const x=readFood(),n=x?.n;if(!x)return;if(await saveFoods([x,...foods.filter(y=>y.n!==n)])){shut();await eatSave([...clean(meal().items),one(x)])}},
  forget:async e=>{if(await saveFoods(foods.filter(x=>x.n!==e.v)))re()},
  mo:e=>{const [y,m]=(ui.mo||E.ymd().slice(0,7)).split('-').map(Number);ui.mo=E.ymd(new Date(y,m-1+ +e.v,1)).slice(0,7);render()}, day:e=>sheet(daySheet(e.v)), exd:e=>sheet(exSheet(e.v)), gm:e=>{ui.gm=e.v;re()}, weeksets:()=>sheet(weekSheet),
  dellog:async e=>{const l=logs.find(x=>x.id===e.v);if(l&&await delLog(l.id)){shut();render();say(md(l.date)+'の記録を消しました。',async()=>{await saveLog(l);render()})}},
  edlog:e=>{ui.ed=clean(logs.find(x=>x.id===e.v));sheet(editSheet)}, eddel:e=>{const it=ui.ed.items[e.i];it.sets.splice(e.j,1);if(!it.sets.length)ui.ed.items.splice(e.i,1);re()},
  edsave:async()=>{const l=ui.ed;for(const i of l.items)i.sets=i.sets.filter(s=>num(s.r)>0);l.items=l.items.filter(i=>i.sets.length);if(!l.items.length){say('消すときは「消す」を使ってください。');shut();return}if(await saveLog(l)){shut();say('記録を直しました。')}},
  copy:async()=>{const t=['日付\t場所\t種目\tセット\t重量kg\t回数・秒',...[...logs].sort((a,b)=>a.date<b.date?-1:1).flatMap(l=>l.items.flatMap(i=>i.sets.map((s,j)=>[l.date,PL[l.place],E.ex(i.ex,l.place,i.k).name,j+1,i.k==='w'?s.w:'',s.r].join('\t')))),...(runs.length?['','日付\tランニングkm\t分',...[...runs].sort((a,b)=>a.date<b.date?-1:1).map(x=>[x.date,x.km,x.min].join('\t'))]:[])].join('\n');try{await navigator.clipboard.writeText(t);say('コピーしました。表計算アプリに貼り付けられます。')}catch{say('この画面ではコピーできませんでした。')}},
  prog:()=>{const g=plan.gym||plan.home;ui.pf={goal:g.goal||null,days:{gym:plan.gym?.days||2,home:plan.home?.days||2},f:[...new Set([...(plan.gym?.f||[]),...(plan.home?.f||[])])].slice(0,3),mins:g.mins,level:g.level};sheet(progSheet)}, weekmenu:()=>sheet(weekMenu),
  pfgoal:e=>{ui.pf.goal=e.v;re()}, pfday:e=>{ui.pf.days[e.p]=+e.v;re()}, pfmus:e=>{ui.pf.f=toggle3(ui.pf.f,+e.v);re()}, pfmin:e=>{ui.pf.mins=+e.v;re()}, pflv:e=>{ui.pf.level=e.v;re()},
  pfsave:async()=>{if(!ui.pf.goal)return;if(await upd(progPlan(ui.pf))){for(const p of['gym','home'])if(!ui.draft[p]?.items.some(i=>i.sets.some(s=>s.ok)))delete ui.draft[p];shut();ui.tab='today';render(true);say('目標に合わせてメニューを作りました。')}},
  where:()=>sheet(whereSheet), wh:async e=>{const o=e.v==='gym'?'home':'gym';if(plan[e.v]&&!plan[o]){say('場所は1つ以上必要です。');return}const n={...plan};if(n[e.v]){n['old'+e.v]=n[e.v];n[e.v]=null}else n[e.v]=n['old'+e.v]?.goal===plan[o].goal&&n['old'+e.v]||newPlan(e.v,plan[o].f||[],2,plan[o].goal);if(await upd(n))re()},
  eq:async e=>{const q=plan.equip;if(await upd({...plan,equip:q.includes(e.v)?q.filter(x=>x!==e.v):[...q,e.v]}))re()}, gear:async e=>{const q=plan.gymOff;if(await upd({...plan,gymOff:q.includes(e.v)?q.filter(x=>x!==e.v):[...q,e.v]}))re()},
  goal:e=>{const g=plan[e.p],id=e.v||(E.isLift(g)?g.ex:E.GOALS[e.p][0]);ui.gf={place:e.p,...gdef(id,e.p)};if(E.isLift(g)&&g.ex===id){const s=E.schedule(g,logs);Object.assign(ui.gf,E.ex(id).k==='w'?{tw:g.tr>1?Math.round(E.tgtMax(g)):g.tw,end:g.end>E.add(E.ymd(),13)?g.end:null}:{tr:g.tr,end:g.end>E.add(E.ymd(),13)?g.end:null})}armed='';sheet(goalSheet)}, gex:e=>{const y=document.querySelector('#dlg .strip').scrollLeft;ui.gf={place:ui.gf.place,...gdef(e.v,ui.gf.place)};re();document.querySelector('#dlg .strip').scrollLeft=y},
  gsave:async()=>{const o=gObj(),j=E.judge({...o,end:E.add(E.ymd(),84)});if(E.curMax(o)<=0||j.level==='done')return;const end=ui.gf.end||E.add(E.ymd(),Math.max(2,j.need)*7);if(E.diff(E.ymd(),end)>730){$('gres').insertAdjacentHTML('beforeend','<p style="margin-top:10px">2年以内に届く目標に下げてください。</p>');return}if(await upd({...plan,[ui.gf.place]:{...o,end,aim:'power',goal:o.goal||'strong'}})){shut();say('目標に合わせてメニューを組みました。')}},
  gdel:async()=>{if(armed!=='gdel'){armed='gdel';re();return}const g=plan[ui.gf.place];if(await upd({...plan,[ui.gf.place]:{...g,kind:g.f?.length?'part':'all',aim:E.goalOf(g)?.aim||'size',start:E.ymd(),end:E.add(E.ymd(),84)}}))shut()},
  editbody:()=>{const b=plan.body;ui.bf=b?{...b,age:E.ageOf(b),w:lastW()||60}:{sex:'',age:30,h:165,w:lastW()||60,act:'low',aim:'keep',goal:0};armed='';sheet(bodySheet)}, bset:e=>{ui.bf[e.f]=e.v;re()},
  bsave:async()=>{const b=ui.bf,age=Math.round(num(b.age)),h=num(b.h),w=num(b.w),goal=b.aim==='keep'?0:num(b.goal)===w?0:num(b.goal),no=t=>{const o=$('berr');if(o)o.remove();document.querySelector('#dlg [data-a=bsave]').insertAdjacentHTML('beforebegin',`<p id="berr" class="adv" role="alert">${t}</p>`)};
    if(!b.sex)return no('性別を選んでください。');if(age<10||age>100||h<100||h>230||w<25||w>300)return no('年齢、身長、体重を確認してください。');if(age<18&&b.aim==='lose')return no('18歳未満の減量には対応していません。');if(b.aim==='lose'&&E.bmi(w,h)<18.5)return no('今のBMIは18.5未満です。減量は選べません。');if(goal&&b.aim==='lose'&&E.bmi(goal,h)<18.5)return no(`目標の体重は${f1(Math.ceil(18.5*(h/100)**2*10)/10)}kg以上にしてください（BMI18.5）。`);if(goal&&((b.aim==='lose'&&goal>w)||(b.aim==='gain'&&goal<w)))return no('目標の体重と、増減の向きが合っていません。');
    const s=plan.body?.aim===b.aim;if(await upd({...plan,body:{sex:b.sex,born:+E.ymd().slice(0,4)-age,h,act:b.act,aim:b.aim,goal,adj:s?plan.body.adj||0:0,adjAt:s?plan.body.adjAt||null:null}})){if(w!==lastW()||!bodies.length)await put('bodies','body',{date:E.ymd(),w,bf:0});shut();say('保存しました。')}},
  bdel:async()=>{if(armed!=='bdel'){armed='bdel';re();return}if(await upd({...plan,body:null}))shut()},
  weigh:()=>{ui.wv=lastW()||60;sheet(weighSheet)}, wsave:async()=>{const w=num(ui.wv);if(w<25||w>300)return;const o=bodies.find(x=>x.date===E.ymd());if(await put('bodies','body',{date:E.ymd(),w,bf:o?.bf||0})){shut();say('体重を記録しました。')}}, wchart:()=>sheet(wchart), wdel:async e=>{if(await put('bodies','body',{date:e.v,gone:true})){if(bodies.length)re();else shut()}},
  apply:async e=>{const [p,v]=String(e.v).split(':');let n=null;if(e.act==='next'){const g=plan[p];if(E.isLift(g)){A.goal({p});return}n={...plan,[p]:{...g,...(g.goal&&g.level==='new'?{level:'mid'}:{}),start:E.ymd(),end:E.add(E.ymd(),84)}}}if(e.act==='days')n={...plan,[p]:{...plan[p],days:+v}};if(e.act==='end')n={...plan,[p]:{...plan[p],end:v}};if(e.act==='keep')n={...plan,body:{...plan.body,aim:'keep',goal:0,adj:0}};if(e.act==='kcal')n={...plan,body:{...plan.body,adj:(plan.body.adj||0)+ +e.v,adjAt:E.ymd()}};if(n&&await upd(n)){render();say('計画に反映しました。')}},
};
function rest(it){const s=it.main||plan[ui.run.place]?.goal==='strong'&&X(it,ui.run.place).m[1].length?150:90;Object.assign(ui.run,{felt:null,phase:'rest',len:s,end:Date.now()+s*1000})}
// 目標の初期値。記録があれば、いちばん良い実績から
function gdef(id,p){const x=E.ex(id,p),P=pts(id),b=P.length?Math.max(...P.map(q=>q.v)):0;if(x.k==='w'){const l=E.lastOf(id,logs),s=l?.sets.reduce((a,c)=>E.est('w',c.w,c.r)>E.est('w',a.w,a.r)?c:a),cw=s?num(s.w):x.bar?30:20,cr=s?num(s.r):8,e=Math.max(b,E.est('w',cw,cr));return{ex:id,cw,cr,tw:Math.max(x.step,Math.ceil(e*1.15/x.step)*x.step)}}const cr=b||(x.k==='s'?30:id==='pullup'?3:10);return{ex:id,cw:0,cr:Math.round(cr),tr:x.k==='s'?Math.round(cr/5)*5+30:Math.round(cr*1.8)}}
document.addEventListener('click',ev=>{const h=ev.target.closest('[data-hold]');if(h){bump(h);return}const b=ev.target.closest('[data-a]');if(!b||b.disabled)return;A[b.dataset.a]?.(b.dataset)});
document.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.dial){BIND[t.dataset.dial](num(t.value));keep()}else if(t.dataset.nu){const m=ui.me;if(m.amt>0){const s=m.amt/m.b.amt;for(const k of['k','p','f','c'])m.b[k]*=s;m.b.amt=m.amt}m.b[t.dataset.nu]=num(t.value)}else if(t.id==='mn')ui.me.n=t.value;else if(t.id==='sn')ui.se.n=t.value;else if(t.dataset.ed){const [i,j,f]=t.dataset.ed.split(',');ui.ed.items[i].sets[j][f]=num(t.value)}});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='gend'){ui.gf.end=t.value&&t.value>=E.add(E.ymd(),14)?t.value:null;$('gres').innerHTML=goalRes()}else if(t.id==='ddate'){const d=draft(ui.run.place);if(t.value&&t.value<=E.ymd())d.date=t.value;keep()}else if(t.id==='rdate'){if(t.value&&t.value<=E.ymd()){ui.rf.date=t.value;$('rres').innerHTML=runRes()}else t.value=ui.rf.date}else if(t.id==='edd'&&t.value&&t.value<=E.ymd())ui.ed.date=t.value});
document.addEventListener('focusin',ev=>{if(ev.target.dataset?.dial)ev.target.select()});
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.tagName==='INPUT')ev.target.blur();if(ev.target.id==='ch'&&/Arrow(Left|Right)/.test(ev.key)&&hot.length){ev.preventDefault();sel=Math.min(hot.length-1,Math.max(0,(sel<0?hot.length-1:sel)+(ev.key==='ArrowLeft'?-1:1)));draw()}});
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))shut()});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS[h]&&h!==ui.tab&&!ui.run)go(h)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready)soft()});
window.claude?.hot?.snapshot?.(()=>ui);
const start=d=>{if(d&&d.tab)ui={...ui,...d};connect()};
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}
