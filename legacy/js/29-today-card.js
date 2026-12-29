/* ---- today card ---- */
function rmToday(k){const R=rmInfo();if(!R)return '';const tk=key(new Date()),isT=k===tk;
  if(R.phase==='pre'){const g=rmG(R),set=g.kh;return `<section class="card rmc" style="grid-column:1/-1"><h2>رمضان جاي <small>${R.test?'وضع تجربة':''}</small></h2><p class="rmbig">فاضل ${rmPl(R.toStart,RW.day)} على رمضان</p><p class="note">${fD(parse(R.start))} إن شاء الله، حسب تقويم أم القرى.</p><a class="btn${set?' ghost':''}" href="#ramadan">${set?'شوف أهدافك لرمضان':'حط أهدافك لرمضان من دلوقتي'}</a></section>`}
  if(R.phase==='post'||(!rmDN(R,k)&&R.phase!=='ram')){const S=rmShw(R),Q=rmQada(R);if(!S.can&&!Q.left)return '';
    return `<section class="card rmc"><h2>بعد رمضان</h2>${S.can?`<p><b>الست من شوال:</b> ${ar(S.n)} من ٦</p>${S.isEid?'<p class="note">النهارده يوم العيد، والصيام فيه حرام. كل سنة وانت طيب!</p>':`<button class="jb qlw ${rd(k).sw?'on':''}" data-a="rmsw" data-k="${k}" aria-pressed="${!!rd(k).sw}">${rd(k).sw?'✓ صايم من الست':'صايم النهارده من الست؟'}</button>`}`:''}${Q.left?`<p style="margin-top:10px"><b>القضاء:</b> فاضل عليك ${rmPl(Q.left,RW.day)}</p>`:''}<a class="btn ghost" href="#ramadan" style="margin-top:10px">التفاصيل</a></section>`}
  const n=rmDN(R,k);if(!n)return '';const night=n+1,odd=night>=21&&night<=R.len&&night%2;
  return `<section class="card rmc" style="grid-column:1/-1"><h2>رمضان كريم <small>يوم ${ar(n)} من ${ar(R.len)}${R.test?' · تجربة':''}</small></h2>
   <div class="rmtop">${isT?rmCDBox():''}${rmFastBox(R,k)}</div>${rmKhBox(R,k)}
   <div class="rmq"><span>تفطير صائم</span><button class="jb jm" data-a="rmtf" data-k="${k}" data-n="-1" aria-label="قلّل" ${(rd(k).tf||0)?'':'disabled'}>−</button><b>${ar(rd(k).tf||0)}</b><button class="jb" data-a="rmtf" data-k="${k}" data-n="1" aria-label="زوّد">+</button></div>
   ${night>=21&&night<=R.len?`<p class="rmten ${odd?'odd':''}">${isT?'الليلة':'ليلة اليوم ده'} ليلة ${ar(night)}${odd?' من الليالي الوترية، تحرّاها':''} · اللهم إنك عفوٌّ تحب العفو فاعفُ عني</p>`:''}
   <a class="btn ghost" href="#ramadan" style="margin-top:10px">كل حاجة في رمضان</a></section>`}
function rmShw(R){const tk=key(new Date()),ds=[];for(let i=1;i<29;i++){const k=key(add(parse(R.eid),i));if(k>tk)break;ds.push(k)}
  return {n:ds.filter(k=>rd(k).sw).length+(rd(tk).sw&&!ds.includes(tk)?1:0),ds,can:R.shw>0,isEid:tk===R.eid}}