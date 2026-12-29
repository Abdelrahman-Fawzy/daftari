/* ---- countdown ---- */
function rmCD(){const now=new Date(),mn=now.getHours()*60+now.getMinutes()+now.getSeconds()/60,t=pTimes(now);let lab,tg,at;
  if(mn<t.f){lab='باقي على الإمساك (أذان الفجر)';tg=t.f;at=fMin(t.f,now)}
  else if(mn<t.m){lab='باقي على الفطار (أذان المغرب)';tg=t.m;at=fMin(t.m,now)}
  else{const tf=pTimes(add(now,1)).f;lab='باقي على آخر السحور (أذان الفجر)';tg=tf+1440;at=fMin(tf,add(now,1))}
  const left=Math.max(0,tg-mn),h=Math.floor(left/60),m=Math.floor(left%60);
  return {lab,at,txt:(h?ar(h)+' س ':'')+ar(m)+' د',iftarNow:mn>=t.m&&mn<t.m+45}}
function rmTick(){const R=rmInfo(),ram=R&&R.phase==='ram'&&secOn('ramadan');document.body.classList.toggle('rmz',!!ram);
  const pill=document.getElementById('rmPill');if(pill){if(ram&&key(day)===key(new Date())){const c=rmCD();pill.hidden=false;pill.innerHTML=`<span>${c.lab.split(' (')[0]}</span><b>${c.txt}</b>`}else{const n=secOn('ramadan')&&!(R&&R.phase==='ram')?rmToGo():0;if(n>0){pill.hidden=false;pill.innerHTML=`<span>فاضل على رمضان</span><b>${rmPl(n,RW.day)}</b>`}else pill.hidden=true}}
  document.querySelectorAll('[data-rmcd]').forEach(el=>{const c=rmCD();el.querySelector('.rmcl').textContent=c.lab;el.querySelector('.rmct').textContent=c.txt;el.querySelector('.rmca').textContent='الساعة '+c.at})}
setInterval(rmTick,20000);