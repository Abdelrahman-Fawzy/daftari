/* ---- page ---- */
let rmNightSel=null;
function vRamadan(){const R=rmInfo();if(!R)return `<div class="mhead"><h2>رمضان</h2></div><p class="note">المتصفح ده مش بيدعم التقويم الهجري.</p>`;
  const tk=key(new Date()),k=key(day),g=rmG(R),Y=R.test?'(تجربة)':ar(R.y);let h='';
  const testBar=`<section class="card rmtest" style="grid-column:1/-1"><h2>جرّب وضع رمضان <small>عشان تشوف شكله قبل ما ييجي</small></h2><div class="qlch">${[['pre','قبل رمضان'],['1','أول يوم'],['15','يوم ١٥'],['23','يوم ٢٣ (العشر)'],['30','آخر يوم'],['post','بعد العيد']].map(([v,n])=>`<button class="chip ${R.test==v?'on':''}" data-a="rmtest" data-v="${v}">${n}</button>`).join('')}${R.test?`<button class="chip" data-a="rmtest" data-v="">اقفل التجربة</button>`:''}</div>${R.test?'<p class="note">التجربة بتكتب على أيام حقيقية، فامسح اللي جربته لو مش عايزه.</p>':''}</section>`;
  /* goals */
  const goals=`<section class="card"><h2>أهدافك لرمضان</h2><form data-f="rmgoals" class="rmgf">
    <label class="fld"><span>كام ختمة؟</span><select name="kh">${[1,2,3,4,5].map(n=>`<option value="${n}" ${(g.kh||1)==n?'selected':''}>${n===1?'ختمة واحدة':n===2?'ختمتين':ar(n)+' ختمات'} (${ar(Math.ceil(604*n/R.len))} صفحة في اليوم)</option>`).join('')}</select></label>
    <label class="fld"><span>هدفك في القيام كل ليلة</span><select name="qlv">${[1,2,3].map(n=>`<option value="${n}" ${(g.qlv||1)==n?'selected':''}>${QLV[n][0].replace('من ','')} (${ar(QLV[n][1])} آية)</option>`).join('')}</select></label>
    <label class="fld"><span>تفطير صائم (عدد في الشهر)</span><input type="text" inputmode="numeric" name="tft" value="${g.tft||''}" placeholder="مثلًا 10"></label>
    <label class="fld"><span>صدقة كل يوم (جنيه)</span><input type="text" inputmode="numeric" name="sdt" value="${g.sdt||''}" placeholder="مثلًا 20"></label>
    <label class="fld"><span>حاجة عايز تبطلها في رمضان</span><input type="text" name="hb" value="${esc(g.hb||'')}" placeholder="مثلًا السجاير أو السوشيال ميديا"></label>
    <button class="btn">احفظ الأهداف</button></form></section>`;
  const adj=`<details class="qdt rmadj"><summary>رمضان بدأ عندك في يوم تاني؟</summary><p class="note">التواريخ محسوبة بتقويم أم القرى. لو الرؤية في بلدك خلّت رمضان يبدأ بيوم بدري أو متأخر، أو كان ٢٩ يوم بدل ٣٠، عدّلها هنا.</p><div class="qlch">${[[-1,'يوم بدري'],[0,'زي التقويم'],[1,'يوم متأخر']].map(([v,n])=>`<button class="chip ${(rmCfg().adj||0)==v?'on':''}" data-a="rmadj" data-v="${v}">${n}</button>`).join('')}${[29,30].map(v=>`<button class="chip ${R.len==v?'on':''}" data-a="rmlen" data-v="${v}">${ar(v)} يوم</button>`).join('')}</div></details>`;
  if(R.phase==='pre'||R.phase==='off'&&!rmQada(R).left){
    h=`<section class="card rmc" style="grid-column:1/-1"><h2>رمضان ${Y}</h2><p class="rmbig">${rmToGo()>0?'فاضل '+rmPl(rmToGo(),RW.day)+' على رمضان':'رمضان خلص'}</p><p class="note">${R.toStart>0?'أول يوم '+fmtD(parse(R.start))+' إن شاء الله، حسب تقويم أم القرى.':''} اللهم بلّغنا رمضان.</p>${adj}</section>${goals}${testBar}`;
    return `<div class="mhead"><h2>رمضان</h2></div><div class="grid">${h}</div>`}
  if(R.phase==='ram'||rmDN(R,k)){const kk=rmDN(R,k)?k:(R.dayN?tk:R.start),n=rmDN(R,kk),ds=rmDays(R),pastDs=ds.filter(x=>x<=tk),F=pastDs.map(x=>rd(x).f),Q=rmQada(R),un=pastDs.filter(x=>!rd(x).f&&x<tk).length;
    h+=`<section class="card rmc" style="grid-column:1/-1"><h2>رمضان ${Y} <small>يوم ${ar(n)} من ${ar(R.len)}</small></h2><div class="rmtop">${kk===tk?rmCDBox():''}${rmFastBox(R,kk)}</div>
      <details class="jsrc"><summary>دعاء الفطر وفضل السحور</summary><p>${RMH.iftar[0]}</p><small>${RMH.iftar[1]}</small><p>${RMH.suhoor[0]}</p><small>${RMH.suhoor[1]}</small></details></section>`;
    h+=`<section class="card"><h2>الصيام <small>${ar(F.filter(x=>x==='y').length)} من ${ar(R.len)}</small></h2><div class="rmstrip" style="grid-template-columns:repeat(${Math.min(R.len,15)},1fr)">${ds.map((x,i)=>{const f=rd(x).f;return `<button class="${f==='y'?'y':f==='x'?'x':x>tk?'fut':''} ${x===kk?'cur':''}" data-a="rmday" data-k="${x}" ${x>tk?'disabled':''} aria-label="يوم ${ar(i+1)}: ${f==='y'?'صايم':f==='x'?'فاطر بعذر':'مش متسجّل'}">${ar(i+1)}</button>`}).join('')}</div>
      <div class="leg"><span><i style="background:var(--teal2)"></i>صايم</span><span><i style="background:var(--acc)"></i>فاطر بعذر</span><span><i style="background:var(--soft)"></i>مش متسجّل</span></div>
      ${Q.owed?`<p class="note">عليك ${rmPl(Q.owed,RW.day)} قضاء بعد رمضان.</p>`:''}${un?`<p class="note">فيه ${rmPl(un,RW.day)} عدّوا من غير ما تعلّم عليهم. دوس على اليوم وعلّمه.</p>`:''}${rmSrc('sawm')}</section>`;
    h+=`<section class="card"><h2>الختمة <small>${(g.kh||1)===1?'ختمة واحدة':g.kh==2?'ختمتين':ar(g.kh)+' ختمات'}</small></h2>${rmKhBox(R,kk,1)}<p class="note">لو اتأخرت يوم، ورد الأيام الجاية بيزيد لوحده عشان تلحق.</p></section>`;
    /* taraweeh */
    const NT=[];for(let i=1;i<=R.len;i++){const e=rmEve(R,i);NT.push({i,e,g:qlGet(e),fut:e>tk,m:rd(e).trm})}const tn=NT.filter(x=>x.g.p),goalN=NT.filter(x=>x.g.lv>=(g.qlv||1)).length,te=rmDN(R,tk)?tk:null;
    h+=`<section class="card"><h2>التراويح والقيام <small>${rmPl(tn.length,RW.night)}</small></h2><div class="qls" style="grid-template-columns:repeat(${Math.min(R.len,15)},1fr)">${NT.map(x=>`<i class="${x.g.p?'l'+x.g.lv:''}" title="ليلة ${ar(x.i)}: ${x.g.p?(x.g.a?ar(x.g.a)+' آية':'قمت')+(x.m?' · في المسجد':''):x.fut?'لسه':'من غير قيام'}"></i>`).join('')}</div>
      <p class="note">وصلت لهدفك (${QLV[g.qlv||1][0].replace('من ','')}) في ${rmPl(goalN,RW.night)}. التراويح بتتسجّل من قسم القيام.</p>
      ${te&&MALE()?`<div class="rmq"><span>تراويح الليلة في المسجد؟</span><button class="jb qlw ${rd(te).trm?'on':''}" data-a="rmtrm" data-k="${te}" aria-pressed="${!!rd(te).trm}">${rd(te).trm?'✓ في المسجد':'في المسجد؟'}</button></div>`:''}
      <a class="btn ghost" href="#qiyam">سجّل قيام الليلة</a>${rmSrc('qiyam')}</section>`;
    /* last ten */
    const sel=rmNightSel&&rmNightSel>=21&&rmNightSel<=R.len?rmNightSel:Math.min(R.len,Math.max(21,n+1)),se=rmEve(R,sel),sr=rd(se),sq=qlGet(se),seFut=se>tk;
    h+=`<section class="card" style="grid-column:1/-1"><h2>العشر الأواخر <small>تحرّوا ليلة القدر في الوتر</small></h2><div class="rmten-g">${NT.filter(x=>x.i>=21).map(x=>{const r=rd(x.e),c=[x.g.p,r.lq,r.it,(r.sd||0)>0].filter(Boolean).length;return `<button class="${x.i%2?'odd':''} ${x.i===sel?'cur':''} ${x.fut?'fut':''}" data-a="rmnight" data-v="${x.i}" aria-pressed="${x.i===sel}"><b>${ar(x.i)}</b><small>${x.fut?'لسه':c?'●'.repeat(c):'—'}</small></button>`}).join('')}</div>
      <div class="rmtn"><h3 class="sh3">ليلة ${ar(sel)}${sel%2?' (وترية)':''} <small>${fmtD(parse(se))} بعد المغرب</small></h3>${seFut?'<p class="note">لسه ما جاتش.</p>':`<div class="jxs rmtx">
       <div class="jx"><button class="${sq.p?'on':''}" data-a="rmqlgo" data-k="${se}" aria-pressed="${sq.p}"><span><b>قيام الليل</b><small>${sq.p?(sq.a?ar(sq.a)+' آية':'قمت')+(sq.lv?' · '+QLV[sq.lv][0]:''):'سجّله من قسم القيام'}</small></span></button></div>
       <div class="jx"><button class="${sr.lq?'on':''}" data-a="rmlq" data-k="${se}" aria-pressed="${!!sr.lq}"><span><b>دعاء ليلة القدر</b><small>اللهم إنك عفوٌّ تحب العفو فاعفُ عني</small></span></button></div>
       <div class="jx"><button class="${sr.it?'on':''}" data-a="rmit" data-k="${se}" aria-pressed="${!!sr.it}"><span><b>اعتكاف</b><small>في المسجد</small></span></button></div>
       <div class="jx"><button class="${(sr.sd||0)>0?'on':''}" data-a="rmsdgo" data-k="${se}" aria-pressed="${(sr.sd||0)>0}"><span><b>صدقة الليلة</b><small>${(sr.sd||0)>0?ar(sr.sd)+' جنيه':'سجّلها في كارت الخير'}</small></span></button></div></div>`}</div>
      ${rmSrc('witr')}${rmSrc('afw')}${rmSrc('qadr')}</section>`;
    /* khair */
    const sdT=pastDs.reduce((s,x)=>s+(rd(x).sd||0),0),tfT=ds.reduce((s,x)=>s+(rd(x).tf||0),0),um=ds.some(x=>rd(x).um);
    h+=`<section class="card rmkhair"><h2>الخير في رمضان</h2>
      <label class="fld"><span>صدقة ${kk===tk?'النهارده':'اليوم ده'} (جنيه)</span><input class="jinp" type="text" inputmode="numeric" data-rmi="sd" data-k="${kk}" value="${rd(kk).sd||''}" placeholder="${g.sdt?'هدفك '+g.sdt+' جنيه':'المبلغ'}"></label>
      <div class="rmq"><span>تفطير صائم ${kk===tk?'النهارده':''}</span><button class="jb jm" data-a="rmtf" data-k="${kk}" data-n="-1" aria-label="قلّل" ${(rd(kk).tf||0)?'':'disabled'}>−</button><b>${ar(rd(kk).tf||0)}</b><button class="jb" data-a="rmtf" data-k="${kk}" data-n="1" aria-label="زوّد">+</button></div>
      <div class="kpis" style="margin-top:12px"><div><small>صدقة الشهر</small><span class="big">${ar(sdT)}</span> جنيه</div><div><small>فطّرت</small><span class="big">${ar(tfT)}</span>${g.tft?' من '+ar(g.tft):''} صائم</div></div>
      <div class="rmq"><span>عمرة في رمضان</span><button class="jb qlw ${um?'on':''}" data-a="rmum" data-k="${kk}" aria-pressed="${um}">${um?'✓ اعتمرت':'اعتمرت؟'}</button></div>
      ${rmSrc('tafteer')}${rmSrc('umrah')}</section>`;
    h+=rmFitrCard(R)+rmHabitCard(R,kk)+goals+rmSumCard(R)+`<section class="card" style="grid-column:1/-1">${adj}</section>`+testBar;
    return `<div class="mhead"><h2>رمضان</h2></div><div class="grid">${h}</div>`}
  /* after Ramadan */
  const S=rmShw(R),Q=rmQada(R);
  h+=`<section class="card rmc"><h2>الست من شوال <small>${ar(S.n)} من ٦</small></h2><div class="rmsix">${[0,1,2,3,4,5].map(i=>`<i class="${i<S.n?'on':''}"></i>`).join('')}</div>
    ${S.can?(S.isEid?'<p class="note">النهارده يوم العيد، والصيام فيه حرام. كل سنة وانت طيب!</p>':`<button class="jb qlw ${rd(tk).sw?'on':''}" data-a="rmsw" data-k="${tk}" aria-pressed="${!!rd(tk).sw}">${rd(tk).sw?'✓ صايم النهارده من الست':'صايم النهارده من الست؟'}</button><p class="note">فاضل ${rmPl(Math.max(0,29-R.shw),RW.day)} في شوال.</p>`):'<p class="note">شوال خلص.</p>'}${rmSrc('shawwal')}</section>
   <section class="card"><h2>القضاء <small>${Q.owed?ar(Q.made)+' من '+ar(Q.owed):''}</small></h2>${Q.owed?`<p class="rmbig">${Q.left?'فاضل عليك '+rmPl(Q.left,RW.day):'خلصت القضاء، تقبّل الله'}</p>${Q.left&&tk!==R.eid?`<button class="jb qlw ${rd(tk).qd?'on':''}" data-a="rmqd" data-k="${tk}" aria-pressed="${!!rd(tk).qd}">${rd(tk).qd?'✓ صايم قضاء النهارده':'صايم قضاء النهارده؟'}</button>`:''}`:'<p class="note">مفيش أيام قضاء عليك من رمضان ده.</p>'}</section>`;
  h+=rmFitrCard(R)+rmSumCard(R)+`<section class="card" style="grid-column:1/-1">${adj}</section>`+testBar;
  return `<div class="mhead"><h2>بعد رمضان</h2></div><div class="grid">${h}</div>`}
function rmFitrCard(R){const g=rmG(R),f=g.fitr||{},tot=(f.n||0)*(f.amt||0),late=R.phase==='ram'&&R.dayN>=R.len-5||R.phase==='post'&&R.shw<=1;
  return `<section class="card ${late&&!f.paid?'rmwarn':''}"><h2>زكاة الفطر <small>${f.paid?'✓ طلّعتها':late?'قبل صلاة العيد':''}</small></h2><form data-f="rmfitr" class="rmgf">
   <label class="fld"><span>عدد أفراد البيت (اللي بتطلّع عنهم)</span><input type="text" inputmode="numeric" name="n" value="${f.n||''}" placeholder="مثلًا 4"></label>
   <label class="fld"><span>المبلغ عن الفرد (جنيه)</span><input type="text" inputmode="numeric" name="amt" value="${f.amt||''}" placeholder="اللي أعلنته دار الإفتاء السنة دي"></label><button class="btn ghost">احسب</button></form>
   ${tot?`<p class="rmbig">${ar(tot)} جنيه</p><button class="jb qlw ${f.paid?'on':''}" data-a="rmfitp" aria-pressed="${!!f.paid}">${f.paid?'✓ طلّعتها':'طلّعتها؟'}</button>`:''}
   <p class="note">دار الإفتاء بتعلن الحد الأدنى للمبلغ كل سنة، اكتبه هنا. وبتطلع قبل صلاة العيد.</p>${rmSrc('fitr')}</section>`}
function rmHabitCard(R,k){const g=rmG(R);if(!g.hb)return '';const tk=key(new Date()),ds=rmDays(R).filter(x=>x<=tk);let cur=0,best=0;ds.forEach(x=>{if(rd(x).sl)cur=0;else{cur++;best=Math.max(best,cur)}});
  return `<section class="card"><h2>${esc(g.hb)} <small>عايز تبطلها</small></h2><p class="rmbig">${cur?'بقالك '+rmPl(cur,RW.day)+' من غيرها':'ابدأ من النهارده'}</p><p class="note">أطول فترة: ${rmPl(best,RW.day)}</p>
   <button class="jb qlw ${rd(k).sl?'on':''}" data-a="rmsl" data-k="${k}" aria-pressed="${!!rd(k).sl}" style="${rd(k).sl?'':''}">${rd(k).sl?'رجعتلها اليوم ده (دوس تشيلها)':'رجعتلها اليوم ده؟'}</button><p class="note">لو رجعتلها مرة، مش مشكلة. العدّاد يبدأ من جديد، وكمّل.</p></section>`}
function rmStats(R){const tk=key(new Date()),ds=rmDays(R).filter(x=>x<=tk),pg=ds.reduce((s,x)=>s+(rd(x).pg||0),0),NT=[];for(let i=1;i<=R.len;i++){const e=rmEve(R,i);if(e<=tk)NT.push({i,g:qlGet(e),r:rd(e)})}
  const g=rmG(R);let cur=0,best=0;ds.forEach(x=>{if(rd(x).sl)cur=0;else{cur++;best=Math.max(best,cur)}});
  return {fast:ds.filter(x=>rd(x).f==='y').length,len:R.len,pg,kh:Math.floor(pg/604),qn:NT.filter(x=>x.g.p).length,qa:NT.reduce((s,x)=>s+x.g.a,0),ten:NT.filter(x=>x.i>=21&&x.g.p).length,sd:ds.reduce((s,x)=>s+(rd(x).sd||0),0),tf:ds.reduce((s,x)=>s+(rd(x).tf||0),0),um:ds.some(x=>rd(x).um),hb:g.hb,hbBest:best}}
function rmSumCard(R){const S=rmStats(R),done=R.phase==='post';
  return `<section class="card rmsum"><h2>${done?'رمضانك':'رمضانك لحد دلوقتي'}</h2><div class="kpis rmk"><div><small>صيام</small><span class="big">${ar(S.fast)}</span> من ${ar(S.len)}</div><div><small>قرآن</small><span class="big">${ar(S.pg)}</span> صفحة${S.kh?` · ${S.kh===1?'ختمة':ar(S.kh)+' ختمات'}`:''}</div><div><small>قيام</small><span class="big">${ar(S.qn)}</span> ليلة</div><div><small>آيات القيام</small><span class="big">${ar(S.qa)}</span></div><div><small>العشر الأواخر</small><span class="big">${ar(S.ten)}</span> ليلة</div><div><small>صدقة</small><span class="big">${ar(S.sd)}</span> جنيه</div><div><small>فطّرت</small><span class="big">${ar(S.tf)}</span> صائم</div></div>
   <button class="btn" data-a="rmimg" style="margin-top:12px">احفظ صورة رمضانك</button><p class="note">صورة تتحفظ على جهازك أو تبعتها لأهلك وصحابك.</p></section>`}
async function rmImage(){const R=rmInfo(),S=rmStats(R),W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  try{await document.fonts.load('700 80px "Readex Pro"','رمضان');await document.fonts.load('500 30px "IBM Plex Sans Arabic"','صيام')}catch(_){}
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b3d2c');g.addColorStop(1,'#04170f');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(226,182,92,.08)';x.lineWidth=2;for(let i=0;i<14;i++)for(let j=0;j<17;j++){x.save();x.translate(i*84+42,j*84+42);x.strokeRect(-16,-16,32,32);x.rotate(Math.PI/4);x.strokeRect(-16,-16,32,32);x.restore()}
  const lant=(cx,len,s)=>{x.strokeStyle='#c3922f';x.lineWidth=2;x.beginPath();x.moveTo(cx,0);x.lineTo(cx,len);x.stroke();x.save();x.translate(cx,len);x.scale(s,s);x.fillStyle='#e2b65c';x.beginPath();x.moveTo(-14,8);x.lineTo(14,8);x.lineTo(20,40);x.lineTo(0,70);x.lineTo(-20,40);x.closePath();x.fill();x.fillStyle='#fff3c4';x.globalAlpha=.85;x.beginPath();x.ellipse(0,40,8,14,0,0,7);x.fill();x.globalAlpha=1;x.fillStyle='#c3922f';x.fillRect(-8,0,16,9);x.restore()};
  lant(120,90,1.3);lant(220,160,1);lant(W-140,120,1.2);
  x.fillStyle='#e2b65c';x.beginPath();x.arc(W-260,110,46,0,7);x.fill();x.fillStyle='#08301f';x.beginPath();x.arc(W-240,96,42,0,7);x.fill();
  x.direction='rtl';x.textAlign='center';x.fillStyle='#e2b65c';x.font='700 96px "Readex Pro"';x.fillText('رمضاني',W/2,330);
  x.fillStyle='#eef6f2';x.font='500 38px "IBM Plex Sans Arabic"';x.fillText(R.test?'تجربة':'رمضان '+ar(R.y)+' هـ',W/2,395);
  const T=[['أيام الصيام',ar(S.fast)+' / '+ar(S.len)],['صفحات القرآن',ar(S.pg)+(S.kh?' · '+(S.kh===1?'ختمة':ar(S.kh)+' ختمات'):'')],['ليالي القيام',ar(S.qn)],['آيات القيام',ar(S.qa)],['العشر الأواخر',S.ten===1?'ليلة':S.ten===2?'ليلتين':ar(S.ten)+(S.ten<=10?' ليالي':' ليلة')],['الصدقة',ar(S.sd)+' جنيه'],['فطّرت',ar(S.tf)+' صائم'],[S.hb?'من غير '+S.hb:'عمرة',S.hb?(S.hbBest===2?'يومين':ar(S.hbBest)+(S.hbBest>=3&&S.hbBest<=10?' أيام':' يوم')):(S.um?'✓ اعتمرت':'—')]];
  T.forEach(([l,v],i)=>{const col=i%2,row=Math.floor(i/2),bx=col?90:W/2+15,by=460+row*190,bw=W/2-105,bh=165;x.fillStyle='rgba(255,255,255,.06)';x.strokeStyle='rgba(226,182,92,.35)';x.lineWidth=2;x.beginPath();x.roundRect(bx,by,bw,bh,24);x.fill();x.stroke();
    x.fillStyle='#b6c8bf';x.font='500 30px "IBM Plex Sans Arabic"';x.fillText(l,bx+bw/2,by+55);x.fillStyle='#fff';x.font='700 52px "Readex Pro"';x.fillText(v,bx+bw/2,by+125)});
  x.fillStyle='#e2b65c';x.font='500 34px "IBM Plex Sans Arabic"';x.fillText('تقبّل الله منا ومنكم',W/2,1250);x.fillStyle='rgba(238,246,242,.55)';x.font='500 24px "IBM Plex Sans Arabic"';x.fillText('دفتري اليومي',W/2,1300);
  return c}
function rmEvent(a,b){if(!a.startsWith('rm'))return false;const k=b.dataset.k,R=rmInfo();
  if(a==='rmf'){rdSet(k,o=>{o.f=o.f===b.dataset.v?undefined:b.dataset.v});return true}
  if(a==='rmday'){day=parse(k);render();return true}
  if(a==='rmwp'){const p=b.dataset.p,n=parseInt(b.dataset.n);rdSet(k,o=>{o.wp={...(o.wp||{})};if(o.wp[p]){delete o.wp[p];o.pg=Math.max(0,(o.pg||0)-n)}else{o.wp[p]=true;o.pg=(o.pg||0)+n}});return true}
  if(a==='rmtf'){rdSet(k,o=>{o.tf=Math.max(0,(o.tf||0)+parseInt(b.dataset.n))});return true}
  if(a==='rmlq'||a==='rmit'||a==='rmsl'||a==='rmsw'||a==='rmqd'||a==='rmtrm'){const f={rmlq:'lq',rmit:'it',rmsl:'sl',rmsw:'sw',rmqd:'qd',rmtrm:'trm'}[a];rdSet(k,o=>{o[f]=!o[f]});if(a==='rmsw'&&rd(k).sw&&rmShw(R).n>=6)setTimeout(()=>toast('كمّلت الست من شوال، تقبّل الله 🎉'),60);return true}
  if(a==='rmqlgo'){const tk=key(new Date());if(k===tk){qlSel='t';day=new Date()}else if(k===key(add(new Date(),-1))){qlSel='y';day=new Date()}else day=parse(k);location.hash='#qiyam';return true}
  if(a==='rmum'){const has=rmDays(R).find(x=>rd(x).um);if(has)rdSet(has,o=>{delete o.um});else rdSet(k,o=>{o.um=true});return true}
  if(a==='rmnight'){rmNightSel=parseInt(b.dataset.v);render();return true}
  if(a==='rmsdgo'){const el=document.querySelector('.rmkhair');if(el)el.scrollIntoView({behavior:'smooth',block:'center'});return true}
  if(a==='rmtest'){const c={...rmCfg()};if(b.dataset.v)c.test=b.dataset.v;else delete c.test;put('rm-cfg',c);rmNightSel=null;day=new Date();navSig=null;if(b.dataset.v&&view!=='ramadan')location.hash='#ramadan';else render();return true}
  if(a==='rmadj'){put('rm-cfg',{...rmCfg(),adj:parseInt(b.dataset.v)});navSig=null;return true}
  if(a==='rmlen'){put('rm-cfg',{...rmCfg(),len:parseInt(b.dataset.v),y:R.y});return true}
  if(a==='rmfitp'){const g=rmG(R);rmGset(R,{fitr:{...(g.fitr||{}),paid:!(g.fitr||{}).paid}});return true}
  if(a==='rmimg'){b.disabled=true;b.textContent='بجهّز الصورة…';rmImage().then(c=>{const name='ramadan-'+(R.test?'test':R.y)+'.png';c.toBlob(async bl=>{const file=new File([bl],name,{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[file]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[file],title:'رمضاني'})}else{const u=URL.createObjectURL(bl),l=document.createElement('a');l.href=u;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}toast('الصورة جاهزة')}catch(_){}
    b.disabled=false;b.textContent='احفظ صورة رمضانك'},'image/png')});return true}
  return false}
function rmSubmit(f,v){const F=f.dataset.f,R=rmInfo();if(!R)return false;
  if(F==='rmgoals'){rmGset(R,{kh:Math.min(5,Math.max(1,parseInt(v.kh)||1)),qlv:Math.min(3,Math.max(1,parseInt(v.qlv)||1)),tft:rmNum(v.tft),sdt:rmNum(v.sdt),hb:(v.hb||'').trim().slice(0,40)});toast('اتحفظت أهدافك، بلّغك الله رمضان');return true}
  if(F==='rmfitr'){const g=rmG(R);rmGset(R,{fitr:{...(g.fitr||{}),n:rmNum(v.n),amt:rmNum(v.amt)}});return true}
  return false}
document.getElementById('main').addEventListener('change',e=>{const t=e.target.closest('[data-rmi]');if(!t)return;const f=t.dataset.rmi,v=Math.min(100000,rmNum(t.value));rdSet(t.dataset.k,o=>{o[f]=v;if(f==='pg')o.wp={}})});
document.getElementById('main').addEventListener('keydown',e=>{const t=e.target.closest('[data-rmi]');if(t&&e.key==='Enter'){e.preventDefault();t.blur()}});

JSRC.rmsawm=RMH.sawm;
