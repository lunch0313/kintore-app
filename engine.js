// 計算だけを行う部分（画面には触れない）。目標からの逆算とメニュー作成。
const E = (() => {
  // k: w=重量×回数 / r=回数だけ / s=秒。 bar=バーベル。 g=部位。 p=動きの型
  const X = [
    ['bench','gym','ベンチプレス','w','胸','push',1,2.5,'肩甲骨を寄せ、バーはみぞおちの少し上へ下ろす'],
    ['squat','gym','スクワット','w','脚','squat',1,2.5,'足裏全体で踏み、太ももが床と平行になるまで'],
    ['dead','gym','デッドリフト','w','背中','hinge',1,2.5,'バーは体のすぐ近くを通し、背中を丸めない'],
    ['ohp','gym','オーバーヘッドプレス','w','肩','shoulder',1,2.5,'お腹とお尻を締め、腰を反らさず頭上へ'],
    ['row','gym','ベントオーバーロウ','w','背中','pull',1,2.5,'上体を倒したまま、へそに向かって引く'],
    ['lat','gym','ラットプルダウン','w','背中','pull',0,5,'胸を張り、ひじを腰に近づけるように引く'],
    ['legp','gym','レッグプレス','w','脚','squat',0,5,'ひざを伸ばしきらず、腰を浮かせない'],
    ['chestp','gym','チェストプレス','w','胸','push',0,5,'グリップは胸の高さ、肩をすくめない'],
    ['incdb','gym','インクラインダンベルプレス','w','胸','push',0,2,'ベンチは30度ほど。重さは片手分を記録'],
    ['srow','gym','シーテッドロウ','w','背中','pull',0,5,'体を揺らさず、肩甲骨から引く'],
    ['rdl','gym','ルーマニアンデッドリフト','w','脚','hinge',1,2.5,'お尻を後ろへ引き、もも裏の伸びを感じる'],
    ['legc','gym','レッグカール','w','脚','hinge',0,5,'戻すときほどゆっくり'],
    ['side','gym','サイドレイズ','w','肩','shoulder',0,1,'小指側から肩の高さまで。重さは片手分'],
    ['face','gym','フェイスプル','w','肩','shoulder',0,2.5,'ロープを顔へ引き、ひじは高く'],
    ['push','gym','トライセプスプッシュダウン','w','腕','arm',0,2.5,'ひじの位置を体の横に固定'],
    ['curl','gym','アームカール','w','腕','arm',0,1,'反動を使わない。重さは片手分'],
    ['abm','gym','アブドミナルクランチ','w','腹','core',0,5,'息を吐きながら背中を丸める'],
    ['gplank','gym','プランク（ジム）','s','腹','core',0,5,'頭からかかとまで一直線'],
    ['pec','gym','ペックフライ','w','胸','push',0,5,'ひじを軽く曲げたまま、胸の前で合わせる'],
    ['shp','gym','ショルダープレス（マシン）','w','肩','shoulder',0,5,'背中をシートにつけ、肩をすくめない'],
    ['lege','gym','レッグエクステンション','w','脚','squat',0,5,'反動を使わず、上で1秒止める'],
    ['smith','gym','スミスマシンスクワット','w','脚','squat',0,2.5,'足を少し前に置き、太ももが床と平行になるまで'],
    ['pushup','home','腕立て伏せ','r','胸','push',0,1,'手は肩幅より少し広く、体は一直線。きつければひざをつく'],
    ['narrow','home','ナロープッシュアップ','r','腕','arm',0,1,'手幅を狭くし、ひじを体に沿わせる'],
    ['wide','home','ワイドプッシュアップ','r','胸','push',0,1,'手幅を広めに、胸をしっかり下ろす'],
    ['pike','home','パイクプッシュアップ','r','肩','shoulder',0,1,'お尻を高く上げ、頭を手の前へ下ろす'],
    ['bsq','home','自重スクワット','r','脚','squat',0,1,'3秒かけて下ろすと負荷が上がる'],
    ['bulg','home','ブルガリアンスクワット','r','脚','squat',0,1,'後ろ足を椅子へ。片脚ずつの回数を記録'],
    ['hip','home','片脚ヒップリフト','r','脚','hinge',0,1,'かかとで押し、お尻を締める。片脚ずつ'],
    ['good','home','ヒップヒンジ','r','脚','hinge',0,1,'背中をまっすぐ保ち、お尻を後ろへ引く'],
    ['super','home','スーパーマン','r','背中','pull',0,1,'うつ伏せで手足を浮かせ、1秒止める'],
    ['yraise','home','うつ伏せYレイズ','r','背中','pull',0,1,'親指を上に、肩甲骨を下げながら腕を上げる'],
    ['pullup','home','懸垂','r','背中','pull',0,1,'胸をバーへ近づける。難しければ足を台に乗せる','bar'],
    ['dbrow','home','ダンベルロウ','w','背中','pull',0,1,'椅子に片手をつき、腰へ向かって引く','db'],
    ['goblet','home','ゴブレットスクワット','w','脚','squat',0,1,'ダンベルを胸の前で抱えてしゃがむ','db'],
    ['dbrdl','home','ダンベルデッドリフト','w','脚','hinge',0,1,'すねの近くを通し、背中を丸めない','db'],
    ['dbohp','home','ダンベルショルダープレス','w','肩','shoulder',0,1,'腰を反らさず頭上へ','db'],
    ['dbfloor','home','ダンベルフロアプレス','w','胸','push',0,1,'床に寝て、ひじが軽く触れたら押す','db'],
    ['dbcurl','home','ダンベルカール','w','腕','arm',0,1,'反動を使わない。重さは片手分','db'],
    ['plank','home','プランク','s','腹','core',0,5,'頭からかかとまで一直線'],
    ['legr','home','レッグレイズ','r','腹','core',0,1,'腰が床から浮かない範囲で下ろす'],
    ['dbug','home','デッドバグ','r','腹','core',0,1,'腰を床に押しつけたまま、手足を交互に伸ばす'],
  ].map(([id,place,name,k,g,p,bar,step,tip,need]) => ({id,place,name,k,g,p,bar:!!bar,step,tip,need}));
  // 部位：主に使う部位は1セット、補助の部位は0.5セットと数える（分類は Free Exercise DB を参考）
  const M=['胸','背中','肩','腕の前','腕の裏','もも前','もも裏・尻','腹'];
  const MU={bench:[[0],[2,4]],squat:[[5],[6]],dead:[[5,6],[1]],ohp:[[2],[0,4]],row:[[1],[2,3]],lat:[[1],[2,3]],legp:[[5],[6]],chestp:[[0],[2,4]],incdb:[[0],[2,4]],srow:[[1],[2,3]],rdl:[[6],[1]],legc:[[6],[]],side:[[2],[]],face:[[2],[1]],push:[[4],[]],curl:[[3],[]],abm:[[7],[]],gplank:[[7],[]],pec:[[0],[]],shp:[[2],[4]],lege:[[5],[]],smith:[[5],[6]],
    pushup:[[0],[2,4]],narrow:[[4],[0,2]],wide:[[0],[2,4]],pike:[[2],[4]],bsq:[[5],[6]],bulg:[[5],[6]],hip:[[6],[]],good:[[6],[1]],super:[[1],[6]],yraise:[[1],[2]],pullup:[[1],[3]],dbrow:[[1],[2,3]],goblet:[[5],[6]],dbrdl:[[6],[1]],dbohp:[[2],[4]],dbfloor:[[0],[2,4]],dbcurl:[[3],[]],plank:[[7],[]],legr:[[7],[]],dbug:[[7],[]]};
  const EQ={bench:'ベンチプレス台',squat:'パワーラック',ohp:'パワーラック',dead:'バーベル（床）',row:'バーベル（床）',rdl:'バーベル（床）',lat:'ラットプルダウン',srow:'シーテッドロウ',legp:'レッグプレス',lege:'レッグエクステンション',legc:'レッグカール',chestp:'チェストプレス',pec:'ペックフライ',shp:'ショルダープレス',smith:'スミスマシン',incdb:'ダンベル',side:'ダンベル',curl:'ダンベル',face:'ケーブル',push:'ケーブル',abm:'アブドミナル'};
  for (const x of X) { x.m=MU[x.id]; x.eq=EQ[x.id]||''; }
  const GYM=[...new Set(X.map(x=>x.eq).filter(Boolean))];
  const byId = Object.fromEntries(X.map(x => [x.id, x]));
  const GOALS = {gym:['bench','squat','dead','ohp','lat','legp'], home:['pushup','bsq','pullup','plank']};
  const custom = (name, place) => ({id:'c:'+name, place, name, k:place==='gym'?'w':'r', g:'その他', p:'', bar:false, step:place==='gym'?2.5:1, tip:'', m:[[],[]], eq:''});
  const ex = (id, place='gym', k) => byId[id] || {...custom(String(id).replace(/^c:/,''), place), ...(k?{k}:{})};

  // 日付は端末の現地日付。文字列 YYYY-MM-DD で持つ
  const ymd = (d=new Date()) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const date = s => { const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };
  const add = (s,n) => { const d=date(s); d.setDate(d.getDate()+n); return ymd(d); };
  const diff = (a,b) => Math.round((date(b)-date(a))/864e5);

  // 推定最大値。重量はEpley式、余力（あと何回できたか）を回数に足す。
  const e1 = (w,n) => n<=0 ? 0 : n<=1 ? w : w*(1+n/30);
  const RM = {0:1, 2:1.3, 4:1.45};
  const est = (k,w,r,rir=0) => k==='w' ? e1(+w||0, (+r||0) && (+r)+rir) : (+r||0)*(RM[rir]||1);
  const bestOf = it => Math.max(0, ...it.sets.map(s => est(it.k, s.w, s.r, it.rir ?? 2)));
  const inv = (t,n) => n<=1 ? t : t/(1+n/30);
  const down = (v,st) => Math.max(st, Math.floor(v/st+1e-6)*st);

  // 1週間に伸ばせる目安（このアプリで決めた控えめな値）
  const LIMIT = {w:{new:.015,mid:.0075,adv:.004}, r:{new:.05,mid:.03,adv:.015}};
  const limit = g => LIMIT[ex(g.ex).k==='w'?'w':'r'][g.level] || .0075;
  const isLift = g => (g.kind||'lift')==='lift';
  const curMax = g => est(ex(g.ex).k, g.cw, g.cr, 0);
  const tgtMax = g => est(ex(g.ex).k, g.tw, g.tr, 0);
  const weeks = g => Math.max(1, Math.ceil(diff(g.start,g.end)/7));

  function judge(g, from=curMax(g), left=weeks(g)) {
    const t=tgtMax(g), rate=t>from ? Math.pow(t/from,1/left)-1 : 0, lim=limit(g);
    const need=t>from ? Math.ceil(Math.log(t/from)/Math.log(1+lim)-1e-9) : 0;
    return {rate, lim, need, level: t<=from?'done' : rate<=lim*1.02?'ok' : rate<=lim*1.6?'hard':'over'};
  }

  const phase = (j,W) => j===W ? '測定' : (W>=6 && j%4===0 && j<=W-2) ? '軽めの週' : j/W<.45 ? '土台' : j/W<.8 ? '強化' : '仕上げ';
  const REPS = {power:{土台:6,強化:5,仕上げ:3}, size:{土台:10,強化:8,仕上げ:6}, tone:{土台:12,強化:10,仕上げ:8}};
  const SETS = {power:3,size:4,tone:3};

  // T=その週に目指す最大値 → 重量・回数・セット
  function prescribe(g, T, ph, light=false) {
    const x=ex(g.ex);
    if (ph==='測定' && !light) {
      const hit=T>=tgtMax(g)*.995;
      if (x.k!=='w') return {w:0, r:Math.max(1,hit?+g.tr:Math.floor(T)), sets:1, rir:0, test:true};
      return {w:hit?+g.tw:down(inv(T,+g.tr),x.step), r:+g.tr, sets:1, rir:0, test:true};
    }
    const easy=ph==='軽めの週'||light, f=ph==='軽めの週'?.88:light?.93:1, name=REPS[g.aim][ph]?ph:(ph==='測定'?'仕上げ':'土台');
    const sets=ph==='軽めの週'?2:SETS[g.aim];
    if (x.k!=='w') return {w:0, r:Math.max(1,Math.ceil(T/1.3*(easy?.85:1)-1e-6)), sets, rir:easy?4:2};
    const n=REPS[g.aim][name], w=down(inv(T,n+2)*f, x.step);
    const r=easy ? n : Math.min(n+3, Math.max(n, Math.ceil((T/w-1)*30-2-1e-6)));
    return {w, r, sets, rir:easy?4:2};
  }

  // その種目の最大値の実績。until より前の記録のうち、直近28日で最も良い値。
  function actual(g, logs, until) {
    const pts=[{d:g.start, v:curMax(g)}];
    for (const l of logs) if (l.date>=g.start && l.date<until) for (const it of l.items) if (it.ex===g.ex) { const v=bestOf(it); if (v>0) pts.push({d:l.date,v}); }
    const last=pts.reduce((a,p)=>p.d>a?p.d:a, g.start), lim=add(last,-28);
    return Math.max(...pts.filter(p=>p.d>=lim).map(p=>p.v));
  }

  function schedule(g, logs, today=ymd()) {
    const W=weeks(g), i=Math.max(1, Math.floor(diff(g.start,today)/7)+1), t=tgtMax(g), rows=[];
    const over=i>W, now=actual(g, logs, add(g.start,(Math.min(i,W)-1)*7) > g.start ? add(g.start,(i-1)*7) : g.start);
    const left=Math.max(1,W-i+1), need=t>now?Math.pow(t/now,1/left):1, k=Math.min(need, 1+limit(g)*1.6);
    for (let j=1;j<=W;j++) {
      const from=add(g.start,(j-1)*7), ph=phase(j,W);
      if (j<i) rows.push({j,from,ph,past:true,T:actual(g,logs,add(from,7))});
      else { const T=Math.min(t>now?t:now, now*Math.pow(k,j-i+1)); rows.push({j,from,ph,T,now:j===i,...prescribe(g,T,ph)}); }
    }
    const best=actual(g,logs,'9999-12-31');
    return {W, i, over, now, best, rows, target:t, forecast:over?best:rows[W-1].T, judge:judge(g,now,left), reached:best>=t*.995};
  }

  /* ---- ざっくりした目標 → 中身。plan の goal がある計画だけに使う（ない計画は以前のまま） ----
     full：1部位の週セット数。big の10と、strong の「重め・2〜3セット・週2回以上」は ACSM 2026。
     health の8〜12回は厚生労働省のガイド2023。ほかの値と、腕・腹を6割にする配分は、このアプリの設定 */
  const GOAL={
    big:{name:'筋肉を大きくしたい',aim:'size',full:10,reps:[8,12],like:['bench','incdb','lat','row','squat','legp','rdl','pushup','bulg','dbrow','dbfloor','goblet','dbrdl']},
    strong:{name:'力を強くしたい',aim:'power',full:6,reps:[8,12],like:['bench','squat','dead','ohp','row','pushup','pullup','bulg','dbrow','dbfloor','goblet','dbrdl']},
    lean:{name:'体を引き締めたい',aim:'tone',full:8,reps:[10,15],like:['chestp','legp','lat','srow','shp','rdl','pushup','bsq','bulg','dbrow','goblet','dbrdl']},
    health:{name:'健康のために続けたい',aim:'tone',full:4,reps:[8,12],like:['chestp','legp','lat','srow','shp','legc','pushup','bsq','hip','dbrow','goblet']},
  };
  const goalOf=g=>GOAL[g?.goal]||null, SMALL=[3,4,7];
  // 回数の幅。力を強くする目標では、複数の部位を使う種目だけ重めにする（最大の約8割は9回前後が限界：Nuzzo 2024）
  const range=(x,g)=>{ const G=goalOf(g); return g.goal==='strong'&&x.m[1].length ? (g.level==='new'?[6,8]:[4,6]) : G.reps; };
  const capOf=g=>Math.floor(g.mins/3)*g.days;
  // はじめての人は少なめから増やす。力の目標は週2回ずつ行うため最初から同じ量。日数が多いときは1日が3種目ほどになる量を下限にする
  const rampOf=(g,j)=>{ const F=goalOf(g).full, r=g.level==='new'&&g.goal!=='strong'?Math.min(F,Math.max(4,Math.round(F*.6))+2*Math.floor((j-1)/2)):F; return Math.max(r,Math.min(10,Math.round(1.85*g.days))); };
  // 時間内に入る量に合わせて、各部位の目安を同じ割合で下げる（1セットで平均1.4部位分と見積もる）
  function goalNeeds(g,j,share=1) {
    const f=g.f||[], R=rampOf(g,j), w=M.map((_,i)=>f.includes(i)?1.5:SMALL.includes(i)?.6:1), k=capOf(g)*1.4/w.reduce((a,b)=>a+b,0);
    return M.map((_,i)=>Math.max(2,Math.round(Math.min((f.includes(i)?R+2:R*(SMALL.includes(i)?.6:1))*share, k*w[i]))));
  }
  // 目安の量に届く、いちばん少ない日数。届かなければ null
  const enough=(g,d)=>capOf({...g,days:d})*1.4/M.reduce((a,_,i)=>a+((g.f||[]).includes(i)?1.5:SMALL.includes(i)?.6:1),0)>=goalOf(g).full*.95;
  const fullDays=g=>[1,2,3,4,5].find(d=>enough(g,d))||null;

  // 週の部位別の必要セット数
  const REST=4, FOCUS=10;   // REST は研究の値ではなく、このアプリの仮の設定
  function needs(g, j=1, ph='', share=1) {
    if (goalOf(g)) return goalNeeds(g,j,share).map(n=>ph==='軽めの週'?Math.ceil(n/2):n);
    const main=isLift(g)?ex(g.ex).m[0]:[], f=[...(g.f||[]),...(isLift(g)&&g.aim==='size'?main:[])];
    const ramp=g.level==='new'?Math.min(FOCUS,6+2*Math.floor((j-1)/2)):FOCUS;
    return M.map((_,i)=>{ const n=Math.ceil((f.includes(i)?ramp:REST)*share); return ph==='軽めの週'?Math.ceil(n/2):n; });
  }
  function weekOf(g, today=ymd()) {
    const W=weeks(g), i=Math.max(1,Math.floor(diff(g.start,today)/7)+1), j=Math.min(i,W);
    return {W,i,j,over:i>W,from:add(g.start,(i-1)*7),ph:i>W?'土台':!isLift(g)&&j===W?'仕上げ':phase(j,W)};
  }
  const credit=(x,n,got)=>{ x.m[0].forEach(m=>got[m]+=n); x.m[1].forEach(m=>got[m]+=n/2); };

  // 1週間分の割り振り：不足をいちばん減らす「種目×日」を順に選ぶ
  function week(place, plan, today=ymd(), check={}, split=true) {
    const g=plan[place], G=goalOf(g), like=G?G.like:[], wk=weekOf(g,today), D=g.days, tired=check.fatigue==='tired', rest=(check.rest||[]);
    const o=plan[place==='gym'?'home':'gym'], share=o?D/(D+o.days):1, focus=[...(g.f||[]),...(isLift(g)&&g.aim==='size'?ex(g.ex).m[0]:[])]; // ジムと家の両方でやるなら、回数の割合で分け合う
    const need=needs(g,wk.j,wk.ph,share).map((n,m)=>rest.includes(m)?0:tired?Math.ceil(n*.7):n), want=need.slice();
    const off=plan.gymOff||[], ok=x=>x.place===place && !(x.eq&&off.includes(x.eq)) && (!x.need||(plan.equip||[]).includes(x.need)) && !x.m.flat().some(m=>rest.includes(m)); // 休ませる部位は補助で使う種目も外す
    const main=isLift(g)?ex(g.ex):null, mainOk=!!main&&ok(main), got=M.map(()=>0), cap=Math.floor(g.mins/3), days=Array.from({length:D},()=>[]), load=days.map(()=>0);
    // 週4回以上は上半身と下半身の日を分け、同じところが続かないようにする（5回目は全身）
    const parts=G&&split&&D>=4?[0,1,0,1,2]:null, fits=(x,d)=>!parts||parts[d]===2||x.m[0].every(m=>m>=5)===(parts[d]===1);
    const put=(x,d,n,o={})=>{ days[d].push({ex:x.id,n,...o}); load[d]+=n; credit(x,n,got); };
    if (mainOk) (parts?(main.m[0].every(m=>m>=5)?[1,3]:[0,2]):({1:[0],2:[0,1],3:[0,2],4:[0,2],5:[0,3]})[D]).forEach((d,k)=>put(main,d,wk.ph==='測定'&&!k?1:wk.ph==='軽めの週'||tired?2:SETS[g.aim],{main:true,light:k>0}));
    const pool=X.filter(x=>ok(x)&&x!==main), tot={};
    for (let guard=0;guard<60;guard++) {
      let b=null, bs=.01;
      for (const x of pool) for (let d=0;d<D;d++) for (const n of [3,2]) {
        if (load[d]+n>cap || days[d].some(a=>a.ex===x.id) || (tot[x.id]||0)+n>8 || G&&x.id==='dead'&&(g.goal!=='strong'||tot.dead)) continue; // 床から引くデッドリフトは、力の目標のときだけ週1回
        if (!fits(x,d)) continue;
        let v=0, waste=0; const pr=m=>focus.includes(m)?1.6:1;
        for (const m of x.m[0]) { const lack=Math.max(0,want[m]-got[m]); v+=Math.min(n,lack)*pr(m); waste+=Math.max(0,n-lack); }
        for (const m of x.m[1]) v+=Math.min(n/2,Math.max(0,want[m]-got[m]))*.7*pr(m);
        if (v<=.4) continue;
        const again=days[d].some(a=>ex(a.ex,place).m[0].some(m=>x.m[0].includes(m)))?.8:0;
        const s=v-waste*.35-again-load[d]*.05-(tot[x.id]?.3:0)+(x.need?.2:0)+(n===3?.1:0)+(G?(like.includes(x.id)?.7:0)-(x.id==='dead'?2.2:0)+(g.goal==='strong'&&tot[x.id]?.8:0):0);
        if (s>bs) { bs=s; b=[x,d,n]; }
      }
      if (!b) break; put(...b); tot[b[0].id]=(tot[b[0].id]||0)+b[2];
    }
    // あと1セットで届く部位は、組んだ種目のセットを増やす
    for (let k=0;k<20;k++) { let b=null,bs=.4; days.forEach((l,d)=>{ if (load[d]<cap) for (const a of l) { if (a.main||a.n>=4) continue; const x=ex(a.ex,place), v=x.m[0].reduce((z,m)=>z+Math.min(1,Math.max(0,want[m]-got[m]))-(got[m]>=want[m]?.3:0),0); if (v>bs) { bs=v; b=[a,d,x]; } } }); if (!b) break; b[0].n++; load[b[1]]++; credit(b[2],1,got); }
    if (parts && days.some(l=>!l.length)) return week(place,plan,today,check,false); // 道具や休ませる部位のせいで空の日ができたら、分けずに組む
    // 大きい種目を先、腕と腹を後に
    if (G) for (const l of days) l.sort((a,b)=>{ const o=a=>{ const x=ex(a.ex,place); return a.main?-1:x.m[0].includes(7)?4:x.m[0].some(m=>SMALL.includes(m))?3:x.m[1].length?(like.includes(x.id)?0:1):2; }; return o(a)-o(b); });
    // 入れ替えた種目を反映
    const sw=plan.swaps||{}; for (const d of days) for (const a of d) { const t=sw[a.ex]; if (!a.main && t && byId[t] && ok(byId[t]) && !d.some(z=>z.ex===t)) { a.from=a.ex; a.ex=t; } }
    const real=M.map(()=>0); for (const d of days) for (const a of d) credit(ex(a.ex,place),a.n,real);
    const sets=load.reduce((a,b)=>a+b,0), short=M.map((_,m)=>m).filter(m=>real[m]<need[m]-.6);
    // 足りない理由が時間か設備かを分ける
    const noGear=short.filter(m=>!X.some(x=>ok(x)&&x.m[0].includes(m)));
    return {...wk,days,need,got:real,sets,mins:Math.round(sets/D*3/5)*5,short,noGear,mainOk,main};
  }

  function menu(place, plan, logs, today=ymd(), check={}) {
    const g=plan[place], w=week(place,plan,today,check), done=logs.filter(l=>l.place===place&&l.date>=w.from&&l.date<=today).length, d=done%g.days, extra=done>=g.days;
    const items=w.days[d].map(a=>{
      if (!a.main) return {...sub(ex(a.ex,place),g,logs,a.n),slot:a.from||a.ex};
      const sc=schedule(g,logs,today), row=sc.rows[Math.min(sc.i,sc.W)-1], light=logs.some(l=>l.place===place&&l.date>=w.from&&l.items.some(i=>i.ex===g.ex));
      const p=prescribe(g,row.T,w.ph,light||check.fatigue==='tired');
      return {ex:g.ex,k:w.main.k,main:true,light,test:!!p.test,rir:p.rir,sets:Array.from({length:p.test?1:Math.min(p.sets,Math.max(2,a.n))},()=>({w:p.w,r:p.r,ok:false}))};
    });
    const ms=new Set(items.flatMap(i=>ex(i.ex,place).m[0])), up=[0,1,2,3,4].some(m=>ms.has(m)), lo=[5,6].some(m=>ms.has(m));
    return {week:w.i,ph:w.ph,label:up&&lo?'全身':lo?'下半身':'上半身',day:d+1,days:g.days,extra,items};
  }
  // 今日だけ、選んだ部位のメニューにする。kept は、もう始めた種目
  function dayMenu(place, plan, logs, f, kept=[], today=ymd(), check={}) {
    const g=plan[place], rest=check.rest||[], tired=check.fatigue==='tired', cap=Math.floor(g.mins/3*(tired?.7:1)), items=[...kept], used=new Set(kept.map(i=>i.ex)), got=M.map(()=>0);
    let load=0; for (const i of kept) { load+=i.sets.length; credit(ex(i.ex,place,i.k),i.sets.length,got); }
    const ok=x=>x.place===place&&!(x.eq&&(plan.gymOff||[]).includes(x.eq))&&(!x.need||(plan.equip||[]).includes(x.need))&&!x.m.flat().some(m=>rest.includes(m));
    const main=isLift(g)?ex(g.ex,place):null;
    if (main && ok(main) && !used.has(g.ex) && main.m[0].some(m=>f.includes(m))) {
      const w=weekOf(g,today), sc=schedule(g,logs,today), light=logs.some(l=>l.place===place&&l.date>=w.from&&l.items.some(i=>i.ex===g.ex)), p=prescribe(g,sc.rows[Math.min(sc.i,sc.W)-1].T,w.ph,light||tired);
      if (load+p.sets<=cap) { items.push({ex:g.ex,k:main.k,main:true,light,test:!!p.test,rir:p.rir,sets:Array.from({length:p.sets},()=>({w:p.w,r:p.r,ok:false}))}); used.add(g.ex); load+=p.sets; credit(main,p.sets,got); }
    }
    // いちばん少ない部位から順に、1種目ずつ足す。1部位は9セットまで
    for (let k=0;k<20;k++) {
      let b=null, bs=-1e9;
      for (const x of X) { if (!ok(x)||used.has(x.id)||!x.m[0].every(m=>f.includes(m))) continue; const low=Math.min(...x.m[0].map(m=>got[m])); if (low>=9) continue; const s=-low*2+x.m[1].length*.5+(x.need?.6:0); if (s>bs) { bs=s; b=x; } }
      if (!b) break; const n=Math.min(tired?2:3,cap-load); if (n<2) break;
      items.push({...sub(b,g,logs,n),slot:b.id}); used.add(b.id); load+=n; credit(b,n,got);
    }
    return {items, miss:f.filter(m=>!items.some(i=>ex(i.ex,place,i.k).m[0].includes(m)))};
  }
  // 期間内に実際にこなした部位別セット数
  const doneSets=(logs,from,to='9999')=>{ const got=M.map(()=>0); for (const l of logs) if (l.date>=from&&l.date<=to) for (const i of l.items) credit(ex(i.ex,l.place,i.k),i.sets.length,got); return got; };

  const EASY={pullup:3,pike:5,narrow:5};
  // はじめての種目の重さ探し（このアプリの設定）：余裕なら脚は約4割、ほかは約2割重く。限界なら約1割軽く
  const heavier=(x,w)=>Math.max(w+x.step,down(w*(x.m[0].some(m=>m===5||m===6)&&!x.bar?1.4:1.2),x.step));
  const tune=(x,w,rir)=>rir>=4?heavier(x,w):rir===0?Math.max(Math.min(w,x.bar?20:x.step),Math.min(w-x.step,down(w*.9,x.step))):w;

  // 補助種目：上限回数を余力ありで2回続けて達成したら重くする（ACSMの「2回続けて」の考え方）
  function sub(x, g, logs, ns=3) {
    const G=goalOf(g), rg=G&&x.k!=='s'?range(x,g):null, top=rg?rg[1]:x.k==='s'?45 : {power:10,size:12,tone:15}[g?.aim]||12, low=rg?rg[0]:top-(x.k==='s'?15:4);
    const last=lastOf(x.id,logs);
    let w=x.k==='w'?(x.bar?20:x.eq==='ダンベル'||x.need==='db'?(x.p==='shoulder'||x.p==='arm'?2:6):10):0, r=x.k==='r'?(G?EASY[x.id]||low:10):low, note=x.k==='w'?'はじめての種目です。軽めから始めて、感想に合わせて重さを決めます':'はじめての種目です。できる回数で大丈夫です';
    if (last) {
      const s=last.sets, mn=Math.min(...s.map(a=>+a.r)); w=Math.max(...s.map(a=>+a.w||0)); r=mn;
      const good=(last.rir??2)>=2;
      const clear=l=>l&&(l.rir??2)>=2&&Math.min(...l.sets.map(a=>+a.r))>=top&&Math.max(...l.sets.map(a=>+a.w||0))>=w;
      const prev=last&&lastOf(x.id,logs.filter(l=>l.date<last.date));
      // 同じ重さで2回続けて限界、回数も増えていないなら1割ほど軽くする（このアプリの設定）
      const stuck=x.k==='w'&&last.rir===0&&prev?.rir===0&&w>x.step&&Math.max(...prev.sets.map(a=>+a.w||0))===w&&Math.min(...prev.sets.map(a=>+a.r))>=mn;
      if (stuck) { w=Math.min(w-x.step,down(w*.9,x.step)); r=low; note='2回続けて限界だったので、少し軽く'; }
      // まだ1回しかやっておらず余裕があった種目は、合う重さに早く近づける
      else if (x.k==='w' && last.rir>=4 && !prev && mn>=low) { w=heavier(x,w); r=low; note='前回は余裕があったので重く'; }
      else if (x.k==='w' && good && mn>=top && !clear(prev)) { r=top; note='もう一度この内容をこなせたら増量'; }
      else if (x.k==='w' && good && mn>=top) { w+=x.step; r=low; note='2回続けて達成：'+x.step+'kg増'; }
      else if (good) { const up=x.k==='s'?5:last.rir>=4?(x.k==='r'?3:Math.min(2,top-mn)):1; r=x.k==='w'?Math.min(top,mn+up):mn+up; note='前回より'+up+(x.k==='s'?'秒':'回')+'多く'; }
      else note='前回と同じ内容で余裕を作る';
      if (x.k==='w') r=Math.min(top,Math.max(1,r));
    }
    return {ex:x.id,k:x.k,rir:2,note,...(!last&&x.k==='w'?{first:true}:{}),sets:Array.from({length:ns},()=>({w,r,ok:false}))};
  }
  const lastOf = (id,logs) => { for (const l of [...logs].sort((a,b)=>b.date<a.date?-1:b.date>a.date?1:(b.at||0)-(a.at||0))) { const it=l.items.find(i=>i.ex===id); if (it?.sets.length) return {...it,date:l.date}; } };

  /* ---- 体のデータと食事の目標 ---- */
  const ageOf=(b,today=ymd())=>+today.slice(0,4)-b.born;
  const bmi=(w,h)=>w/((h/100)**2);
  // 基礎代謝：国立健康・栄養研究所の式（日本人の食事摂取基準2025年版）
  const bmr=(b,w,today)=>(0.0481*w+0.0234*b.h-0.0138*ageOf(b,today)-(b.sex==='m'?0.4235:0.9708))*1000/4.186;
  const PAL=a=>a>=75?{low:1.4,mid:1.7,high:1.7}:a>=65?{low:1.5,mid:1.7,high:1.9}:{low:1.5,mid:1.75,high:2};
  function food(b, w, today=ymd()) {
    if (!b||!b.h||!w||!b.born) return null;
    const a=ageOf(b,today), I=bmi(w,b.h);
    if (a<18||a>79) return {no:'カロリーの計算式は18〜79歳が対象です。目標の数値は出さず、記録だけ使えます。'};
    const base=bmr(b,w,today), tdee=base*PAL(a)[b.act]; let aim=b.aim, note='';
    if (aim==='lose'&&(I<18.5||(b.goal&&w<=b.goal))) { aim='keep'; note=I<18.5?'BMIが18.5未満のため、減量ではなく維持の量にしています。':'目標体重に届いたので、維持の量にしています。'; }
    if (aim==='gain'&&b.goal&&w>=b.goal) { aim='keep'; note='目標体重に届いたので、維持の量にしています。'; }
    let k=tdee+(aim==='lose'?-w*.005*7700/7:aim==='gain'?300:0)+(b.adj||0);
    if (k<base) { k=base; note='基礎代謝を下回らない量にしています。'; }
    k=Math.round(k/10)*10;
    const p=Math.round(1.6*Math.min(w,25*(b.h/100)**2)), f=Math.round(k*.25/9), c=Math.max(0,Math.round((k-p*4-f*9)/4));
    return {k,p,f,c,base:Math.round(base),tdee:Math.round(tdee),aim,note,atFloor:k<=Math.ceil(base/10)*10};
  }
  // 直近3週間の体重の傾き（%/週）。4回以上、10日以上の記録があるときだけ
  function trend(bodies, today=ymd()) {
    const P=bodies.filter(x=>x.date>add(today,-22)&&x.date<=today).map(x=>({x:diff(x.date,today)*-1,y:x.w}));
    if (P.length<4||Math.max(...P.map(p=>p.x))-Math.min(...P.map(p=>p.x))<10) return null;
    const mx=P.reduce((a,p)=>a+p.x,0)/P.length, my=P.reduce((a,p)=>a+p.y,0)/P.length;
    return P.reduce((a,p)=>a+(p.x-mx)*(p.y-my),0)/P.reduce((a,p)=>a+(p.x-mx)**2,0)*7/my*100;
  }

  // 毎週の振り返り。act は画面のボタンになる
  function review({plan,logs,bodies,meals,today=ymd()}) {
    const out=[], b=plan.body, w=bodies.length?bodies.reduce((a,x)=>x.date>a.date?x:a).w:null;
    for (const p of ['gym','home']) { const g=plan[p]; if (!g) continue;
      const nm=p==='gym'?'ジム':'家', wk=weekOf(g,today), cnt=(a,z)=>logs.filter(l=>l.place===p&&l.date>=a&&l.date<z).length, n=cnt(wk.from,'9999');
      if (wk.over) { out.push({t:nm+'の期限が来ました。次の目標を決めましょう。',act:'next',v:p,b:'次の目標を決める'}); continue; }
      const left=g.days-n;
      out.push({t:left>0?`${nm}は今週${n}回終わりました。あと${left}回です。`:`${nm}は今週の${g.days}回をやりきりました。`,good:left<=0});
      if (wk.i>=3) { const a=cnt(add(wk.from,-7),wk.from), c=cnt(add(wk.from,-14),add(wk.from,-7)), m=Math.max(1,Math.round((a+c)/2)); if (a<g.days&&c<g.days&&m<g.days) out.push({t:`${nm}はこの2週間、週${g.days}回に届いていません。続けやすい回数に減らして組み直せます。`,act:'days',v:p+':'+m,b:`週${m}回に変える`}); }
      if (isLift(g)) { const s=schedule(g,logs,today); if (!s.reached&&s.judge.level==='over'&&s.judge.need<=104) { const e=add(today,s.judge.need*7); if (e>g.end) out.push({t:`${ex(g.ex).name}は、今の伸び方だと期限に間に合いません。`,act:'end',v:p+':'+e,b:`期限を ${+e.slice(5,7)}/${+e.slice(8)} に延ばす`}); } }
    }
    if (b&&w) { const f=food(b,w,today), t=trend(bodies,today), may=!b.adjAt||diff(b.adjAt,today)>=14;
      if (b.aim==='lose'&&bmi(w,b.h)<18.5) out.push({t:'BMIが18.5を下回っています。減量はここで止めて、維持に切り替えてください。',act:'keep',b:'維持に切り替える'});
      else if (t!=null&&f&&!f.no) { const S=(t>=.05?'+':'')+(Math.abs(t)<.05?0:t).toFixed(1)+'%', full=plan.food==='full'; let d=0,msg='';
        if (f.aim==='lose') { if (t<-1) { d=150; msg=`体重は週${S}で、減り方が速すぎます。`; } else if (t>-.2) { d=-150; msg=`体重は週${S}で、まだあまり減っていません。`; } }
        else if (f.aim==='gain') { if (t<.1) { d=150; msg=`体重は週${S}で、まだあまり増えていません。`; } else if (t>.5) { d=-150; msg=`体重は週${S}で、増え方が速めです。`; } }
        else if (Math.abs(t)>.5) { d=t>0?-150:150; msg=`体重は週${S}で動いています。`; }
        if (!d) out.push({t:`体重は週${S}で、予定どおりです。`,good:true});
        else if (full&&may&&!(d<0&&f.atFloor)) out.push({t:msg,act:'kcal',v:d,b:`1日の目標を${d>0?'+':'−'}150kcalにする`});
        else out.push({t:msg+(full&&!may?'食事の量を変えたばかりなので、2週間は様子を見ましょう。':d>0?'食べる量を少し増やしましょう。':'食べる量か活動量を見直しましょう。')}); }
      if (plan.food&&plan.food!=='off'&&f&&!f.no) { const L=meals.filter(m=>m.date>add(today,-8)&&m.date<today&&m.items.length); if (L.length>=3) { const av=L.reduce((a,m)=>a+m.items.reduce((c,i)=>c+i.p,0),0)/L.length; out.push(av<f.p*.8?{t:`記録した日のたんぱく質は平均${Math.round(av)}gで、目標より${Math.round(f.p-av)}g少なめです。`}:{t:`たんぱく質は平均${Math.round(av)}gとれています。`,good:true}); } }
    }
    return out;
  }

  // 本番前に軽い重さで体を慣らす（4割×8回、6割×5回、8割×3回。このアプリの設定）
  function warm(x, w) {
    if (!x.bar || w<=20) return [];
    const out=[]; for (const [f,r] of [[.4,8],[.6,5],[.8,3]]) { const v=Math.max(20,Math.floor(w*f/x.step+1e-6)*x.step); if (v<w && !out.some(a=>a.w===v)) out.push({w:v,r}); }
    return out;
  }
  // 1回以上トレーニングした週が、今週まで何週続いているか。今週がまだなら先週まで
  function streak(logs, today=ymd()) {
    const mon=d=>add(d,-((date(d).getDay()+6)%7)), S=new Set(logs.filter(l=>l.date<=today).map(l=>mon(l.date)));
    let d=mon(today), n=0; if (!S.has(d)) d=add(d,-7); while (S.has(d)) { n++; d=add(d,-7); } return n;
  }

  // 部位ごとに、最後に鍛えてから何日たったか。補助だけの日は2セットで1セット分と数え、合計1セット以上なら鍛えた日とする。
  // まだ一度も鍛えていない部位は、最初の記録からの日数（never）
  const GAP=7;
  function gaps(logs, today=ymd()) {
    const L=logs.filter(l=>l.date<=today); if (!L.length) return null;
    const first=L.reduce((a,l)=>l.date<a?l.date:a,today), last=M.map(()=>null);
    for (const d of new Set(L.map(l=>l.date))) doneSets(L,d,d).forEach((n,m)=>{ if (n>=1&&(!last[m]||d>last[m])) last[m]=d; });
    return last.map((d,m)=>({m,last:d,never:!d,days:diff(d||first,today)}));
  }
  /* ---- 消費カロリー：METs×体重kg×時間（1MET＝約1kcal/kg/時）。値は 2024 Adult Compendium ---- */
  const RUN=[[3.2,2.8],[4,3],[5,3.8],[6,4.8],[6.6,6.5],[7.3,7.8],[8.2,8.5],[9.1,9],[9.8,9.3],[10.8,10.5],[11.3,11],[12.1,11.8],[12.9,12],[13.8,12.5],[14.5,13],[15.2,14.8],[16.1,14.8],[17.7,16.8],[19.3,18.5],[20.9,19.8],[22.5,23]];
  const runMet=v=>{ if (v<=RUN[0][0]) return RUN[0][1]; for (let i=1;i<RUN.length;i++) if (v<=RUN[i][0]) { const [a,p]=RUN[i-1],[b,q]=RUN[i]; return p+(q-p)*(v-a)/(b-a); } return RUN[RUN.length-1][1]; };
  const runKcal=(x,w)=>w>0&&x.min>0&&x.km>0 ? runMet(x.km/(x.min/60))*w*x.min/60 : 0;
  // 筋トレ：休憩込みで1セット3分。重りを使う種目3.5、自重3.0（どちらも一般的な強さの値）
  const liftKcal=(items,w)=>w>0 ? items.reduce((a,i)=>a+i.sets.length*(i.k==='w'?3.5:3),0)*3/60*w : 0;

  function plates(w) {
    if (w<20) return null; let s=(w-20)/2; const out=[];
    for (const p of [20,15,10,5,2.5,1.25]) while (s>=p-1e-6) { out.push(p); s-=p; }
    return {out, rest:s*2};
  }
  return {GOAL,goalOf,range,rampOf,enough,fullDays,tune,GAP,gaps,runMet,runKcal,liftKcal,warm,streak,M,GYM,isLift,weekOf,week,dayMenu,needs,doneSets,ageOf,bmi,food,trend,review,X,byId,GOALS,custom,ex,ymd,date,add,diff,est,bestOf,curMax,tgtMax,weeks,judge,schedule,menu,sub,lastOf,plates,prescribe,limit};
})();
if (typeof module!=='undefined') module.exports=E;
