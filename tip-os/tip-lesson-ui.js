(function(){
  const lessons = () => window.TIP_CURRICULUM?.lessons || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const norm = s => String(s || '').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();
  const tokens = s => new Set(norm(s).split(' ').filter(x => x.length > 1));
  const list = xs => (xs || []).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('');
  let returnFocus = null;

  function similarity(a,b){
    const A=tokens(a), B=tokens(b); if(!A.size || !B.size) return 0;
    let hit=0; A.forEach(x=>{ if(B.has(x)) hit++; });
    return hit / Math.max(A.size,B.size);
  }

  function resolve(input){
    if(!input) return null;
    const all=lessons();
    const explicit=String(input.lessonId || '').trim();
    if(explicit){ const exact=all.find(x=>String(x.lessonId)===explicit); if(exact) return exact; }
    const title=input.title || input.name || input.Drill_Name || '';
    const exactTitle=all.find(x=>norm(x.title)===norm(title));
    if(exactTitle) return exactTitle;
    const foundation=input.foundation || input.category || input.Category || input.dimension || '';
    const area=input.skill || input.focusArea || input.Focus_Area || input.area || '';
    let best=null, bestScore=0;
    all.forEach(x=>{
      let score=similarity(title,x.title)*8;
      if(foundation && norm(x.foundation)===norm(foundation)) score+=2;
      score+=similarity(area,`${x.skill||''} ${x.area||''}`)*2;
      score+=similarity(input.description || input.Description || '',`${x.summary||''} ${x.purpose||''}`);
      if(score>bestScore){best=x;bestScore=score;}
    });
    return bestScore >= 3.2 ? best : null;
  }

  function fallbackLesson(input){
    const title=input?.title || input?.name || input?.Drill_Name || 'TIP Lesson';
    const foundation=input?.foundation || input?.category || input?.Category || 'TIP';
    const skill=input?.skill || input?.focusArea || input?.Focus_Area || input?.area || 'Lesson';
    const how=String(input?.howTo || input?.How_To || input?.action || '').split(/\n+|(?=\b\d+\.)/).map(s=>s.replace(/^\s*\d+[.)-]?\s*/, '').trim()).filter(Boolean);
    return {
      lessonId: input?.lessonId || input?.drillId || input?.Drill_ID || '', title, foundation, skill,
      summary: input?.description || input?.Description || `${title} supports focused golf development.`,
      purpose: input?.whyMission || input?.why || input?.description || input?.Description || `Use ${title} as one clear piece of work.`,
      whyItHelps: input?.whyMission || input?.description || input?.Description || 'Focused repetitions make the intended pattern easier to recognize and repeat.',
      whenToUse: [input?.when || 'Use this when TIP places it in your plan or when this part of your game needs focused attention.'],
      equipment: [input?.equipment || input?.Equipment || 'Use the equipment listed in your plan.'],
      location: [input?.location || input?.Indoor_Outdoor || 'Practice'],
      durationMinutes: input?.duration || input?.Duration_Min || '', instructions: how.length ? how : ['Set one clear target.','Complete a small number of deliberate repetitions.','Use the result as feedback rather than adding more swing thoughts.'],
      whatToNotice: [input?.feel || 'Notice strike, start line, balance, rhythm, or the outcome named in the mission.'],
      commonMistakes: [input?.commonMistake || input?.Common_Mistake || 'Adding speed or extra thoughts instead of letting the lesson do the teaching.'],
      successStandard: [input?.successCheck || input?.Success_Check || 'The intended result becomes easier to repeat with one clear cue.'],
      makeItEasier:['Reduce speed, reps, range, or target difficulty.'], makeItHarder:['Add variability or a simple score while preserving the same intention.'],
      safety:['Make sure the practice area is clear and stop if fatigue affects control.'], tipNote:input?.tipNote || input?.TIP_Note || 'Keep the work simple and honest.', relatedLessonIds:[]
    };
  }

  function ensure(){
    let d=document.getElementById('tipLessonDialog');
    if(d) return d;
    d=document.createElement('dialog'); d.id='tipLessonDialog'; d.className='mission-dialog tip-lesson-dialog';
    d.innerHTML='<div id="tipLessonContent"></div><button class="btn secondary tip-lesson-close" type="button" data-tip-lesson-close>Close</button>';
    document.body.appendChild(d);
    d.addEventListener('click',e=>{ if(e.target===d || e.target.closest('[data-tip-lesson-close]')) close(); });
    d.addEventListener('cancel',e=>{e.preventDefault();close();});
    return d;
  }

  function html(x, actions=[]){
    const byId=Object.fromEntries(lessons().map(l=>[String(l.lessonId),l]));
    const related=(x.relatedLessonIds||[]).map(id=>byId[String(id)]).filter(Boolean);
    return `<div class="modal-card lesson-card">
      <div class="label">${esc(x.foundation||'TIP')} • ${esc(x.skill||x.type||'Lesson')}</div>
      <h2>${esc(x.title)}</h2>
      <p class="subtitle lesson-summary">${esc(x.summary||x.purpose||'')}</p>
      <div class="pill-row lesson-pills">${(x.location||[]).length?`<span class="tag">${esc((x.location||[]).join(' / '))}</span>`:''}${x.durationMinutes?`<span class="tag">${esc(x.durationMinutes)} min</span>`:''}${x.evidenceLabel?`<span class="tag">${esc(x.evidenceLabel)}</span>`:''}</div>
      <div class="modal-section"><strong>What it is</strong><p class="subtitle">${esc(x.purpose||x.summary||'')}</p></div>
      <div class="modal-section"><strong>Why it helps</strong><p class="subtitle">${esc(x.whyItHelps||'')}</p></div>
      ${(x.whenToUse||[]).length?`<div class="modal-section"><strong>When to use it</strong><ul class="steps">${list(x.whenToUse)}</ul></div>`:''}
      ${(x.equipment||[]).length?`<div class="modal-section"><strong>What you need</strong><ul class="steps">${list(x.equipment)}</ul></div>`:''}
      <div class="modal-section"><strong>How to do it</strong><ol class="steps">${list(x.instructions)}</ol></div>
      ${(x.whatToNotice||[]).length?`<div class="modal-section"><strong>What to notice</strong><ul class="steps">${list(x.whatToNotice)}</ul></div>`:''}
      ${(x.commonMistakes||[]).length?`<div class="modal-section"><strong>Common mistakes</strong><ul class="steps warning-list">${list(x.commonMistakes)}</ul></div>`:''}
      ${(x.successStandard||[]).length?`<div class="modal-section"><strong>Success looks like</strong><ul class="steps success-list">${list(x.successStandard)}</ul></div>`:''}
      ${(x.makeItEasier||[]).length?`<details class="lesson-more"><summary>Adjust the lesson</summary><div class="lesson-adjust-grid"><div><strong>Make it easier</strong><ul class="steps">${list(x.makeItEasier)}</ul></div><div><strong>Make it harder</strong><ul class="steps">${list(x.makeItHarder)}</ul></div></div></details>`:''}
      ${(x.safety||[]).length?`<div class="modal-section lesson-safety"><strong>Use it safely</strong><ul class="steps">${list(x.safety)}</ul></div>`:''}
      <div class="modal-section caddy-tip"><strong>TIP's note</strong><p class="subtitle">${esc(x.tipNote||'Keep the work simple and use the feedback.')}</p></div>
      ${related.length?`<div class="modal-section"><strong>Related work</strong><div class="related-lessons">${related.map(r=>`<span class="pill">${esc(r.title)}</span>`).join('')}</div></div>`:''}
      ${actions.length?`<div class="locker-detail-actions">${actions.map((a,i)=>`<button class="btn ${a.secondary?'secondary':''}" type="button" data-tip-lesson-action="${i}">${esc(a.label)}</button>`).join('')}</div>`:''}
    </div>`;
  }

  function open(options){
    options=options||{};
    const source=options.lesson || options.mission || options.item || options;
    const lesson=resolve(source) || fallbackLesson(source);
    const d=ensure(), c=d.querySelector('#tipLessonContent');
    returnFocus=document.activeElement;
    c.innerHTML=html(lesson,options.actions||[]);
    c.querySelectorAll('[data-tip-lesson-action]').forEach(btn=>btn.addEventListener('click',()=>{
      const action=(options.actions||[])[Number(btn.dataset.tipLessonAction)];
      if(action?.onClick) action.onClick(lesson,source);
    }));
    if(!d.open) d.showModal();
    requestAnimationFrame(()=>{ d.scrollTop=0; c.scrollTop=0; const card=c.querySelector('.lesson-card'); if(card) card.scrollTop=0; });
    return lesson;
  }

  function close(){
    const d=document.getElementById('tipLessonDialog'); if(d?.open)d.close();
    if(returnFocus?.focus) setTimeout(()=>returnFocus.focus(),0); returnFocus=null;
  }
  window.TIPLessonUI={open,close,resolve,render:html};
})();
