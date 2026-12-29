/* ---------- views ---------- */
function pTodayCard(k){const d=dayDoc(k);return secOn('prayer')?`<section class="card" style="grid-column:1/-1"><h2>الصلاة <small>${ar(P.filter(([p])=>d.p[p]).length)} من ٥${MALE()?` · ${ar(P.filter(([p])=>mosq(d,p)).length)} في المسجد`:''}</small></h2>
   ${pTimesBar(k)}
   <div class="pr">${P.map(([p,n])=>`<div class="pc"><button class="${d.p[p]?'on':''} ${mosq(d,p)?'mq':''}" data-a="p" data-p="${p}" aria-pressed="${!!d.p[p]}"><i></i>${n}<small class="ptm">${fMin(pTimes(day)[p],day)}</small></button>${MALE()?`<button class="mb ${mosq(d,p)?'on':''}" data-a="m" data-p="${p}" aria-pressed="${mosq(d,p)}" aria-label="${n} في المسجد">في المسجد</button>`:''}${pq(d,p,k)}${SN[p].length?SN[p].map(([id,w,r])=>`<button class="sb ${sun(d,id)?'on':''}" data-a="s" data-s="${id}" aria-pressed="${sun(d,id)}" aria-label="سنة ${w} ${n}، ${rk(r)}"><b>${sun(d,id)?'✓':''}</b>${w} ${ar(r)}</button>`).join(''):'<span class="sb0">مفيش راتبة</span>'}</div>`).join('')}</div>
   <div class="rw"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>السنن الرواتب</b><span>${ar(sunR(d))} من ١٢ ركعة</span></div><div class="bar"><span style="width:${pc(sunR(d),12)}%;background:var(--acc)"></span></div></div>
   <div class="rw"><b>النوافل</b><div class="pr nt">${NT().map(([id,n])=>{const st=ntStreak(id);return `<button class="sb ${nt(d,id)?'on':''}" data-a="n" data-n="${esc(id)}" aria-pressed="${nt(d,id)}"><b>${nt(d,id)?'✓':''}</b>${esc(n)}${st?`<small>${ar(st)} يوم ورا بعض</small>`:''}</button>`}).join('')}</div>${nrRow(d,k)}${NT().length?'':'<p class="note">ضيف النوافل اللي بتصليها من تبويب الصلاة.</p>'}</div>
   ${qRow(k)}${exRow(k)}
   <p class="note">دوس على الصلاة لما تصليها${MALE()?'، ولو صليتها في المسجد دوس على «في المسجد»':''}. وتحت كل صلاة سننها الرواتب: علّم اللي صليته منها.</p></section>`:''}
function vToday(){
  if(isNew())return vOnboard();
  const k=key(day),d=dayDoc(k),hs=cfg().habits;
  const tasks=list('t-').filter(t=>t.date===k||(!t.date&&!t.done)).sort((a,b)=>a.done-b.done);
  return `<div class="grid">
  ${secOn('ramadan')&&rmActive()?rmToday(k):''}
  ${wbCard(k)}
  ${pTodayCard(k)}
  ${secOn('prayer')?jmCard(k):''}
  ${secOn('qiyam')?qlCard(k):''}
  ${startCard(k)}
  ${secOn('jannah')?jCard(k):''}
  ${secOn('quran')?qrTodayCard(k):''}
  ${secOn('habits')&&cfg().habits.length?vHabitsToday(k):''}
  ${secOn('tasks')?vTasksToday(k):''}
  ${secOn('goals')&&gWeekN()?vGoalsToday():''}
  ${secOn('money')?vMoneyToday(k):''}
  ${secOn('study')&&!sEmpty(k)?vStudyToday(k):''}
  ${secOn('reading')&&books().length?vReadingToday(k):''}
  ${secOn('weight')&&wSet()?vWeightToday(k):''}
  </div>`;
}
