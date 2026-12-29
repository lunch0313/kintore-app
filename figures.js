// 種目の絵。始めと終わりの姿勢を座標で持ち、そのあいだを動かす。すべて自作の図。
const FIG = (() => {
  const L={t:34,u:18,fo:17,th:27,sh:27}, rad=a=>a*Math.PI/180;
  // 2本の骨の先端が (x,y) に届くように、関節の位置を求める
  function ik(a,b,l1,l2,side){ let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01; const m=l1+l2-.2; if(d>m){b=[a[0]+dx/d*m,a[1]+dy/d*m];dx=b[0]-a[0];dy=b[1]-a[1];d=m} const q=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-q*q)); return [[a[0]+dx/d*q-dy/d*h*side,a[1]+dy/d*q+dx/d*h*side],b]; }
  // 横向き：p=腰 t=体の角度 a=手 f=足 e,k=ひじ・ひざの向き  正面向き：v=1
  const stand={p:[80,64],t:88,f:[80,117],k:-1}, G=118;
  const P={
    run:{e:1,k:-1,A:{p:[78,62],t:80,a:[97,44],a2:[66,54],f:[100,108],f2:[50,96]},B:{p:[78,62],t:80,a:[66,54],a2:[97,44],f:[50,96],f2:[100,108]},o:''},
    bench:{e:-1,k:-1,A:{p:[94,84],t:180,a:[60,48],f:[116,116]},B:{a:[66,71]},o:'bench bar'},
    dbfloor:{e:-1,k:-1,A:{p:[94,110],t:180,a:[60,75],f:[124,117]},B:{a:[67,96]},o:'mat db'},
    incdb:{e:-1,k:-1,A:{p:[92,92],t:142,a:[66,37],f:[120,117]},B:{a:[76,62]},o:'incline db'},
    chestp:{e:1,k:-1,A:{p:[56,88],t:92,a:[68,60],f:[88,117]},B:{a:[89,58]},o:'seat handle'},
    squat:{e:1,k:-1,A:{...stand,a:[86,40]},B:{p:[62,92],t:58,a:[86,72],f:[80,117]},o:'sbar'},
    smith:{e:1,k:-1,A:{...stand,a:[86,40]},B:{p:[66,92],t:72,a:[84,70],f:[88,117]},o:'sbar rail'},
    goblet:{e:1,k:-1,A:{...stand,a:[94,44]},B:{p:[62,92],t:64,a:[92,72],f:[80,117]},o:'db'},
    bsq:{e:1,k:-1,A:{...stand,a:[84,66]},B:{p:[60,92],t:58,a:[112,62],f:[80,117]},o:''},
    dead:{e:1,k:-1,A:{p:[56,86],t:32,a:[86,102],f:[80,117]},B:{p:[78,64],t:88,a:[84,66]},o:'bar'},
    rdl:{e:1,k:-1,A:{p:[78,64],t:88,a:[84,66],f:[80,117]},B:{p:[60,68],t:12,a:[88,94]},o:'bar'},
    dbrdl:{e:1,k:-1,A:{p:[78,64],t:88,a:[84,66],f:[80,117]},B:{p:[60,68],t:12,a:[88,94]},o:'db'},
    good:{e:1,k:-1,A:{p:[78,64],t:88,a:[82,60],f:[80,117]},B:{p:[60,68],t:14,a:[68,64]},o:''},
    row:{e:1,k:-1,A:{p:[58,72],t:24,a:[90,92],f:[74,117]},B:{a:[74,74]},o:'bar'},
    dbrow:{e:1,k:-1,A:{p:[54,74],t:18,a:[86,96],a2:[104,86],f:[64,117]},B:{a:[72,74]},o:'db chair'},
    srow:{e:1,k:-1,A:{p:[48,90],t:82,a:[86,66],f:[98,98]},B:{t:94,a:[62,72]},o:'low cable'},
    legp:{e:1,k:-1,A:{p:[56,98],t:128,a:[62,104],f:[86,72]},B:{f:[96,62]},o:'press'},
    lege:{e:1,k:-1,A:{p:[56,80],t:96,a:[58,84],f:[86,106]},B:{f:[109,80]},o:'seat roll'},
    legc:{e:1,k:-1,A:{p:[56,80],t:96,a:[58,84],f:[109,84]},B:{f:[78,106]},o:'seat roll'},
    face:{e:1,k:-1,A:{p:[58,64],t:90,a:[91,34],f:[58,117]},B:{a:[72,24]},o:'hi cable'},
    push:{e:1,k:-1,A:{p:[62,64],t:84,a:[81,42],f:[62,117]},B:{a:[76,64]},o:'top cable'},
    curl:{e:1,k:-1,A:{p:[72,64],t:89,a:[78,64],f:[72,117]},B:{a:[88,36]},o:'db'},
    abm:{e:1,k:-1,A:{p:[62,82],t:92,a:[72,46],f:[88,112]},B:{t:52,a:[92,56]},o:'seat'},
    plank:{e:1,k:1,A:{p:[88,98],t:172,a:[42,115],f:[138,114]},B:{p:[88,96]},o:'mat'},
    pushup:{e:-1,k:1,A:{p:[86,94],t:157,a:[52,114],f:[137,115]},B:{p:[86,107],t:177,a:[54,114]},o:''},
    narrow:{e:-1,k:1,A:{p:[86,94],t:157,a:[55,114],f:[137,115]},B:{p:[86,107],t:177,a:[60,114]},o:''},
    pike:{e:-1,k:1,A:{p:[86,64],t:216,a:[40,114],f:[116,115]},B:{p:[82,68],t:232,a:[40,114]},o:''},
    bulg:{e:1,k:-1,A:{p:[78,68],t:86,a:[80,70],f:[92,117],f2:[40,90]},B:{p:[66,88],t:74,a:[72,90],f:[92,117],f2:[40,90]},o:'step'},
    hip:{e:1,k:-1,A:{p:[70,111],t:180,a:[64,115],f:[102,117],f2:[118,92]},B:{p:[70,95],t:205,a:[62,115],f2:[116,68]},o:'mat'},
    super:{e:1,k:1,A:{p:[86,110],t:179,a:[18,112],f:[139,114]},B:{t:166,a:[19,88],f:[136,94]},o:'mat'},
    yraise:{e:1,k:1,A:{p:[86,110],t:178,a:[20,114],f:[139,114]},B:{t:172,a:[22,90],f:[139,114]},o:'mat'},
    legr:{e:1,k:-1,A:{p:[74,111],t:180,a:[62,115],f:[127,111]},B:{f:[80,58]},o:'mat'},
    dbug:{e:1,k:-1,A:{p:[78,110],t:180,a:[44,76],f:[104,92],f2:[104,92]},B:{a:[14,104],f:[130,106],f2:[104,92]},o:'mat'},
    ohp:{v:1,A:{y:64,a:[20,24],f:9},B:{a:[21,-2]},o:'bar',e:1},
    dbohp:{v:1,A:{y:64,a:[25,24],f:9},B:{a:[15,-1]},o:'db',e:1},
    shp:{v:1,A:{y:80,a:[26,40],s:1},B:{a:[20,14]},o:'grip seat',e:1},
    lat:{v:1,A:{y:82,a:[27,18],s:1},B:{a:[25,44]},o:'pull',e:1},
    pullup:{v:1,A:{y:78,a:[24,11],h:1},B:{y:56,a:[24,11]},o:'chin',e:1},
    side:{v:1,A:{y:64,a:[19,64],f:9},B:{a:[44,32]},o:'db',e:1},
    pec:{v:1,A:{y:80,a:[42,46],s:1},B:{a:[8,60]},o:'grip seat',e:1},
  };
  P.gplank=P.plank; P.wide=P.pushup; P.dbcurl=P.curl;
  const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],t)):a+(b-a)*t, f=v=>v.toFixed(1);
  const ln=(a,b,w,c)=>`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const ci=(c,r,k,x='')=>`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${r}" fill="${k}" ${x}/>`, rc=(x,y,w,h,k,r=3)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${k}"/>`;
  const C={b:'#d9dce1',d:'#a3a9b3',far:'#7d838e',eq:'#4b505a',eq2:'#686e79',on:'var(--hot)',mid:'var(--warm)'};

  function pose(D,t){ const A=D.A,B={...A,...D.B},o={}; for(const k in A) o[k]=typeof A[k]==='number'||Array.isArray(A[k])?mix(A[k],B[k],t):A[k]; return o; }
  // m=[主に使う部位, 補助の部位]
  function draw(id,m,t){
    const D=P[id]; if(!D) return generic(m); const q=pose(D,t), hit=i=>m[0].includes(i)?C.on:m[1].includes(i)?C.mid:null, has=w=>(' '+D.o+' ').includes(' '+w+' ');
    return D.v?front(D,q,hit,has):side(D,q,hit,has);
  }
  function side(D,q,hit,has){
    const p=q.p, n=[Math.cos(rad(q.t)),-Math.sin(rad(q.t))], s=[p[0]+n[0]*L.t,p[1]+n[1]*L.t], hd=[s[0]+n[0]*14,s[1]+n[1]*14], [e,a]=ik(s,q.a,L.u,L.fo,D.e), [k,ft]=ik(p,q.f,L.th,L.sh,D.k);
    // 体の前側の向き。寝ている姿勢はうつ伏せか仰向けで変わる
    const prone=/plank|pushup|narrow|pike|super|yraise/.test(Object.keys(P).find(x=>P[x]===D)), supine=/bench|dbfloor|incdb|legp|hip|legr|dbug/.test(Object.keys(P).find(x=>P[x]===D));
    let fr=[-n[1],n[0]]; if(prone||supine){ const up=fr[1]<0; if(prone===up) fr=[-fr[0],-fr[1]]; } else if(fr[0]<0&&Math.abs(fr[0])>.3) fr=[-fr[0],-fr[1]];
    const at=(u,v)=>[p[0]+n[0]*L.t*u+fr[0]*v,p[1]+n[1]*L.t*u+fr[1]*v];
    let b='',z='';
    if(has('mat')) b+=rc(14,G+1,132,4,C.eq,2);
    if(has('bench')) b+=rc(40,92,70,6,C.eq)+rc(50,98,5,20,C.eq,1)+rc(96,98,5,20,C.eq,1)+rc(38,52,4,66,C.eq2,2);
    if(has('incline')) b+=ln([98,101],[60,72],7,C.eq)+ln([96,102],[112,102],7,C.eq)+rc(84,104,5,14,C.eq,1);
    if(has('seat')) b+=rc(36,q.p[1]+8,46,6,C.eq)+ln([42,q.p[1]+6],[42,q.p[1]-38],6,C.eq)+rc(52,q.p[1]+14,6,G-q.p[1]-14,C.eq,1);
    if(has('chair')) b+=rc(94,92,34,5,C.eq)+rc(97,97,4,21,C.eq,1)+rc(121,97,4,21,C.eq,1);
    if(has('step')) b+=rc(22,96,32,6,C.eq)+rc(26,102,4,16,C.eq,1)+rc(46,102,4,16,C.eq,1);
    if(has('rail')) b+=rc(82,6,3,112,C.eq,1);
    if(has('press')) b+=ln([40,112],[80,112],6,C.eq)+ln([44,108],[24,72],6,C.eq)+ln([ft[0]-9,ft[1]-13],[ft[0]+15,ft[1]+13],6,C.eq2)+ln([112,34],[136,112],4,C.eq);
    for(const [w,y,x] of [['low',70,140],['hi',22,140],['top',8,96]]) if(has(w)){ b+=rc(x===96?120:138,4,6,114,C.eq,2)+(x===96?ln([94,8],[122,8],4,C.eq):''); z+=ln(a,[x,y],1.5,C.eq2); }
    if(has('low')) b+=rc(28,100,50,5,C.eq)+ln([102,86],[106,110],5,C.eq);
    // 奥の手足
    if(q.f2){ const [k2,f2]=ik(p,q.f2,L.th,L.sh,D.k); b+=ln(p,k2,11,C.far)+ln(k2,f2,8,C.far); }
    if(q.a2){ const [e2,a2]=ik(s,q.a2,L.u,L.fo,1); b+=ln(s,e2,7,C.far)+ln(e2,a2,6,C.far); }
    // 胴
    let w=ln(p,at(.88,0),17,C.b)+ci(p,8.5,C.b);
    const strip=(i,u1,u2,v,t)=>{ const c=hit(i); return c?ln(at(u1,v),at(u2,v),t,c):''; };
    w+=strip(1,.42,.86,-4.6,7)+strip(0,.68,.86,4.6,7.5)+strip(7,.14,.5,4.8,6);
    const kd=ln(p,k,12.5,C.b)+ln(k,ft,9,C.d), d1=[(k[0]-p[0])/L.th,(k[1]-p[1])/L.th]; let nf=[-d1[1],d1[0]]; if((ft[0]-p[0])*nf[0]+(ft[1]-p[1])*nf[1]>0||(Math.abs((k[0]-p[0])*(ft[1]-p[1])-(k[1]-p[1])*(ft[0]-p[0]))<60&&nf[0]*fr[0]+nf[1]*fr[1]<0)) nf=[-nf[0],-nf[1]];
    const thigh=(i,v,wd)=>{ const c=hit(i); return c?ln([p[0]+d1[0]*4+nf[0]*v,p[1]+d1[1]*4+nf[1]*v],[p[0]+d1[0]*21+nf[0]*v,p[1]+d1[1]*21+nf[1]*v],wd,c):''; };
    let leg=kd+thigh(5,2.6,7)+thigh(6,-2.8,6.5); if(hit(6)) leg+=ci(at(-.02,-4.6),5.5,hit(6));
    const fd=has('press')?[.45,-.9]:(prone?[0,1]:supine&&!has('bench')&&!has('incline')&&ft[1]<108?[0,-1]:[1,0]); leg+=ln(ft,[ft[0]+fd[0]*8,ft[1]+fd[1]*(prone?3:8)],7,C.d);
    const d2=[(e[0]-s[0])/L.u,(e[1]-s[1])/L.u]; let na=[-d2[1],d2[0]]; const bend=(a[0]-e[0])*na[0]+(a[1]-e[1])*na[1]; if(bend<0) na=[-na[0],-na[1]];
    const uarm=(i,v)=>{ const c=hit(i); return c?ln([s[0]+d2[0]*4+na[0]*v,s[1]+d2[1]*4+na[1]*v],[s[0]+d2[0]*14+na[0]*v,s[1]+d2[1]*14+na[1]*v],4.6,c):''; };
    const arm=ln(s,e,8.5,C.d)+ln(e,a,7,C.d)+uarm(3,1.9)+uarm(4,-1.9)+(hit(2)?ci(s,5.6,hit(2)):'')+ci(a,3.6,C.b);
    const plate=(c,r)=>ci(c,r,C.eq2)+ci(c,r-4,C.eq)+ci(c,2.5,C.b);
    let g=''; if(has('bar')) g=plate(a,15); if(has('sbar')) g=plate([s[0]-4,s[1]-2],14); if(has('db')) g=rc(a[0]-8,a[1]-3.5,16,7,C.eq2)+rc(a[0]-9,a[1]-5.5,5,11,C.eq2,2)+rc(a[0]+4,a[1]-5.5,5,11,C.eq2,2);
    if(has('handle')) b+=ln([a[0]+3,a[1]-14],[a[0]+3,a[1]+12],4,C.eq2)+ln([a[0]+3,a[1]-12],[132,20],4,C.eq)+rc(130,14,6,104,C.eq,2);
    if(has('roll')) g+=ci([(ft[0]*.8+k[0]*.2)+(D===P.legc?0:3),(ft[1]*.8+k[1]*.2)+(D===P.legc?6:-5)],5,C.eq2);
    return b+w+ci(hd,8.5,C.b)+leg+(has('sbar')?g+arm:z+g.replace(/^$/,'')+arm);
  }
  function front(D,q,hit,has){
    const c=80,y=q.y,sy=y-33,S=(i,e)=>[-1,1].map(e).join(''); let b='',w='',g='';
    if(has('seat')) b+=rc(66,22,28,72,C.eq,6)+rc(58,y+8,44,7,C.eq)+rc(76,y+14,8,G-y-14,C.eq,1);
    if(has('chin')) b+=rc(34,8,92,4,C.eq2,2)+rc(34,8,4,110,C.eq,2)+rc(122,8,4,110,C.eq,2);
    if(has('pull')) b+=ln([80,2],[80,q.a[1]],1.5,C.eq2)+rc(58,y+8,44,7,C.eq)+rc(76,y+14,8,G-y-14,C.eq,1);
    const hipc=hit(6);
    w+=[-1,1].map(d=>{ const h=[c+d*6,y], k=q.s?[c+d*17,y+10]:[c+d*8,y+27], f=q.s?[c+d*17,G-3]:q.h?[c+d*7,y+44]:[c+d*q.f,G-3]; return ln(h,k,12,C.b)+ln(k,f,9,C.d)+(q.h?'':ln(f,[f[0]+d*3,f[1]+1],7,C.d)); }).join('');
    w+=`<path d="M${c-16} ${sy}Q${c} ${sy-7} ${c+16} ${sy}L${c+10} ${y+3}Q${c} ${y+8} ${c-10} ${y+3}Z" fill="${C.b}" stroke="${C.b}" stroke-width="4" stroke-linejoin="round"/>`;
    if(hit(1)) w+=`<path d="M${c-15} ${sy+5}L${c-2} ${sy+9}V${sy+25}Q${c-10} ${sy+20} ${c-15} ${sy+5}ZM${c+15} ${sy+5}L${c+2} ${sy+9}V${sy+25}Q${c+10} ${sy+20} ${c+15} ${sy+5}Z" fill="${hit(1)}"/>`;
    if(hit(0)) w+=rc(c-14,sy+2,13,11,hit(0),5)+rc(c+1,sy+2,13,11,hit(0),5);
    if(hit(7)) w+=rc(c-5,sy+16,10,14,hit(7),4);
    w+=ci([c,sy-15],8.5,C.b); let arms='';
    const A=[-1,1].map(d=>{ const s=[c+d*17,sy+2], t=[c+d*q.a[0],q.a[1]], [e,a]=ik(s,t,L.u,L.fo,-d*(D===P.pec||D===P.side?-.0001-1:1)*(q.a[1]>sy+8&&D!==P.side&&D!==P.pec?1:-1)*-1);
      const v=[(e[0]-s[0])/L.u,(e[1]-s[1])/L.u]; arms+=ln(s,e,8.5,C.d)+ln(e,a,7,C.d)+(hit(3)?ln([s[0]+v[0]*6,s[1]+v[1]*6],[s[0]+v[0]*14,s[1]+v[1]*14],5,hit(3)):'')+(hit(4)?ln([s[0]+v[0]*5,s[1]+v[1]*5+2],[s[0]+v[0]*14,s[1]+v[1]*14+2],4,hit(4)):'')+(hit(2)?ci(s,6,hit(2)):'')+ci(a,3.6,C.b); return a; });
    if(has('bar')||has('pull')) g+=ln([has('bar')?30:44,A[0][1]],[has('bar')?130:116,A[1][1]],3,C.eq2)+(has('bar')?rc(28,A[0][1]-15,6,30,C.eq2,2)+rc(126,A[0][1]-15,6,30,C.eq2,2):'');
    if(has('db')) g+=A.map(a=>rc(a[0]-8,a[1]-3.5,16,7,C.eq2)+rc(a[0]-9,a[1]-5.5,5,11,C.eq2,2)+rc(a[0]+4,a[1]-5.5,5,11,C.eq2,2)).join('');
    if(has('grip')) g+=A.map(a=>ln([a[0],a[1]-8],[a[0],a[1]+8],4,C.eq2)).join('');
    return b+w+g+arms;
  }
  const generic=m=>rc(40,58,80,8,C.eq2)+rc(34,40,14,44,C.b,4)+rc(112,40,14,44,C.b,4)+rc(24,48,10,28,C.d,3)+rc(126,48,10,28,C.d,3);
  const svg=(id,m,t=1,cls='')=>`<svg class="fig ${cls}" viewBox="8 -14 144 140" aria-hidden="true" data-fig="${P[id]?id:''}">${draw(id,m,t)}</svg>`;
  return {svg,draw,has:id=>!!P[id]};
})();
if(typeof module!=='undefined') module.exports=FIG;
