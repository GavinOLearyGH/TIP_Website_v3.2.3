(() => {
  const ENGINE = window.TIP_ENGINE?.sheets || {};
  const CURRICULUM = window.TIP_CURRICULUM?.lessons || [];
  const lessonById = Object.fromEntries(CURRICULUM.map(x => [String(x.lessonId), x]));
  function curriculumLesson(id){ return lessonById[String(id || '')] || null; }
  function lessonList(items){ return (items || []).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join(''); }
  function lessonCardHTML(lesson, options={}){ return window.TIPLessonUI?.render(lesson, options.actions || []) || ''; }

  const VERSION = 'tip-os-v2.3.5-pwa';
  const KEY = 'tip_genesis_player';
  const ROUND_KEY = 'tip_genesis_rounds';
  const TIPRX_KEY = 'tip_genesis_tiprx';
  const SELECTED_KEY = 'tip_genesis_selected_tiprx';
  const NOTEBOOK_KEY = 'tip_os_notebook';
  const PLAYER_MODEL_KEY = 'tip_os_player_model';
  const NOTEBOOK_SEEN_KEY = 'tip_os_seen_notebook_count';
  const LOCKER_CONTEXT_KEY = 'tip_locker_context';
  const MEMORY_KEY = 'tip_os_living_memory';
  const IDENTITY_KEY = 'tip_os_living_identity';
  const JOURNEY_KEY = 'tip_os_living_journeys';
  const SEASON_KEY = 'tip_os_season_engine';
  const SESSION_KEY = 'tip_os_sessions';
  const PLAN_TIME_KEY = 'tip_os_plan_time';
  const ROUND_DRAFT_KEY = 'tip_os_round_draft';
  const BACKUP_STATUS_KEY = 'tip_os_backup_status';
  const TRANSFER_KEY = 'tip_os_transfer_intentions';
  const XP_LEDGER_KEY = 'tip_os_xp_ledger';
  const DEVELOPMENT_KEY = 'tip_os_player_development';

  const $ = (id) => document.getElementById(id);
  const nowISO = () => new Date().toISOString();
  const today = () => new Date().toLocaleDateString(undefined, { month:'short', day:'numeric', year:'numeric' });
  const clamp = (n,min,max) => Math.max(min, Math.min(max,n));
  const num = (v) => Number.isFinite(+v) ? +v : 0;
  const clean = (s) => String(s ?? '').trim();
  const esc = (s) => clean(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const safeJSON = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
  const saveJSON = (key, val) => localStorage.setItem(key, JSON.stringify(val));
  const selectedPlanMinutes = () => num(localStorage.getItem(PLAN_TIME_KEY)) || 30;
  const transferIntentions = () => safeJSON(TRANSFER_KEY, []);
  const backupStatus = () => safeJSON(BACKUP_STATUS_KEY, { lastBackup:null, lastRestore:null });

  const views = ['home','play','tiprx','history','progress','onboard'];
  const bagOrder = ['Swing','Skill','Stretch','Strength'];
  const bagIcon = { Swing:'🏌️', Skill:'🎯', Stretch:'🧘', Strength:'💪' };
  const bagKey = { Swing:'swing', Skill:'skill', Stretch:'stretch', Strength:'strength' };
  const bagDef = Object.fromEntries((ENGINE.Bag_Categories || []).map(x => [x.Bag_Category, x]));

  const drills = (ENGINE.Drill_Library || []).filter(d => d.Active === 'Y');
  const drillById = Object.fromEntries(drills.map(d => [d.Drill_ID, d]));
  const drillByCategoryId = Object.fromEntries(drills.map(d => [String(d.Category || '') + '|' + String(d.Drill_ID || ''), d]));
  const maps = (ENGINE.Prescription_Map || []).filter(m => m.Active === 'Y').sort((a,b) => num(a.Priority) - num(b.Priority));
  const voices = (ENGINE.Voice_Library || []).filter(v => v.Active === 'Y').sort((a,b) => num(a.Display_Order) - num(b.Display_Order));
  const voiceFragments = (ENGINE.Voice_Fragments || []);
  const goals = (ENGINE.Goals || []);
  const levels = (ENGINE.Player_Levels || []).sort((a,b)=>num(a.Level)-num(b.Level));
  const achievements = (ENGINE.Achievements || []);
  const campaigns = (ENGINE.Campaigns || []);

  const osAttributes = ['Swing','Skill','Body','Mind','Builder','Experience'];
  const osAttrIcon = { Swing:'🏌️', Skill:'🎯', Body:'🧘', Mind:'🧠', Builder:'🛠️', Experience:'⛳' };
  const osAttrNote = {
    Swing:'Contact, strike, tempo, and delivery.',
    Skill:'Scoring, decisions, distance control, and pressure.',
    Body:'Mobility, stability, strength, and recovery.',
    Mind:'Routine, confidence, acceptance, and focus.',
    Builder:'Equipment knowledge, club care, and learning.',
    Experience:'Rounds, practice history, and time in the game.'
  };

  const tagAlias = {
    LOW_GIR_OVERALL:'LOW_GIR', CENTER_GREEN_DISCIPLINE:'LOW_GIR', LOW_GIR_150_199:'LOW_GIR', LOW_GIR_100_149:'LOW_GIR', APPROACH_CONTACT:'LOW_GIR', APPROACH_START_LINE:'LOW_GIR', APPROACH_DISTANCE_CONTROL:'LOW_GIR', APP_SHORT_BIAS:'LOW_GIR', APP_LONG_BIAS:'LOW_GIR', APP_LEFT_BIAS:'LOW_GIR', APP_RIGHT_BIAS:'LOW_GIR',
    DOUBLE_BOGEY_PATTERN:'DOUBLE_PATTERN', PROTECT_THE_CARD:'DOUBLE_PATTERN', BIG_NUMBER_RISK:'DOUBLE_PATTERN', RECOVERY_ERRORS:'DOUBLE_PATTERN',
    LOW_FW_PCT:'LOW_FAIRWAYS', FAIRWAY_FINDER_NEEDED:'LOW_FAIRWAYS', TEE_TWO_WAY_MISS:'LOW_FAIRWAYS', TEE_LEFT_BIAS:'LOW_FAIRWAYS', TEE_RIGHT_BIAS:'LOW_FAIRWAYS',
    LOW_UD_PCT:'LOW_UP_DOWN', LOW_SS_PCT:'LOW_UP_DOWN', NEVER_MISS_GREEN_TWICE:'LOW_UP_DOWN', BUNKER_EXIT:'LOW_UP_DOWN', SHORT_GAME_SAVE:'LOW_UP_DOWN',
    LAG_CONTROL:'THREE_PUTT_ALERT', START_LINE_PUTTING:'THREE_PUTT_ALERT',
    ROUTINE_BREAKDOWN:'MENTAL_DRIFT', PRESSURE_ROUTINE:'MENTAL_DRIFT',
    RESTRICTED_TURN:'STRETCH_LOW', HIP_TIGHTNESS:'STRETCH_LOW', SHOULDER_TIGHTNESS:'STRETCH_LOW', LATE_ROUND_TIGHTNESS:'STRETCH_LOW', POSTURE_LOSS:'STRETCH_LOW',
    LOWER_BODY_STABILITY:'STRENGTH_LOW', CORE_STABILITY_LIMIT:'STRENGTH_LOW', BACK_NINE_FADE:'STRENGTH_LOW', WALKING_FATIGUE:'STRENGTH_LOW', FITNESS_LIMIT:'STRENGTH_LOW', BALANCE_LOSS:'STRENGTH_LOW', EARLY_EXTENSION:'STRENGTH_LOW',
    KEEP_SHARP:'GOOD_ROUND', NO_PENALTY_DAY:'GOOD_ROUND', PRE_ROUND_WARMUP:'GOOD_ROUND'
  };
  function normalizeTag(tag){ return tagAlias[tag] || tag; }
  function expandTags(tags){ return [...new Set((tags || []).flatMap(t => [t, normalizeTag(t)]).filter(Boolean))]; }

  let deferredInstall = null;
  let player = loadPlayer();

  function defaultPlayer(){
    return { setup:false, tipReady:false, name:'', goal:'Break 90', typicalScore:'', xp:0, streak:0, badges:[], memberSince:'', bag:{swing:0, skill:0, stretch:0, strength:0}, version:VERSION };
  }
  function loadPlayer(){
    const old = safeJSON(KEY, null) || safeJSON('tip_player_v22', null) || {};
    const p = { ...defaultPlayer(), ...old };
    p.bag = { ...defaultPlayer().bag, ...(p.bag || {}) };
    if (!Array.isArray(p.badges)) p.badges = [];
    if (!p.memberSince) p.memberSince = new Date().getFullYear().toString();
    return p;
  }
  function savePlayer(){ player.version = VERSION; saveJSON(KEY, player); }
  function migrateToTIPOS20(){
    const flag = 'tip_os_2_0_migrated';
    const already = localStorage.getItem(flag);
    const mem = memory();
    const id = identityState();
    const js = seasonState ? seasonState() : null;
    let changed = false;
    if (player.version !== VERSION) { player.version = VERSION; changed = true; }
    if (mem.version !== 'engine-5.0-final') { mem.version = 'engine-5.0-final'; mem.migratedAt = mem.migratedAt || nowISO(); saveMemory(mem); }
    if (id.version !== 'engine-5.0-final') { id.version = 'engine-5.0-final'; saveIdentityState(id); }
    if (js && js.version !== 'engine-5.0-final') { js.version = 'engine-5.0-final'; saveJourneyState(js); }
    if (!already && player.setup) {
      addNotebook({ type:'TIP OS 2.0 Migration', title:'TIP OS unified your golfer', source:'tip', skipMemory:true, text:'TIP brought your memory, coaching, identities, journeys, notebook, and player file into one golfer model. Nothing was lost. Everything now builds the player.' });
      localStorage.setItem(flag, nowISO());
    }
    if (changed) savePlayer();
  }
  const rounds = () => safeJSON(ROUND_KEY, safeJSON('tip_rounds_v22', []));
  let tiprxCache = null;
  function invalidateTiprxCache(){ tiprxCache = null; }
  function tiprxs(){
    if (tiprxCache) return tiprxCache;
    tiprxCache = safeJSON(TIPRX_KEY, safeJSON('tip_rxs_v22', [])).map(normalizeTiprx);
    return tiprxCache;
  }
  const saveRounds = (v) => saveJSON(ROUND_KEY, v);
  const saveTiprxs = (v) => { saveJSON(TIPRX_KEY, v); invalidateTiprxCache(); };
  const notebook = () => safeJSON(NOTEBOOK_KEY, []);
  const sessions = () => safeJSON(SESSION_KEY, []);
  const saveSessions = (v) => saveJSON(SESSION_KEY, v);
  const saveNotebook = (v) => saveJSON(NOTEBOOK_KEY, v);
  function addNotebook(entry){
    const list = notebook();
    const note = { id:'note-' + Date.now() + '-' + Math.floor(Math.random()*999), date: today(), at: nowISO(), ...entry };
    list.unshift(note);
    saveNotebook(list.slice(0,200));
    if (!entry?.skipMemory) recordNotebookMemory(note);
    updateNavNotification();
  }

  const memoryTopics = {
    teeControl:{ label:'Tee Control', bucket:'Skill', protect:'Ball in play is worth protecting.' },
    approachPlay:{ label:'Approach Play', bucket:'Skill', protect:'Center-green discipline is quietly building.' },
    puttingPace:{ label:'Putting Pace', bucket:'Skill', protect:'Pace control protects the card.' },
    shortGame:{ label:'Short Game', bucket:'Skill', protect:'Saving shots around the green is becoming part of your player.' },
    tempo:{ label:'Tempo', bucket:'Swing', protect:'Smooth tempo keeps the swing playable.' },
    contact:{ label:'Contact', bucket:'Swing', protect:'Center contact travels.' },
    routine:{ label:'Routine', bucket:'Mind', protect:'A repeatable routine keeps the round from drifting.' },
    mobility:{ label:'Mobility', bucket:'Stretch', protect:'Movement gives the swing room to work.' },
    strengthStability:{ label:'Stability', bucket:'Strength', protect:'A stable base keeps the finish strong.' },
    builderKnowledge:{ label:'Builder Knowledge', bucket:'Builder', protect:'Knowing the tools makes the golfer easier to trust.' },
    habitConsistency:{ label:'Habit Consistency', bucket:'Experience', protect:'Consistency beats intensity.' }
  };
  function defaultMemory(){
    return { version:'engine-5.0-final', createdAt:nowISO(), updatedAt:nowISO(), observations:{}, events:[], migratedAt:null };
  }
  function memory(){
    const m = safeJSON(MEMORY_KEY, null) || defaultMemory();
    m.version = m.version || 'engine-5.0-final';
    m.observations = m.observations || {};
    m.events = Array.isArray(m.events) ? m.events : [];
    Object.keys(memoryTopics).forEach(k => {
      if (!m.observations[k]) m.observations[k] = defaultObservation(k);
      else m.observations[k] = { ...defaultObservation(k), ...m.observations[k], history:Array.isArray(m.observations[k].history) ? m.observations[k].history : [] };
    });
    return m;
  }
  function saveMemory(m){ m.updatedAt = nowISO(); saveJSON(MEMORY_KEY, m); }
  function defaultObservation(key){
    const t = memoryTopics[key] || {};
    return { key, label:t.label || key, bucket:t.bucket || 'Experience', state:'Unknown', confidence:0, evidence:0, score:0, positive:0, negative:0, trend:'Unknown', lastObserved:null, history:[] };
  }
  function confidenceBand(c){
    if (c < 20) return 'Unknown';
    if (c < 40) return 'Possible';
    if (c < 60) return 'Emerging';
    if (c < 80) return 'Reliable';
    return 'Established';
  }
  function stateFromObservation(o){
    if ((o.evidence || 0) < 2) return 'Learning';
    const ratio = (o.score || 0) / Math.max(1, o.evidence || 1);
    if (ratio >= .55 && o.confidence >= 75) return 'Established';
    if (ratio >= .35) return 'Reliable';
    if (ratio >= .10) return 'Growing';
    if (ratio > -.10) return 'Developing';
    if (ratio > -.35) return 'Needs Attention';
    return 'Neglected';
  }
  function trendFromHistory(history){
    const h = (history || []).slice(-6);
    if (h.length < 3) return 'Learning';
    const sum = h.reduce((a,e)=>a + (num(e.signal) * (num(e.weight)||1)),0);
    if (sum >= 4) return 'Improving';
    if (sum <= -4) return 'Sliding';
    return 'Stable';
  }
  function updateMemoryEvidence(topic, { signal=1, weight=1, source='tip', note='', ref='', bucket=null }={}){
    if (!memoryTopics[topic]) topic = 'habitConsistency';
    const m = memory();
    const o = { ...defaultObservation(topic), ...(m.observations[topic] || {}) };
    const w = Math.max(1, num(weight) || 1);
    const sig = signal >= 0 ? 1 : -1;
    const protectedRead = sig < 0 && (o.confidence || 0) >= 70 && (o.score || 0) > 4;
    const impact = protectedRead ? Math.max(1, Math.round(w * 0.45)) : w;
    o.evidence = (o.evidence || 0) + w;
    o.score = clamp((o.score || 0) + sig*impact, -100, 100);
    o.positive = (o.positive || 0) + (sig > 0 ? w : 0);
    o.negative = (o.negative || 0) + (sig < 0 ? w : 0);
    if (protectedRead) o.protectedReads = (o.protectedReads || 0) + 1;
    o.bucket = bucket || o.bucket || memoryTopics[topic].bucket;
    o.confidence = Math.round(clamp(8 + (o.evidence * 8) + Math.abs(o.score || 0) * 2, 0, 96));
    o.lastObserved = nowISO();
    o.history = [...(o.history || []), { at:nowISO(), signal:sig, weight:w, source, note:clean(note).slice(0,180), ref }].slice(-24);
    o.trend = trendFromHistory(o.history);
    o.state = stateFromObservation(o);
    m.observations[topic] = o;
    m.events.unshift({ at:nowISO(), topic, label:o.label, signal:sig, weight:w, source, note:clean(note).slice(0,180), ref });
    m.events = m.events.slice(0,300);
    saveMemory(m);
    saveOSModel({ memorySummary: memorySummary() });
    return o;
  }
  function memorySummary(){
    const obs = Object.values(memory().observations || {});
    const known = obs.filter(o => (o.evidence || 0) > 0);
    const strengths = known.filter(o => (o.score || 0) > 0).sort((a,b)=>(b.confidence||0)-(a.confidence||0));
    const needs = known.filter(o => (o.score || 0) < 0).sort((a,b)=>(b.confidence||0)-(a.confidence||0));
    return { known:known.length, totalEvidence:known.reduce((a,o)=>a+(o.evidence||0),0), strongest:strengths[0] || null, need:needs[0] || null, recent:(memory().events||[]).slice(0,5) };
  }
  function memoryConfidenceText(conf){
    const c = num(conf);
    if (c < 20) return "I'm just starting to learn this part of your golf.";
    if (c < 40) return "I'm beginning to think this may matter.";
    if (c < 60) return "I'm noticing this enough to pay attention.";
    if (c < 80) return "I've seen this pattern more than once.";
    return "I've seen this enough times to trust the read.";
  }



  const identityDefs = [
    { id:'tempoKeeper', name:'Tempo Keeper', icon:'⏱️', topic:'tempo', note:'You are learning to swing with rhythm instead of force.', requires:{confidence:45, score:2, evidence:4}, xp:'foundation' },
    { id:'reliableDriver', name:'Reliable Driver', icon:'🚀', topic:'teeControl', note:'The tee ball is becoming a calmer part of your game.', requires:{confidence:55, score:3, evidence:5}, xp:'foundation' },
    { id:'centerGreenThinker', name:'Center-Green Thinker', icon:'🎯', topic:'approachPlay', note:'Your decisions are starting to protect the scorecard.', requires:{confidence:55, score:3, evidence:5}, xp:'foundation' },
    { id:'pacePutter', name:'Pace Putter', icon:'🕳️', topic:'puttingPace', note:'You are building trust in speed control.', requires:{confidence:50, score:2, evidence:4}, xp:'foundation' },
    { id:'recoveryArtist', name:'Recovery Artist', icon:'🛟', topic:'shortGame', note:'Missed greens are becoming less expensive.', requires:{confidence:50, score:2, evidence:4}, xp:'foundation' },
    { id:'quietMind', name:'Quiet Mind', icon:'🧠', topic:'routine', note:'Your routine is becoming part of your game.', requires:{confidence:45, score:2, evidence:4}, xp:'wisdom' },
    { id:'mobilityBuilder', name:'Mobility Builder', icon:'🧘', topic:'mobility', note:'You are giving the swing more room to work.', requires:{confidence:45, score:2, evidence:4}, xp:'habit' },
    { id:'stableBase', name:'Stable Base', icon:'💪', topic:'strengthStability', note:'Your body is becoming a better platform for the swing.', requires:{confidence:45, score:2, evidence:4}, xp:'habit' },
    { id:'bagBuilder', name:'Bag Builder', icon:'🛠️', topic:'builderKnowledge', note:'You are becoming a student of the tools.', requires:{confidence:35, score:1, evidence:3}, xp:'builder' },
    { id:'consistentGolfer', name:'Consistent Golfer', icon:'📅', topic:'habitConsistency', note:'This is no longer a one-off. It is becoming a habit.', requires:{confidence:55, score:3, evidence:6}, xp:'habit' }
  ];
  function defaultIdentity(){ return { version:'engine-5.0-final', unlocked:[], equipped:null, xp:{foundation:0, journey:0, builder:0, habit:0, wisdom:0}, lastEvaluated:null }; }
  function identityState(){
    const st = { ...defaultIdentity(), ...safeJSON(IDENTITY_KEY, {}) };
    st.unlocked = Array.isArray(st.unlocked) ? st.unlocked : [];
    st.xp = { ...defaultIdentity().xp, ...(st.xp || {}) };
    return st;
  }
  function saveIdentityState(st){ st.version='engine-5.0-final'; st.lastEvaluated=nowISO(); saveJSON(IDENTITY_KEY, st); }
  function identityProgress(def){
    const obs = observationForTopic(def.topic);
    const req = def.requires || {};
    const pieces = [
      req.confidence ? clamp((obs.confidence || 0) / req.confidence, 0, 1) : 1,
      req.score ? clamp(Math.max(0, obs.score || 0) / req.score, 0, 1) : 1,
      req.evidence ? clamp((obs.evidence || 0) / req.evidence, 0, 1) : 1
    ];
    return Math.round((pieces.reduce((a,b)=>a+b,0) / pieces.length) * 100);
  }
  function computeIdentities(){
    const st = identityState();
    const rows = identityDefs.map(def => {
      const obs = observationForTopic(def.topic);
      const progress = identityProgress(def);
      const earned = st.unlocked.includes(def.id) || progress >= 100;
      const state = earned ? 'Earned' : progress >= 70 ? 'Emerging' : progress >= 35 ? 'Building' : 'Dormant';
      return { ...def, obs, progress, earned, state };
    });
    return rows.sort((a,b)=>(b.earned-a.earned) || b.progress-a.progress);
  }
  function identityXPBreakdown(){
    const st = identityState();
    const completed = tiprxs().filter(x => x.status === 'complete');
    const notes = notebook();
    const journeyDone = completed.filter(x => x.source === 'journey').length;
    const builderEvidence = observationForTopic('builderKnowledge').evidence || 0;
    const habitEvidence = observationForTopic('habitConsistency').evidence || 0;
    const wisdomNotes = notes.filter(n => /note|reflection|golfer/i.test(`${n.type||''} ${n.source||''}`)).length;
    const foundation = ['swing','skill','stretch','strength'].reduce((a,k)=>a+(player.bag?.[k]||0),0);
    return {
      foundation,
      journey: journeyDone * 120,
      builder: Math.round(builderEvidence * 35),
      habit: Math.round(habitEvidence * 30 + completed.length * 15),
      wisdom: Math.round(wisdomNotes * 40 + notes.length * 8),
      stored: st.xp || {}
    };
  }
  function livingTitle(){
    const xp = identityXPBreakdown();
    const earned = computeIdentities().filter(x=>x.earned).length;
    const total = xp.foundation + xp.journey + xp.builder + xp.habit + xp.wisdom;
    const balance = Math.min(xp.foundation, xp.habit + xp.wisdom, Math.max(1, xp.journey + 80));
    if (earned >= 7 && total >= 2600 && balance >= 350) return 'Irish Par';
    if (earned >= 6 && total >= 2000) return 'Player';
    if (earned >= 4 && total >= 1400) return 'Craftsman';
    if (earned >= 2 && total >= 750) return 'Journeyman';
    if (total >= 300) return 'Apprentice';
    return 'Student';
  }
  function evaluateLivingPlayer(reason='evaluation'){
    const st = identityState();
    const before = new Set(st.unlocked || []);
    const rows = computeIdentities();
    const newly = [];
    rows.forEach(r => {
      if (r.progress >= 100 && !before.has(r.id)) {
        st.unlocked.push(r.id);
        newly.push(r);
      }
    });
    st.equipped = st.equipped || st.unlocked[0] || null;
    st.xp = { ...st.xp, ...identityXPBreakdown() };
    saveIdentityState(st);
    newly.forEach(r => addNotebook({ type:'Identity Earned', title:r.name, source:'identity', text:`You've earned ${r.name}. ${r.note} This came from repeated work across your plans, sessions, rounds, and reflections.` }));
    if (newly.length) toast(`Identity earned: ${newly[0].name}`);
    return { state:st, rows:newly.length ? computeIdentities() : rows, newly };
  }
  function currentIdentity(){
    const rows = computeIdentities();
    return rows.find(r=>r.earned) || rows[0] || null;
  }
  function identityCardHtml(){
    const evald = evaluateLivingPlayer('render');
    const rows = evald.rows;
    const primary = currentIdentity();
    const emerging = rows.filter(r=>!r.earned).slice(0,3);
    return `<h2 class="title small-title">${esc(livingTitle())}${primary ? ` • ${esc(primary.name)}` : ''}</h2><p class="subtitle">Your rounds, plans, and reflections are shaping the golfer you are becoming.</p>
      <details class="inline-depth"><summary>Titles &amp; Identities</summary>
        <div class="label">Identities</div><div class="identity-grid">${rows.slice(0,8).map(r => `<div class="identity-tile ${r.earned ? 'earned' : 'locked'}"><span>${r.earned ? r.icon : '○'}</span><strong>${esc(r.name)}</strong><small>${r.earned ? 'Earned' : `${r.state} • ${r.progress}%`}</small><div class="mini-meter"><b style="width:${clamp(r.progress,4,100)}%"></b></div></div>`).join('')}</div>
        ${emerging.length ? `<p class="subtitle" style="margin-top:12px">TIP thinks you're close to earning: ${emerging.map(r=>esc(r.name)).join(' • ')}</p>` : ''}
      </details>`;
  }

  function topicForTrigger(trigger='', tags=[]){
    const text = `${trigger} ${(tags||[]).join(' ')}`.toUpperCase();
    if (/PENALTY|TEE|FW|FAIRWAY|DRIVER|BIG_NUMBER/.test(text)) return 'teeControl';
    if (/GIR|APP|GREEN|IRON|SCORING|CENTER/.test(text)) return 'approachPlay';
    if (/PUTT|THREE|LAG|START_LINE/.test(text)) return 'puttingPace';
    if (/UD|CHIP|PITCH|BUNKER|SS|SHORT_GAME|GREEN_TWICE/.test(text)) return 'shortGame';
    if (/TEMPO|SPEED|OVER/.test(text)) return 'tempo';
    if (/CONTACT|STRIKE|FAT|THIN|TOE|HEEL/.test(text)) return 'contact';
    if (/MENTAL|ROUTINE|PRESSURE|FOCUS|COMMIT/.test(text)) return 'routine';
    if (/STRETCH|TURN|HIP|SHOULDER|TIGHT|MOBILITY|POSTURE/.test(text)) return 'mobility';
    if (/STRENGTH|STABILITY|BALANCE|FATIGUE|FITNESS|CORE|LOWER/.test(text)) return 'strengthStability';
    if (/BUILDER|CLUB|BAG|EQUIPMENT|LOFT|LIE|GRIP|SHAFT/.test(text)) return 'builderKnowledge';
    return 'habitConsistency';
  }
  function observationForTopic(topic){ return memory().observations?.[topic] || defaultObservation(topic); }
  function coachCertaintyPhrase(obs){
    const c = num(obs?.confidence);
    if (c < 20) return 'I do not know this part of your golf yet.';
    if (c < 40) return 'This is an early read, not a final verdict.';
    if (c < 60) return 'I am starting to see this clearly.';
    if (c < 80) return 'I have seen this enough to coach it.';
    return 'I trust this read now.';
  }
  function coachProtectionLine(topic){
    const m = memory();
    const obs = Object.values(m.observations || {}).filter(o => (o.evidence || 0) > 0 && (o.score || 0) > 0)
      .sort((a,b)=>(b.confidence||0)-(a.confidence||0));
    const best = obs[0];
    if (!best) return 'We are not rebuilding everything. One clear lesson is enough.';
    const protect = (memoryTopics[best.key] || {}).protect || `${best.label} is worth protecting.`;
    return `${protect} I would leave ${best.label.toLowerCase()} alone unless the pattern repeats.`;
  }
  function coachPatternLine(obs){
    if (!obs || !(obs.evidence > 0)) return 'This plan gives TIP the first useful evidence.';
    const badRecent = (obs.history || []).slice(-4).filter(h => h.signal < 0).length;
    const goodRecent = (obs.history || []).slice(-4).filter(h => h.signal > 0).length;
    if ((obs.protectedReads || 0) && obs.score > 0) return `One rough signal does not erase what you have built in ${obs.label.toLowerCase()}.`;
    if (badRecent >= 3) return `This is showing up repeatedly now, so it deserves action.`;
    if (goodRecent >= 3) return `${obs.label} has been trending the right way. We should protect it.`;
    if ((obs.confidence || 0) >= 80) return `This is no longer a guess. TIP has enough evidence to trust the read.`;
    return `The read is still forming, so the plan stays simple and specific.`;
  }
  function coachDecision(trigger='', tags=[], opts={}){
    const topic = opts.topic || topicForTrigger(trigger, tags);
    const obs = observationForTopic(topic);
    const need = memorySummary().need;
    const strength = memorySummary().strongest;
    const focusLabel = (memoryTopics[topic] || {}).label || opts.label || tagToTitle(trigger);
    const stance = (obs.score || 0) < 0 && (obs.confidence || 0) >= 55 ? 'act' : ((strength && strength.key === topic && (strength.confidence||0)>=65) ? 'protect' : 'learn');
    const why = stance === 'protect'
      ? `${focusLabel} is working. This plan is designed to maintain it without adding noise.`
      : stance === 'act'
        ? `${focusLabel} has enough evidence behind it now. We can work on it without guessing.`
        : `${focusLabel} is the useful next lesson. TIP will learn from how this goes.`;
    const next = need && need.key !== topic
      ? `The broader player read also has ${need.label.toLowerCase()} on the radar.`
      : `This is the clearest place to spend today's work.`;
    return {
      topic, label:focusLabel, stance,
      confidence:obs.confidence || 0,
      state:obs.state || confidenceBand(obs.confidence || 0),
      why,
      protect:coachProtectionLine(topic),
      pattern:coachPatternLine(obs),
      next,
      certainty:coachCertaintyPhrase(obs),
      prompt:`TIP asks: what changed? Contact, confidence, tempo, body, routine, or nothing yet?`
    };
  }
  function coachWhyHtml(rx){
    const brief = buildPlayerFacingPlanBrief(rx);
    return planBriefHtml(brief);
  }
  function recordRoundMemory(round, tags=[]){
    if (!round) return;
    const ref = round.id || '';
    const over = Number.isFinite(+round.overPar) ? +round.overPar : null;
    if (num(round.penalties) === 0 && round.score) updateMemoryEvidence('teeControl',{signal:1, weight:2, source:'round', ref, note:'Penalty-free round.'});
    if (num(round.penalties) >= 2) updateMemoryEvidence('teeControl',{signal:-1, weight:3, source:'round', ref, note:'Multiple penalties on the card.'});
    else if (num(round.penalties) === 1) updateMemoryEvidence('teeControl',{signal:-1, weight:1, source:'round', ref, note:'One penalty on the card.'});
    if (num(round.gir) >= 9 || (over !== null && over <= 6)) updateMemoryEvidence('approachPlay',{signal:1, weight:2, source:'round', ref, note:'Approach play supported the score.'});
    if (num(round.gir) > 0 && num(round.gir) < 5) updateMemoryEvidence('approachPlay',{signal:-1, weight:2, source:'round', ref, note:'Low GIR created pressure.'});
    if (num(round.threePutts) === 0 && round.score) updateMemoryEvidence('puttingPace',{signal:1, weight:2, source:'round', ref, note:'No three-putts.'});
    if (num(round.threePutts) >= 1 || num(round.putts) >= 36) updateMemoryEvidence('puttingPace',{signal:-1, weight:2, source:'round', ref, note:'Putting pace needs attention.'});
    if (num(round.upDownPct) >= 40) updateMemoryEvidence('shortGame',{signal:1, weight:1, source:'round', ref, note:'Short game saved shots.'});
    if (num(round.upDownPct) > 0 && num(round.upDownPct) < 30) updateMemoryEvidence('shortGame',{signal:-1, weight:1, source:'round', ref, note:'Up-and-down rate created pressure.'});
    if (tags.includes('SPEED_OVER_CONTROL') || /tempo|overswing|tension/i.test(round.note || '')) updateMemoryEvidence('tempo',{signal:-1, weight:2, source:'round', ref, note:'Tempo showed up in the round notes.'});
    if (tags.includes('MENTAL_DRIFT') || tags.includes('ROUTINE_BREAKDOWN') || /mental|routine|focus|angry|commit/i.test(round.note || '')) updateMemoryEvidence('routine',{signal:-1, weight:2, source:'round', ref, note:'Routine or focus showed up in the round.'});
    if (tags.includes('RESTRICTED_TURN') || tags.includes('HIP_TIGHTNESS') || tags.includes('SHOULDER_TIGHTNESS') || tags.includes('LATE_ROUND_TIGHTNESS')) updateMemoryEvidence('mobility',{signal:-1, weight:2, source:'round', ref, note:'Mobility restriction showed up in the round.'});
    if (tags.includes('LOWER_BODY_STABILITY') || tags.includes('CORE_STABILITY_LIMIT') || tags.includes('BACK_NINE_FADE') || tags.includes('BALANCE_LOSS')) updateMemoryEvidence('strengthStability',{signal:-1, weight:2, source:'round', ref, note:'Stability or fatigue showed up in the round.'});
    if (over !== null && over <= 4 && num(round.penalties) === 0) updateMemoryEvidence('habitConsistency',{signal:1, weight:2, source:'round', ref, note:'Strong scoring round with control.'});
  }
  function recordPlanMemory(rx){
    if (!rx || rx._memoryRecorded) return;
    const ref = rx.id || '';
    (rx.items || []).forEach(i => {
      const cat = i.category;
      const topic = cat === 'Swing' ? 'contact' : cat === 'Skill' ? 'approachPlay' : cat === 'Stretch' ? 'mobility' : cat === 'Strength' ? 'strengthStability' : 'habitConsistency';
      updateMemoryEvidence(topic,{signal:1, weight:2, source:'plan', ref, note:`Completed ${cat} mission: ${i.name || 'mission'}.`});
    });
    if (rx.source === 'journey') updateMemoryEvidence('habitConsistency',{signal:1, weight:3, source:'journey', ref, note:`Journey lesson finished: ${rx.label || 'lesson'}.`});
    if (/mind|routine|pressure|mental/i.test(`${rx.label||''} ${rx.note||''} ${rx.trigger||''}`)) updateMemoryEvidence('routine',{signal:1, weight:2, source:'plan', ref, note:'Mind/routine plan completed.'});
    if (/builder|equipment|club|bag/i.test(`${rx.label||''} ${rx.note||''}`)) updateMemoryEvidence('builderKnowledge',{signal:1, weight:2, source:'plan', ref, note:'Builder work completed.'});
    if (rx.reflection) recordReflectionMemory(rx.reflection, 'plan', ref);
    rx._memoryRecorded = true;
  }
  function recordReflectionMemory(text, source='reflection', ref=''){
    const t = clean(text).toLowerCase();
    if (!t) return;
    const positive = /better|good|calm|confident|trusted|smooth|solid|worked|easy|improved|free/i.test(t);
    const signal = positive ? 1 : (/worse|hard|tight|angry|lost|poor|bad|hurt|sore|struggle/i.test(t) ? -1 : 1);
    if (/tempo|rhythm|smooth|overswing/.test(t)) updateMemoryEvidence('tempo',{signal, weight:1, source, ref, note:text});
    if (/contact|strike|center|fat|thin|toe|heel/.test(t)) updateMemoryEvidence('contact',{signal, weight:1, source, ref, note:text});
    if (/putt|pace|lag|three/.test(t)) updateMemoryEvidence('puttingPace',{signal, weight:1, source, ref, note:text});
    if (/chip|pitch|wedge|bunker|short game/.test(t)) updateMemoryEvidence('shortGame',{signal, weight:1, source, ref, note:text});
    if (/routine|mind|focus|commit|pressure|calm|angry|accept|confidence/.test(t)) updateMemoryEvidence('routine',{signal, weight:1, source, ref, note:text});
    if (/stretch|mobility|hip|shoulder|turn|rotation|tight/.test(t)) updateMemoryEvidence('mobility',{signal, weight:1, source, ref, note:text});
    if (/strength|stable|stability|balance|tired|fatigue|core/.test(t)) updateMemoryEvidence('strengthStability',{signal, weight:1, source, ref, note:text});
    if (/club|shaft|lie|loft|grip|wedge matrix|equipment|builder|bag/.test(t)) updateMemoryEvidence('builderKnowledge',{signal, weight:1, source, ref, note:text});
    updateMemoryEvidence('habitConsistency',{signal:1, weight:1, source, ref, note:'Reflection logged.'});
  }
  function recordNotebookMemory(note){
    if (!note || note.source === 'memory') return;
    recordReflectionMemory(`${note.title || ''} ${note.text || ''} ${note.reflection || ''}`, note.type || 'notebook', note.id || '');
  }
  function saveOSModel(extra={}){
    const model = buildOSModel();
    saveJSON(PLAYER_MODEL_KEY, { ...model, ...extra, savedAt: nowISO() });
  }

  function toast(msg){
    const el = $('toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(el._t); el._t = setTimeout(()=>el.classList.remove('show'), 2300);
  }


  function osAttributeScores(){
    const b = player.bag || {};
    const completed = tiprxs().filter(x => x.status === 'complete');
    const rs = rounds();
    const ss = sessions();
    const mem = memory().observations || {};
    const confidence = key => clamp(num(mem[key]?.confidence), 0, 100);
    const noPenalty = rs.filter(r => num(r.penalties) === 0 && r.score).length;
    const noThree = rs.filter(r => num(r.threePutts) === 0 && r.score).length;
    const builderPlans = completed.filter(x => x.focusCategory === 'Builder' || x.source === 'builder').length;
    const builderSessions = ss.filter(x => x.type === 'builder').length;
    const memberYears = Math.max(0, new Date().getFullYear() - num(player.memberSince || new Date().getFullYear()));
    const roundDiscipline = rs.length ? ((noPenalty + noThree) / (rs.length * 2)) * 25 : 0;
    const bodyWork = clamp(((num(b.stretch) + num(b.strength)) / 10000) * 70, 0, 70);
    return {
      Swing: Math.round(clamp((num(b.swing) / 8500) * 80 + Math.max(confidence('tempo'), confidence('contact')) * .20, 0, 100)),
      Skill: Math.round(clamp((num(b.skill) / 8500) * 80 + Math.max(confidence('teeControl'), confidence('approachPlay'), confidence('puttingPace'), confidence('shortGame')) * .20, 0, 100)),
      Body: Math.round(clamp(bodyWork + Math.max(confidence('mobility'), confidence('strengthStability')) * .30, 0, 100)),
      Mind: Math.round(clamp(Math.min(completed.length,20) * 1.25 + Math.min(rs.length,20) * .75 + confidence('routine') * .35 + roundDiscipline, 0, 100)),
      Builder: Math.round(clamp(Math.min(builderSessions,20) * 2 + Math.min(builderPlans,15) * 2 + confidence('builderKnowledge') * .40, 0, 100)),
      Experience: Math.round(clamp(Math.min(rs.length,50) * .70 + Math.min(completed.length,50) * .50 + Math.min(ss.length,100) * .20 + Math.min(memberYears,10) + confidence('habitConsistency') * .10, 0, 100))
    };
  }
  function osRank(score){
    if (score >= 90) return 'Master';
    if (score >= 75) return 'Reliable';
    if (score >= 55) return 'Builder';
    if (score >= 30) return 'Developing';
    return 'Starting';
  }
  const DEVELOPMENT_LEVELS = [
    { level:1, name:'Starting', min:0 },
    { level:2, name:'Developing', min:20 },
    { level:3, name:'Building', min:50 },
    { level:4, name:'Established', min:95 },
    { level:5, name:'Reliable', min:155 },
    { level:6, name:'Strong', min:235 },
    { level:7, name:'Advanced', min:340 },
    { level:8, name:'Accomplished', min:475 },
    { level:9, name:'Expert', min:650 },
    { level:10, name:'Master', min:875 }
  ];
  const DEVELOPMENT_TYPES = ['Learn','Apply','Reflect','Repeat'];
  function eventDay(x){ return clean(x?.createdAt || x?.at || x?.date || '').slice(0,10) || clean(x?.date || ''); }
  function uniqueDays(items){ return new Set((items || []).map(eventDay).filter(Boolean)).size; }
  function developmentLevel(points){
    let row = DEVELOPMENT_LEVELS[0];
    DEVELOPMENT_LEVELS.forEach(x => { if (points >= x.min) row = x; });
    const next = DEVELOPMENT_LEVELS.find(x => x.level === row.level + 1) || null;
    return { ...row, next, left:next ? Math.max(0,next.min-points) : 0, pct:next ? clamp(((points-row.min)/(next.min-row.min))*100,2,100) : 100 };
  }
  function capCount(items, each, cap){ return Math.min((items || []).length * each, cap); }
  function textMatches(x, re){ return re.test(`${x?.title||''} ${x?.type||''} ${x?.focus||''} ${x?.detail||''} ${x?.feeling||''} ${x?.note||''} ${x?.text||''} ${x?.reflection||''}`.toLowerCase()); }
  function playerDevelopment(){
    const plans = tiprxs().filter(x => x.status === 'complete');
    const ss = sessions();
    const rs = rounds();
    const notes = notebook().filter(x => x.source === 'golfer');
    const badges = new Set(player.badges || []);
    const dimensions = {};
    const build = (name, evidence) => {
      const points = Math.max(0, Math.round(Object.values(evidence.points).reduce((a,b)=>a+b,0)));
      const types = DEVELOPMENT_TYPES.filter(t => evidence.types[t]);
      const level = developmentLevel(points);
      dimensions[name] = { name, points, types, level, evidence };
    };
    const bodyPlans = plans.filter(x => ['Body','Stretch','Strength'].includes(x.focusCategory) || textMatches(x,/body|mobility|stretch|strength|stability|recovery/));
    const bodySessions = ss.filter(x => ['strength','mobility'].includes(x.type));
    const bodyNotes = notes.filter(x => textMatches(x,/body|hip|shoulder|turn|mobility|stretch|strength|sore|recovery|balance/));
    build('Body',{ points:{ learn:capCount(bodyPlans,2,24), apply:capCount(bodySessions,2,30), reflect:capCount(bodyNotes,1,12), repeat:Math.min(Math.max(0,uniqueDays([...bodyPlans,...bodySessions])-2)*2,20) }, types:{Learn:bodyPlans.length>0,Apply:bodySessions.length>0,Reflect:bodyNotes.length>0,Repeat:uniqueDays([...bodyPlans,...bodySessions])>=3} });
    const mindPlans = plans.filter(x => x.focusCategory === 'Mind' || textMatches(x,/mind|routine|mental|pressure|confidence|focus|acceptance/));
    const mindSessions = ss.filter(x => x.type === 'mental');
    const mindNotes = notes.filter(x => textMatches(x,/mind|routine|mental|pressure|confidence|focus|calm|reset|breath|accept/));
    const disciplinedRounds = rs.filter(r => (num(r.penalties)===0 || num(r.threePutts)===0) && r.score);
    build('Mind',{ points:{ learn:capCount(mindPlans,3,24), apply:capCount(mindSessions,2,24)+capCount(disciplinedRounds,1,12), reflect:capCount(mindNotes,1,12), repeat:Math.min(Math.max(0,uniqueDays([...mindPlans,...mindSessions,...disciplinedRounds])-2)*2,24), identity:badges.has('Quiet Mind')?4:0 }, types:{Learn:mindPlans.length>0,Apply:(mindSessions.length+disciplinedRounds.length)>0,Reflect:mindNotes.length>0,Repeat:uniqueDays([...mindPlans,...mindSessions,...disciplinedRounds])>=3} });
    const builderPlans = plans.filter(x => x.focusCategory === 'Builder' || x.source === 'builder' || textMatches(x,/builder|equipment|club|shaft|loft|lie|grip|workshop|bag/));
    const builderSessions = ss.filter(x => x.type === 'builder');
    const builderNotes = notes.filter(x => textMatches(x,/builder|equipment|club|shaft|loft|lie|grip|workshop|bag|wedge/));
    const builderBadges = [...badges].filter(x => /bag builder|iron surgeon|wedge wizard|equipment/i.test(x));
    build('Builder',{ points:{ learn:capCount(builderPlans,3,24), apply:capCount(builderSessions,3,30), reflect:capCount(builderNotes,1,12), repeat:Math.min(Math.max(0,uniqueDays([...builderPlans,...builderSessions])-2)*2,20), badges:Math.min(builderBadges.length*3,15) }, types:{Learn:builderPlans.length>0,Apply:builderSessions.length>0,Reflect:builderNotes.length>0,Repeat:uniqueDays([...builderPlans,...builderSessions])>=3} });
    const allActivity=[...plans,...ss,...rs,...notes];
    const memberYears=Math.max(0,new Date().getFullYear()-num(player.memberSince||new Date().getFullYear()));
    build('Experience',{ points:{ rounds:capCount(rs,2,80), sessions:capCount(ss,1,70), plans:capCount(plans,1,60), reflect:capCount(notes,1,25), repeat:Math.min(uniqueDays(allActivity),60), tenure:Math.min(memberYears*5,30) }, types:{Learn:plans.length>0,Apply:(ss.length+rs.length)>0,Reflect:notes.length>0,Repeat:uniqueDays(allActivity)>=5} });
    return dimensions;
  }
  function buildOSModel(){
    const attrs = osAttributeScores();
    const weak = Object.entries(attrs).sort((a,b)=>a[1]-b[1])[0]?.[0] || 'Body';
    const strong = Object.entries(attrs).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'Experience';
    return { version:'tip-os-player-schema-v2.3.5', name:player.name || 'Player', goal:player.goal, attributes:attrs, development:playerDevelopment(), weakestAttribute:weak, strongestAttribute:strong, journey:currentCampaignLite(), rounds:rounds().length, completedPlans:tiprxs().filter(x=>x.status==='complete').length, memory:memorySummary() };
  }
  function currentCampaignLite(){
    try { const c = currentCampaign(); const rec = adaptiveJourneyRecommendation(c); return { name:c.displayName || c.name, lessons:c.rows?.length || 0, activeStage:rec.stage?.Mission_Name || '', reason:rec.reason || '', action:rec.action || 'Continue Journey' }; } catch { return { name:player.goal, lessons:0, activeStage:'' }; }
  }
  function hasTruePlayerData(){
    const rs = rounds();
    const plans = tiprxs();
    const notes = notebook();
    return rs.length > 0 || plans.length > 0 || notes.length > 0 || (player.xp || 0) > 0 || memorySummary().totalEvidence > 0;
  }
  function completedPlanCount(){ return tiprxs().filter(x => x.status === 'complete').length; }
  function brainConfidenceText(){
    const ms = memorySummary();
    if (!hasTruePlayerData() || ms.totalEvidence < 1) return "I'm learning your golf.";
    if (ms.totalEvidence < 6) return "I'm starting to see the first signals.";
    if (ms.totalEvidence < 18) return "I'm starting to see patterns.";
    return "I've seen enough to coach with more confidence.";
  }
  function completionMessage(count){
    if (count <= 1) return "Nice work. Your first plan is complete. We're officially building your golfer now.";
    if (count === 2) return "Two plans finished. Consistency beats intensity.";
    if (count === 3) return "Three plans in. TIP is starting to learn what you actually do, not just what you say you want.";
    if (count === 5) return "Five plans finished. The player is starting to take shape.";
    if (count === 10) return "Ten plans complete. This is no longer a one-off. This is a habit.";
    return "Plan finished. TIP will remember the work.";
  }
  function navPlayerLabel(){
    const name = clean(player.name || '');
    return name ? name.split(/\s+/)[0].slice(0, 9) : 'Golfer';
  }
  function updateNavLabels(activeName){
    const progressBtn = document.querySelector('.bottom-nav button[data-view="progress"] small');
    const golferName = navPlayerLabel();
    if (progressBtn) progressBtn.textContent = golferName;
    const titles = { home:'Home', play:'Session', tiprx:'TIP', history:'Journey', progress:golferName, onboard:'Welcome' };
    const title = $('screenTitle');
    if (title) title.textContent = titles[activeName] || 'Home';
    updateNavNotification();
  }
  function updateNavNotification(){
    const tipBtn = document.querySelector('.bottom-nav button[data-view="tiprx"]');
    if (!tipBtn) return;
    const openPlans = tiprxs().some(x => x.status !== 'complete');
    const seenNotes = num(localStorage.getItem(NOTEBOOK_SEEN_KEY));
    const newNotebook = notebook().length > seenNotes;
    tipBtn.classList.toggle('has-alert', !!(openPlans || newNotebook));
  }
  function memoryLead(){
    const ms = memorySummary();
    const obs = Object.values(memory().observations || {}).filter(o => (o.evidence || 0) > 0);
    const need = ms.need || obs.sort((a,b)=>(b.confidence||0)-(a.confidence||0))[0] || null;
    const strength = ms.strongest || obs.filter(o => (o.score||0) >= 0).sort((a,b)=>(b.confidence||0)-(a.confidence||0))[0] || null;
    return { need, strength, ms };
  }
  function brainHomeNote(){
    if (!hasTruePlayerData()) return "I'm learning your golf. Tell me about a round or ask for a first plan and I'll start building your player.";
    const { need, strength, ms } = memoryLead();
    const journey = currentCampaignLite()?.activeStage ? `Your current journey lesson is ${currentCampaignLite().activeStage}.` : `Your current goal is ${player.goal}.`;
    if (!need && !strength) return `${brainConfidenceText()} ${journey} Give me one more round or completed plan and the read will get sharper.`;
    if (need && need.score < 0) return `${memoryConfidenceText(need.confidence)} ${need.label} is the next opportunity. ${journey} I won't rebuild everything — we'll protect what works and give this one clear lesson.`;
    if (strength) return `${memoryConfidenceText(strength.confidence)} ${strength.label} is becoming a strength. ${journey} I'd protect that and build the next weakest piece patiently.`;
    return `${brainConfidenceText()} ${journey} The player model is starting to fill in.`;
  }
  function brainCards(){
    const { need, strength, ms } = memoryLead();
    const next = need || strength || { label:'First Round', confidence:0, state:'Learning', trend:'Learning' };
    const protect = strength || { label:'Confidence', confidence:0, state:'Learning', trend:'Learning' };
    const journey = currentCampaignLite()?.activeStage || 'the next useful lesson';
    return `<div class="brain-grid">
      <div class="brain-card"><span>TIP noticed...</span><strong>${esc(next.label)} • ${esc(next.state || confidenceBand(next.confidence))}</strong><small>${esc(memoryConfidenceText(next.confidence))}</small></div>
      <div class="brain-card"><span>Let's protect...</span><strong>${esc(protect.label)} working.</strong><small>${esc((memoryTopics[protect.key] || {}).protect || 'Good coaching does not rebuild what is already helping you.')}</small></div>
      <div class="brain-card"><span>Today's best move...</span><strong>${esc(journey)}</strong><small>${ms.totalEvidence || 0} memory signals are shaping TIP's read.</small></div>
    </div>`;
  }
  function osAttributeCards(list=osAttributes){
    const attrs = osAttributeScores();
    return list.map(a => {
      const pct = attrs[a] || 0;
      const action = a === 'Experience' ? 'Open Golf Journal' : a === 'Builder' ? 'Builder Preview' : 'Ask TIP';
      return `<button class="os-attr-card os-attr-action" data-os-attribute="${esc(a)}" aria-label="${esc(action)} for ${esc(a)}"><div class="os-attr-head"><span>${osAttrIcon[a] || ''}</span><strong>${a}</strong><small>${osRank(pct)}</small></div><div class="meter"><span style="width:${pct}%"></span></div><p>${esc(osAttrNote[a] || '')}</p><em>${esc(action)}</em></button>`;
    }).join('');
  }
  function notebookRows(limit=8){
    const rows = notebook().slice(0, limit);
    if (!rows.length) return '<p class="subtitle">TIP has not written in the notebook yet. Add your own note, review a round, or complete a plan to begin the story.</p>';
    return rows.map(n => `<div class="notebook-entry ${n.source === 'golfer' ? 'golfer-note' : ''}"><div><strong>${esc(n.title || 'TIP Note')}</strong><small>${esc(n.date || '')} • ${esc(n.type || 'Note')}</small></div><p>${esc(n.text || '')}</p>${n.reflection ? `<blockquote>${esc(n.reflection)}</blockquote>` : ''}</div>`).join('');
  }
  function notebookComposer(options={}){
    const instanceId = clean(options.instanceId || `note-${Date.now()}-${Math.floor(Math.random()*999)}`);
    const buttonLabel = clean(options.buttonLabel || 'Add Note');
    const compact = !!options.compact;
    return `<div class="notebook-composer ${compact ? 'compact' : ''}" data-note-composer="${esc(instanceId)}"><button class="${compact ? 'story-note-btn' : 'btn secondary'}" type="button" data-note-action="open">${esc(buttonLabel)}</button><div class="golfer-note-form" data-note-form hidden><label class="input"><span>Your note</span><textarea data-note-text placeholder="What did you notice? Swing feel, soreness, confidence, course notes, equipment thoughts..."></textarea></label><div class="note-actions"><button class="btn" type="button" data-note-action="save">Save Note</button><button class="btn secondary" type="button" data-note-action="cancel">Cancel</button></div></div></div>`;
  }
  function saveGolferNote(text, sourceView='golfer'){
    const cleanText = clean(text);
    if (!cleanText) return false;
    addNotebook({ type:'Golfer Note', title:'Personal note', text:cleanText, source:'golfer', sourceView });
    toast('Note added to Golf Journal');
    return true;
  }
  function attachNotebookHandlers(root=document){
    root.querySelectorAll('[data-note-composer]').forEach(composer => {
      if (composer.dataset.bound === 'true') return;
      composer.dataset.bound = 'true';
      const open = composer.querySelector('[data-note-action="open"]');
      const form = composer.querySelector('[data-note-form]');
      const text = composer.querySelector('[data-note-text]');
      const cancel = composer.querySelector('[data-note-action="cancel"]');
      const save = composer.querySelector('[data-note-action="save"]');
      if (open && form) open.onclick = () => { form.hidden = false; open.hidden = true; setTimeout(() => text?.focus(), 50); };
      if (cancel && form && open) cancel.onclick = () => { if (text) text.value = ''; form.hidden = true; open.hidden = false; };
      if (save) save.onclick = () => {
        if (!saveGolferNote(text?.value || '', composer.dataset.noteComposer || 'golfer')) return toast('Write a note first');
        const journeyOpen = $('view-history')?.classList.contains('active');
        if (journeyOpen) renderHistory(); else renderProgress();
        setTimeout(() => {
          const activeView = journeyOpen ? $('view-history') : $('view-progress');
          const newest = activeView?.querySelector('.notebook-section .notebook-entry, .hidden-depth[open] .notebook-entry');
          newest?.scrollIntoView({ behavior:'smooth', block:'center' });
        }, 0);
      };
    });
  }

  function levelForXP(xp){
    let l = 1;
    for (const row of levels) if (xp >= num(row.XP_Min)) l = num(row.Level) || l;
    return l;
  }
  function levelRow(l = levelForXP(player.xp || 0)){ return levels.find(x => num(x.Level) === l) || levels[0] || { Rank_Name:'New Card', XP_Min:0, XP_Max:499 }; }
  function levelPct(){
    const xp = player.xp || 0, l = levelForXP(xp), row = levelRow(l);
    const min = num(row.XP_Min), max = num(row.XP_Max) || min + 500;
    return { level:l, rank:row.Rank_Name || 'New Card', pct:clamp(((xp-min)/(max-min))*100,2,100), left:Math.max(0, max-xp+1), row };
  }
  const FOUNDATION_LEVELS = [0,250,600,1100,1800,2700,3800,5100,6600,8300,10200,12300,14600,17100,19800];
  function foundationProgress(key){
    const xp = Math.max(0, num(player.bag?.[key]));
    let level = 1;
    for (let i=0; i<FOUNDATION_LEVELS.length; i++) if (xp >= FOUNDATION_LEVELS[i]) level = i + 1;
    const min = FOUNDATION_LEVELS[level-1] || 0;
    const max = FOUNDATION_LEVELS[level] || (min + 3000);
    return { xp, level, min, max, pct:clamp(((xp-min)/(max-min))*100, 2, 100), left:Math.max(0,max-xp) };
  }
  function bagLevel(key){ return foundationProgress(key).level; }
  function bagPct(key){ return foundationProgress(key).pct; }
  function weakestBagKey(){
    return Object.keys(player.bag || {}).sort((a,b)=>(player.bag[a]||0)-(player.bag[b]||0))[0] || 'stretch';
  }
  function bagRating(){
    const avg = Object.keys(defaultPlayer().bag).reduce((a,k)=>a+bagLevel(k),0)/4;
    return Math.round(50 + avg*4.5);
  }
  function openTiprxs(plans=null){ return (plans || tiprxs()).filter(x => x.status !== 'complete'); }
  function activeTiprx(plans=null){
    const list = openTiprxs(plans);
    const selected = localStorage.getItem(SELECTED_KEY);
    return list.find(x => x.id === selected) || list[0] || null;
  }
  function selectTiprx(id){ localStorage.setItem(SELECTED_KEY, id); setView('tiprx'); }

  function goalRow(name = player.goal){
    return goals.find(g => ((g.Goal_Name || g.Goal) || g.Goal) === name) || goals.find(g => ((g.Goal_Name || g.Goal) || g.Goal) === 'Break 90') || goals[0] || {};
  }
  function goalTier(){ return goalRow().Tier || 'Developing'; }

  function inferTags(d){
    const tags = new Set();
    const score = num(d.score), par = num(d.par) || 72, overPar = Number.isFinite(+d.overPar) ? +d.overPar : (score && par ? score - par : 0);
    const fw = num(d.fairways), gir = num(d.gir), putts = num(d.putts), pen = num(d.penalties);
    const threes = num(d.threePutts), doubles = num(d.doubles), ud = num(d.upDownPct), ss = num(d.sandSavePct);
    const note = `${(d.hurt||[]).join(' ')} ${d.note||''}`.toLowerCase();

    if (pen >= 2) tags.add('BIG_NUMBER_RISK');
    if (pen >= 1) tags.add('PENALTY_ALERT');
    if (doubles >= 2) tags.add('DOUBLE_BOGEY_PATTERN');
    if (doubles >= 1) tags.add('PROTECT_THE_CARD');
    if (threes >= 1 || putts >= 35 || note.includes('three')) tags.add('THREE_PUTT_ALERT');
    if (putts >= 34 && threes === 0) tags.add('LAG_CONTROL');
    if (fw && fw < 6) tags.add('LOW_FW_PCT');
    if (fw && fw < 8 && pen) tags.add('FAIRWAY_FINDER_NEEDED');
    if (gir < 5) tags.add('LOW_GIR_OVERALL');
    if (gir < 7 && (score >= 80 || overPar >= 8)) tags.add('CENTER_GREEN_DISCIPLINE');
    if (gir < 5 && (score >= 80 || overPar >= 8 || note.includes('150'))) tags.add('LOW_GIR_150_199');
    if (gir < 7 && (note.includes('wedge') || note.includes('100') || note.includes('scoring'))) tags.add('LOW_GIR_100_149');
    if (ud && ud < 40) tags.add('LOW_UD_PCT');
    if (ss && ss < 35) tags.add('LOW_SS_PCT');

    if (note.includes('swing: contact') || note.includes('toe') || note.includes('heel') || note.includes('fat') || note.includes('thin')) tags.add('APPROACH_CONTACT');
    if (note.includes('swing: tempo') || note.includes('overswing')) tags.add('SPEED_OVER_CONTROL');
    if (note.includes('swing: direction') || note.includes('start line')) tags.add('APPROACH_START_LINE');
    if (note.includes('swing: driver') || note.includes('tee shot') || note.includes('driver')) tags.add('LOW_FW_PCT');
    if (note.includes('swing: two-way') || note.includes('two way') || note.includes('both ways')) tags.add('TEE_TWO_WAY_MISS');
    if (note.includes('left') || note.includes('pull') || note.includes('hook')) tags.add(note.includes('tee') || note.includes('driver') ? 'TEE_LEFT_BIAS' : 'APP_LEFT_BIAS');
    if (note.includes('right') || note.includes('block') || note.includes('slice') || note.includes('fade')) tags.add(note.includes('tee') || note.includes('driver') ? 'TEE_RIGHT_BIAS' : 'APP_RIGHT_BIAS');
    if (note.includes('short')) tags.add('APP_SHORT_BIAS');
    if (note.includes('long') || note.includes('over')) tags.add('APP_LONG_BIAS');

    if (note.includes('skill: course') || note.includes('hero') || note.includes('trouble')) tags.add('RECOVERY_ERRORS');
    if (note.includes('skill: distance') || note.includes('distance control')) tags.add('APPROACH_DISTANCE_CONTROL');
    if (note.includes('skill: putting') || note.includes('putt')) tags.add(threes ? 'THREE_PUTT_ALERT' : 'START_LINE_PUTTING');
    if (note.includes('skill: chipping') || note.includes('short game') || note.includes('chip') || note.includes('pitch')) tags.add('NEVER_MISS_GREEN_TWICE');
    if (note.includes('skill: bunkers') || note.includes('bunker') || note.includes('sand')) tags.add('BUNKER_EXIT');
    if (note.includes('mental') || note.includes('focus')) tags.add('MENTAL_DRIFT');
    if (note.includes('routine')) tags.add('ROUTINE_BREAKDOWN');

    if (note.includes('stretch: tight') || note.includes('tight today')) tags.add('LATE_ROUND_TIGHTNESS');
    if (note.includes('limited turn') || note.includes('turn') || note.includes('rotation')) tags.add('RESTRICTED_TURN');
    if (note.includes('shoulder')) tags.add('SHOULDER_TIGHTNESS');
    if (note.includes('hip')) tags.add('HIP_TIGHTNESS');
    if (note.includes('couldn') || note.includes('finish')) tags.add('POSTURE_LOSS');

    if (note.includes('strength: fatigue') || note.includes('tired') || note.includes('back nine')) tags.add('BACK_NINE_FADE');
    if (note.includes('balance')) tags.add('BALANCE_LOSS');
    if (note.includes('lost speed') || note.includes('speed')) tags.add('FITNESS_LIMIT');
    if (note.includes('weak finish')) tags.add('LOWER_BODY_STABILITY');
    if (note.includes('walking fatigue') || note.includes('walk')) tags.add('WALKING_FATIGUE');
    if (note.includes('stability')) tags.add('CORE_STABILITY_LIMIT');
    if (note.includes('early extension')) tags.add('EARLY_EXTENSION');

    if (player.goal === 'Tournament Prep') tags.add('PRE_ROUND_WARMUP');
    if (score && (score <= 76 || overPar <= 4) && tags.size < 2) tags.add('KEEP_SHARP');
    if (pen === 0 && threes === 0 && score && (score <= 82 || overPar <= 10)) tags.add('NO_PENALTY_DAY');
    if (!tags.size) tags.add('LOW_GIR_OVERALL');
    return expandTags([...tags]);
  }

  function triggerScore(map, tags, d){
    const tag = map.Trigger_Tag;
    let score = tags.includes(tag) ? (num(map.Weight_Base) || 40) : 0;
    if (!score) return 0;

    const tier = goalTier();
    const exactGoal = clean(map.Goal || map.Goal_Name || '');
    if (exactGoal && exactGoal === player.goal) score += 30;
    else if (exactGoal && exactGoal !== 'Any' && exactGoal !== player.goal) score -= 4;
    const goalTiers = clean(map.Goal_Tiers || 'Beginner|Developing|Competitive|Performance');
    if (goalTiers.includes(tier)) score += 12;
    else score -= 10;

    const note = `${(d?.hurt||[]).join(' ')} ${d?.note||''}`.toLowerCase();
    const fam = clean(map.Trigger_Family).toLowerCase();
    if (fam && note.includes(fam.split(' ')[0])) score += num(map.Hurt_Boost) || 0;
    if (note.includes('swing') && /tee|approach|wedge|swing|contact|tempo|direction/i.test(tag)) score += 8;
    if (note.includes('skill') && /gir|putt|wedge|course|ud|bunker|recovery|distance/i.test(tag)) score += 8;
    if (note.includes('stretch') && /hip|turn|shoulder|tight|warmup|mobility|posture/i.test(tag)) score += 10;
    if (note.includes('strength') && /fatigue|balance|stability|fitness|body|core|lower/i.test(tag)) score += 10;

    const recent = rounds().slice(0,4);
    const repeats = recent.filter(r => (r.trigger === tag) || (r.hurt||[]).join(' ').toLowerCase().includes(tag.toLowerCase().split('_')[0])).length;
    score += repeats * (num(map.Repeat_Bonus) || 15);

    const weak = weakestBagKey();
    if ((weak === 'stretch' && /hip|turn|shoulder|tight|warmup|posture/i.test(tag)) ||
        (weak === 'strength' && /fatigue|balance|stability|fitness|core|lower/i.test(tag)) ||
        (weak === 'skill' && /gir|putt|wedge|course|ud|bunker|distance/i.test(tag)) ||
        (weak === 'swing' && /tee|approach|contact|tempo|direction/i.test(tag))) {
      score += num(map.Bag_Balance_Boost) || 0;
    }

    if (map.Positive_Filter === 'Y' && tags.length > 3) score -= 35;
    return score;
  }

  function chooseMap(tags, d={}){
    const candidates = maps
      .map(m => ({ map:m, score:triggerScore(m, tags, d) }))
      .filter(x => x.score > 0)
      .sort((a,b) => b.score - a.score || num(a.map.Priority) - num(b.map.Priority));
    return candidates[0]?.map || maps.find(m => m.Trigger_Tag === 'LOW_GIR') || maps.find(m => m.Trigger_Tag === 'LOW_GIR_OVERALL') || maps[0];
  }

  function fallbackDrill(category){
    return drills.find(d => d.Category === category) || drills[0] || {};
  }

  function missionFromDrill(id, category){
    const d = drillByCategoryId[String(category || '') + '|' + String(id || '')] || drillById[id] || fallbackDrill(category);
    const canonicalLesson = window.TIPLessonUI?.resolve({ name:d.Drill_Name, category:category || d.Category, focusArea:d.Focus_Area, description:d.Description });
    return {
      id: `${category}-${Date.now()}-${Math.random().toString(16).slice(2,7)}`,
      lessonId: canonicalLesson?.lessonId || '',
      drillId: d.Drill_ID,
      category: category || d.Category,
      focusArea: d.Focus_Area || '',
      triggerTag: d.Trigger_Tag || '',
      name: d.Drill_Name || 'Training Mission',
      shortLabel: d.Short_Label || '',
      description: d.Description || '',
      howTo: d.How_To || '',
      duration: num(d.Duration_Min) || 8,
      difficulty: num(d.Difficulty) || 1,
      equipment: d.Equipment || 'None',
      location: d.Indoor_Outdoor || 'Either',
      goalTier: d.Goal_Min_Tier || 'Beginner',
      xp: num(d.Bag_XP) || 25,
      source: d.Source || 'The Irish Par',
      commonMistake: d.Common_Mistake || d.Watch_Out_For || '',
      successCheck: d.Success_Check || '',
      whenNot: d.When_Not_To_Use || '',
      whyMission: d.Why_This_Matters || d.Description || '',
      tipNote: d.TIP_Note || '',
      nextChallenge: d.Progression_Next || '',
      prerequisite: d.Prerequisite || '',
      tags: d.Tags || '',
      done:false
    };
  }

  function makeTiprx(d, roundId){
    const tags = inferTags(d);
    const map = chooseMap(tags, d);
    const fit = buildPlanWithinBudget({ requestedMinutes:selectedPlanMinutes(), categories:bagOrder, tags, map });
    return makeTiprxFromMap(map, tags, { roundId, source:'round', requestedMinutes:fit.requestedMinutes, plannedMinutes:fit.plannedMinutes, items:fit.items });
  }

  function makeTiprxFromMap(map, tags, opts={}){
    const items = opts.items || [
      missionFromDrill(map.Swing_Drill_ID, 'Swing'),
      missionFromDrill(map.Skill_Drill_ID, 'Skill'),
      missionFromDrill(map.Stretch_Drill_ID, 'Stretch'),
      missionFromDrill(map.Strength_Drill_ID, 'Strength')
    ];
    const plannedMinutes = num(opts.plannedMinutes) || num(opts.minutes) || sumMissionMinutes(items);
    const requestedMinutes = num(opts.requestedMinutes) || plannedMinutes;
    const trigger = opts.trigger || map.Trigger_Tag || tags[0];
    const caddy = opts.caddy || caddyText(trigger, map, opts);
    const note = opts.note || map.Prescription_Note || 'Build the complete golfer through Swing, Skill, Stretch, and Strength.';
    return {
      id: 'TIP-' + String(Date.now()).slice(-6),
      roundId: opts.roundId || null,
      source: opts.source || 'training',
      mode: opts.mode || 'round',
      createdAt: nowISO(),
      date: today(),
      status:'active',
      trigger,
      tags,
      label: opts.label || map.Prescription_Headline || tagToTitle(trigger),
      note,
      caddy,
      goal: player.goal,
      goalTier: goalTier(),
      requestedMinutes,
      plannedMinutes,
      minutes:plannedMinutes,
      expected: opts.expected || expectedGain(trigger, map),
      coach: opts.coach || coachDecision(trigger, tags, { label:opts.label || map.Prescription_Headline || tagToTitle(trigger), topic:opts.topic }),
      journeyGoal: opts.journeyGoal || null,
      journeyStep: opts.journeyStep || null,
      items
    };
  }

  const buildOutcomes = [
    { label:'Hit More Greens', tag:'LOW_GIR_OVERALL', note:'Build better approach windows and center-green discipline.' },
    { label:'Drive It Better', tag:'FAIRWAY_FINDER_NEEDED', note:'Put more tee shots in play and take one side out.' },
    { label:'Score Inside 100', tag:'LOW_GIR_100_149', note:'Sharpen wedges, landing spots, and scoring-zone control.' },
    { label:'Become a Better Putter', tag:'THREE_PUTT_ALERT', note:'Tighten pace, start line, and short-putt confidence.' },
    { label:'Improve Course Management', tag:'PROTECT_THE_CARD', note:'Protect the card with smarter targets and better misses.' },
    { label:'Improve Tempo', tag:'SPEED_OVER_CONTROL', note:'Build repeatable rhythm before chasing speed.' },
    { label:'Move Better', tag:'RESTRICTED_TURN', note:'Open up rotation and reduce restriction.' },
    { label:'Get Stronger for Golf', tag:'LOWER_BODY_STABILITY', note:'Build stability, balance, and a stronger finish.' },
    { label:'Tournament Preparation', tag:'PRESSURE_ROUTINE', note:'Prepare the routine, decision-making, and pressure response.' },
    { label:'Maintain My Game', tag:'KEEP_SHARP', note:'Keep the complete player sharp across all four foundations.' }
  ];


  function searchToOutcome(term){
    const q = clean(term).toLowerCase();
    if (!q) return null;
    const dictionary = [
      ['rotation turn mobility hip shoulder t spine thoracic', 'RESTRICTED_TURN', 'Open rotation and build a freer turn.'],
      ['putt putting pace lag three putt short putts start line', 'THREE_PUTT_ALERT', 'Tighten pace, start line, and short-putt confidence.'],
      ['wedge wedges 100 inside scoring pitch pitching partial', 'LOW_GIR_100_149', 'Sharpen wedges, landing spots, and scoring-zone control.'],
      ['driver tee fairway slice hook two way miss', 'FAIRWAY_FINDER_NEEDED', 'Put more tee shots in play and take one side out.'],
      ['approach irons green gir center green', 'LOW_GIR_OVERALL', 'Build better approach windows and center-green discipline.'],
      ['tempo rhythm speed smooth angry tension', 'SPEED_OVER_CONTROL', 'Build repeatable rhythm before chasing speed.'],
      ['course management decision smart target card bogey double', 'PROTECT_THE_CARD', 'Protect the card with smarter targets and better misses.'],
      ['strength stability balance fatigue finish power', 'LOWER_BODY_STABILITY', 'Build stability, balance, and a stronger finish.'],
      ['mental routine pressure tournament focus calm', 'PRESSURE_ROUTINE', 'Prepare the routine, decision-making, and pressure response.'],
      ['chip chipping short game bunker sand up down recovery', 'SHORT_GAME_SAVE', 'Clean up the short-game shots that protect the card.']
    ];
    for (const [words, tag, note] of dictionary) {
      if (words.split(/\s+/).some(w => q.includes(w))) return { label:`Build: ${term}`, tag, note };
    }
    const ranked = drills.map(d => {
      const text = `${d.Trigger_Tag||''} ${d.Focus_Area||''} ${d.Drill_Name||''} ${d.Short_Label||''} ${d.Tags||''} ${d.Description||''}`.toLowerCase();
      let score = 0;
      q.split(/\s+/).filter(w => w.length > 2).forEach(w => { if (text.includes(w)) score += 10; });
      return { d, score };
    }).sort((a,b)=>b.score-a.score);
    const tag = ranked[0]?.score > 0 ? ranked[0].d.Trigger_Tag : 'KEEP_SHARP';
    return { label:`Build: ${term}`, tag:tag || 'KEEP_SHARP', note:`Build a four-foundation session around ${term}.` };
  }

  function recentDrillIds(plans=null){
    const source = plans || tiprxs();
    return new Set(source.slice(0,5).flatMap(r => (r.items || []).map(i => i.drillId).filter(Boolean)));
  }
  function tagWords(tags){ return tags.map(t => tagToTitle(t).toLowerCase()).join(' '); }
  function rankTrainingDrills(category, tags, desiredMinutes, context={}){
    const recent = context.recent || recentDrillIds(context.plans);
    const words = context.words || tagWords(tags);
    const tier = context.tier || goalTier();
    return drills.filter(d => d.Category === category).map(d => {
      const text = `${d.Trigger_Tag||''} ${d.Focus_Area||''} ${d.Drill_Name||''} ${d.Short_Label||''} ${d.Tags||''}`.toLowerCase();
      let score = 0;
      if (tags.includes(d.Trigger_Tag)) score += 60;
      words.split(/\s+/).filter(w => w.length > 3).forEach(w => { if (text.includes(w)) score += 4; });
      const dur = num(d.Duration_Min) || 8;
      score -= Math.abs(dur - desiredMinutes) * 1.2;
      if (dur <= desiredMinutes + 3) score += 10;
      if (recent.has(d.Drill_ID)) score -= 18;
      const minTier = clean(d.Goal_Min_Tier || 'Beginner');
      if (!minTier || minTier === tier || minTier === 'Beginner') score += 4;
      return { d, score, duration:dur };
    }).sort((a,b)=>b.score-a.score);
  }
  function chooseTrainingDrillId(category, tags, desiredMinutes, fallbackId, excludeIds=new Set(), context={}){
    const picked = rankTrainingDrills(category, tags, desiredMinutes, context).find(x => !excludeIds.has(x.d.Drill_ID))?.d?.Drill_ID;
    return picked || fallbackId || fallbackDrill(category).Drill_ID;
  }
  function sumMissionMinutes(items){ return (items || []).reduce((total,item)=>total + Math.max(1,num(item?.duration)||8),0); }
  function planBudgetRange(requestedMinutes){
    const m = Math.max(15,num(requestedMinutes)||30);
    if (m <= 15) return { requested:15, min:10, max:17, maxItems:2 };
    if (m <= 30) return { requested:30, min:24, max:33, maxItems:3 };
    if (m <= 45) return { requested:45, min:37, max:48, maxItems:4 };
    return { requested:60, min:50, max:70, maxItems:5 };
  }
  function buildPlanWithinBudget({ requestedMinutes=30, categories=bagOrder, tags=[], map=null, focusCategory=null, requiredMission=null }={}){
    const started = performance.now();
    const budget = planBudgetRange(requestedMinutes);
    const ordered = (categories && categories.length ? categories : bagOrder).filter(Boolean);
    const categoryCycle = focusCategory ? [focusCategory] : ordered;
    const plans = tiprxs();
    const context = { plans, recent:recentDrillIds(plans), words:tagWords(tags), tier:goalTier() };
    const rankedByCategory = {};
    const desiredBase = Math.max(5, Math.round(budget.requested / Math.max(1,budget.maxItems)));
    [...new Set(categoryCycle)].forEach(cat => {
      const ranked = rankTrainingDrills(cat, tags, desiredBase, context);
      const shortest = ranked.slice().sort((a,b)=>a.duration-b.duration).slice(0,2);
      const longest = ranked.slice().sort((a,b)=>b.duration-a.duration).slice(0,2);
      rankedByCategory[cat] = [...new Map([...ranked.slice(0,6),...shortest,...longest].map(x=>[x.d.Drill_ID,x])).values()];
    });
    const selected = requiredMission ? [requiredMission] : [];
    const used = new Set(selected.map(x=>x.drillId).filter(Boolean));
    let total = sumMissionMinutes(selected);
    function candidateValue(candidate, remaining, slotIndex){
      const projected = total + candidate.duration;
      const over = Math.max(0, projected - budget.max);
      const closeness = Math.abs(remaining - candidate.duration);
      const categoryBonus = focusCategory ? 8 : (candidate.d.Category === categoryCycle[slotIndex % categoryCycle.length] ? 5 : 0);
      return candidate.score + categoryBonus - closeness*2.2 - over*120;
    }
    while (selected.length < budget.maxItems && total < budget.min) {
      const remaining = Math.max(1,budget.requested-total);
      const preferred = categoryCycle[selected.length % categoryCycle.length] || categoryCycle[0] || 'Skill';
      let pool = rankedByCategory[preferred] || [];
      if (!focusCategory) pool = categoryCycle.flatMap(cat => rankedByCategory[cat] || []);
      const available = pool.filter(x => !used.has(x.d.Drill_ID) && total + x.duration <= budget.max + 2);
      if (!available.length) break;
      available.sort((a,b)=>candidateValue(b,remaining,selected.length)-candidateValue(a,remaining,selected.length));
      const pick = available[0];
      selected.push(missionFromDrill(pick.d.Drill_ID, pick.d.Category || preferred));
      used.add(pick.d.Drill_ID);
      total = sumMissionMinutes(selected);
    }
    if (selected.length && total > budget.max && (!requiredMission || selected.length > 1)) {
      const replaceIndex = selected.length-1;
      const baseItems = selected.slice(0,replaceIndex);
      const baseTotal = sumMissionMinutes(baseItems);
      const currentDistance = Math.abs(total-budget.requested);
      const cat = selected[replaceIndex].category || categoryCycle[replaceIndex % categoryCycle.length];
      const alternatives = (rankedByCategory[cat] || []).filter(x => !used.has(x.d.Drill_ID) || x.d.Drill_ID === selected[replaceIndex].drillId);
      let best = null;
      alternatives.slice(0,10).forEach(x => {
        const altTotal = baseTotal + x.duration;
        if (altTotal > budget.max+2) return;
        const dist = Math.abs(altTotal-budget.requested);
        if (!best || dist < best.dist) best={x,dist,altTotal};
      });
      if (best && best.dist < currentDistance) {
        selected[replaceIndex] = missionFromDrill(best.x.d.Drill_ID, best.x.d.Category || cat);
        total = sumMissionMinutes(selected);
      }
    }
    if (!selected.length){
      const cat=focusCategory || categoryCycle[0] || 'Skill';
      const id=chooseTrainingDrillId(cat,tags,budget.requested,map?.[cat+'_Drill_ID'],new Set(),context);
      selected.push(missionFromDrill(id,cat));
      total=sumMissionMinutes(selected);
    }
    if (new URLSearchParams(location.search).get('perf') === 'true') {
      console.info(`[TIP Performance] plan ${budget.requested}m built in ${(performance.now()-started).toFixed(1)}ms`, {items:selected.length,total});
    }
    return { items:selected, requestedMinutes:budget.requested, plannedMinutes:total, budget };
  }
  function timeAllocation(minutes){
    if (minutes <= 15) return { Swing:4, Skill:6, Stretch:2, Strength:3 };
    if (minutes <= 30) return { Swing:7, Skill:12, Stretch:5, Strength:6 };
    if (minutes <= 45) return { Swing:10, Skill:20, Stretch:7, Strength:8 };
    return { Swing:14, Skill:28, Stretch:8, Strength:10 };
  }
  function weakestTrainingTag(){
    const key = weakestBagKey();
    return ({ swing:'APPROACH_CONTACT', skill:'CENTER_GREEN_DISCIPLINE', stretch:'RESTRICTED_TURN', strength:'LOWER_BODY_STABILITY' })[key] || 'KEEP_SHARP';
  }
  function foundationTag(category){
    return ({ Swing:'APPROACH_CONTACT', Skill:'CENTER_GREEN_DISCIPLINE', Stretch:'RESTRICTED_TURN', Strength:'LOWER_BODY_STABILITY' })[category] || 'KEEP_SHARP';
  }
  function focusedAllocation(category){
    return ({ Swing:8, Skill:10, Stretch:6, Strength:8 })[category] || 8;
  }
  function makeFocusedTiprx(category, source='foundation', minutes=selectedPlanMinutes()){
    const tag = foundationTag(category);
    const tags = [tag, `${category.toUpperCase()}_FOCUS`, 'TRAINING_SESSION'];
    const map = chooseMap(tags, { note: `${category} focused training`, hurt:[category] });
    const fit = buildPlanWithinBudget({ requestedMinutes:minutes, categories:[category], tags, map, focusCategory:category });
    const label = `${category} Plan`;
    const note = `A focused ${category} session built by TIP from The Irish Par training library.`;
    const caddy = caddyText(tag, map, { source, mode:'focused', focusCategory:category, label, note });
    return makeTiprxFromMap(map, tags, { source, mode:'focused', focusCategory:category, label, note, caddy, requestedMinutes:fit.requestedMinutes, plannedMinutes:fit.plannedMinutes, items:fit.items, expected:`Build ${category}` });
  }

  function makeBodyPlan(source='player-attribute', minutes=selectedPlanMinutes()){
    const tags = ['RESTRICTED_TURN','LOWER_BODY_STABILITY','BODY_FOCUS','TRAINING_SESSION'];
    const map = chooseMap(tags, { note:'Body focused training', hurt:['Body'] });
    const fit = buildPlanWithinBudget({ requestedMinutes:minutes, categories:['Stretch','Strength'], tags, map });
    const label = 'Body Plan';
    const note = 'A focused Body session built by TIP to connect mobility, stability, strength, and recovery.';
    const caddy = caddyText('RESTRICTED_TURN', map, { source, mode:'focused', focusCategory:'Body', label, note });
    return makeTiprxFromMap(map, tags, { source, mode:'focused', focusCategory:'Body', label, note, caddy, requestedMinutes:fit.requestedMinutes, plannedMinutes:fit.plannedMinutes, items:fit.items, expected:'Build Body' });
  }

  function makeMindPlan(source='player-attribute', minutes=selectedPlanMinutes()){
    const tags = ['PRESSURE_ROUTINE','MENTAL_DRIFT','MIND_FOCUS','TRAINING_SESSION'];
    const map = mapForTrigger('PRESSURE_ROUTINE') || chooseMap(tags, { note:'Mind focused training', hurt:['Mind'] });
    const fit = buildPlanWithinBudget({ requestedMinutes:minutes, categories:bagOrder, tags, map });
    const label = 'Mind Plan';
    const note = 'A Mind session built by TIP to sharpen routine, confidence, acceptance, and focus.';
    const caddy = caddyText('PRESSURE_ROUTINE', map, { source, mode:'focused', focusCategory:'Mind', label, note });
    return makeTiprxFromMap(map, tags, { source, mode:'focused', focusCategory:'Mind', label, note, caddy, requestedMinutes:fit.requestedMinutes, plannedMinutes:fit.plannedMinutes, items:fit.items, expected:'Quieter decisions' });
  }

  function makeBuilderPlan(source='player-attribute', minutes=selectedPlanMinutes()){
    const tags = ['KEEP_SHARP','BUILDER_FOCUS','TRAINING_SESSION'];
    const map = mapForTrigger('KEEP_SHARP') || chooseMap(tags, { note:'Builder mission', hurt:['Builder'] });
    const fit = buildPlanWithinBudget({ requestedMinutes:minutes, categories:['Skill'], tags, map, focusCategory:'Skill' });
    fit.items.forEach(m => { m.focusArea = m.focusArea || 'Builder'; });
    const label = 'Builder Plan';
    const note = 'A Builder mission from TIP: learn the game, understand the tools, and make the golfer easier to trust.';
    const caddy = caddyText('KEEP_SHARP', map, { source, mode:'focused', focusCategory:'Builder', label, note });
    return makeTiprxFromMap(map, tags, { source, mode:'focused', focusCategory:'Builder', label, note, caddy, requestedMinutes:fit.requestedMinutes, plannedMinutes:fit.plannedMinutes, items:fit.items, expected:'Build knowledge' });
  }

  function makeOSAttributeTiprx(attribute, source='player-attribute'){
    if (attribute === 'Swing') return makeFocusedTiprx('Swing', source);
    if (attribute === 'Skill') return makeFocusedTiprx('Skill', source);
    if (attribute === 'Body') return makeBodyPlan(source);
    if (attribute === 'Mind') return makeMindPlan(source);
    if (attribute === 'Builder') return makeBuilderPlan(source);
    return null;
  }

  function handleOSAttribute(attribute){
    if (attribute === 'Experience') return scrollToNotebook();
    if (attribute === 'Builder') return showBuilderPreview();
    const rx = makeOSAttributeTiprx(attribute);
    if (rx) return saveTrainingTiprx(rx);
  }

  function showBuilderPreview(){
    const dialog = $('missionDialog');
    const content = $('missionContent');
    if (!dialog || !content) return toast('Builder missions are coming soon.');
    content.innerHTML = `<div class="modal-card"><div class="label">Builder</div><h2>Build the Bag</h2><p class="subtitle">Builder missions are coming soon. This will become your workshop, equipment, and golf knowledge path.</p><div class="modal-section"><strong>TIP says</strong><p>Good golfers learn their tools. Soon, Builder work will help you track club care, equipment checks, and the craft behind your game.</p></div></div>`;
    dialog.showModal();
  }

  function scrollToNotebook(){
    setView('progress');
    requestAnimationFrame(() => {
      const el = document.querySelector('.notebook-section');
      if (el) el.scrollIntoView({ behavior:'smooth', block:'start' });
      else toast('Golf Journal is on your Player screen');
    });
  }

  function mapForTrigger(tag){
    const tags = expandTags([tag]);
    return maps.find(m => tags.includes(m.Trigger_Tag) && (m.Goal === player.goal || m.Goal === 'Any')) ||
      maps.find(m => tags.includes(m.Trigger_Tag) && clean(m.Goal_Tiers || '').includes(goalTier())) ||
      maps.find(m => tags.includes(m.Trigger_Tag)) ||
      chooseMap(tags, { note:'journey', hurt:[] });
  }

  function makeJourneyTiprx(stage, campaignName=null, recommendation=null){
    const trigger = normalizeTag(stage.Trigger_Tag || 'GOOD_ROUND');
    const tags = expandTags([trigger, 'JOURNEY_STAGE', recommendation?.state === 'reinforce' ? 'JOURNEY_REINFORCE' : 'JOURNEY_ADAPTIVE']);
    const map = mapForTrigger(trigger);
    const step = clean(stage.Step_Order || '');
    const stageName = clean(stage.Mission_Name || map.Prescription_Headline || tagToTitle(trigger));
    const label = step ? `Lesson ${step}: ${stageName}` : stageName;
    const baseNote = clean(stage.Description || map.Prescription_Note || `A guided lesson from your ${player.goal} journey.`);
    const reasonCode = recommendation?.reasonCode || (recommendation?.state === 'reinforce' ? 'reinforce_lesson' : 'recommended_lesson');
    const note = baseNote;
    const caddy = caddyText(trigger, map, { source:'journey', mode:'journey', label, note });
    const journeyCategories = bagOrder.filter(cat => map?.[cat+'_Drill_ID']);
    const fit = buildPlanWithinBudget({ requestedMinutes:selectedPlanMinutes(), categories:journeyCategories.length ? journeyCategories : bagOrder, tags, map });
    const rx = makeTiprxFromMap(map, tags, { source:'journey', mode:'journey', label, note, caddy, requestedMinutes:fit.requestedMinutes, plannedMinutes:fit.plannedMinutes, items:fit.items, journeyGoal:campaignName || player.goal, journeyStep:step, expected: recommendation?.state === 'reinforce' ? 'Reinforce journey lesson' : 'Journey progress', coach:{ stance:recommendation?.state === 'reinforce' ? 'act' : 'learn', reasonCode, prompt:'What felt stronger, unchanged, or not ready yet?' } });
    rx.adaptiveReasonCode = reasonCode;
    rx.journeyState = recommendation?.state || 'adaptive';
    return rx;
  }

  function makeTrainingTiprx({ mode='now', minutes=30, outcome=null, foundation=null, conversationPrompt='', conversationSource='' }={}){
    if (foundation) return makeFocusedTiprx(foundation, mode === 'home' ? 'home-foundation' : 'training', minutes);
    const tag = outcome?.tag || weakestTrainingTag();
    const tags = [tag, 'TRAINING_SESSION'];
    const map = chooseMap(tags, { note: `${mode} ${outcome?.label || ''} ${tag}`, hurt:[] });
    const ordered = [...bagOrder].sort((a,b) => (player.bag?.[bagKey[a]]||0) - (player.bag?.[bagKey[b]]||0));
    const fit = buildPlanWithinBudget({ requestedMinutes:minutes, categories:ordered, tags, map });
    const label = mode === 'now' ? `TIP Training` : (outcome?.label || 'Build My Game');
    const note = outcome?.note || `A complete-player session built from your current goal, recent work, and weakest foundation.`;
    const caddy = caddyText(tag, map, { source:'training', mode, label, note, outcome });
    const rx = makeTiprxFromMap(map, tags, { source:'training', mode, label, note, caddy, requestedMinutes:fit.requestedMinutes, plannedMinutes:fit.plannedMinutes, items:fit.items, expected:'Build the complete player' });
    if (conversationPrompt) rx.conversationPrompt = conversationPrompt;
    if (conversationSource) rx.conversationSource = conversationSource;
    return rx;
  }
  function saveTrainingTiprx(rx){
    const list = tiprxs();
    list.unshift(rx);
    updateMemoryEvidence('habitConsistency',{signal:1, weight:1, source:'plan-created', ref:rx.id, note:`TIP built ${rx.label || 'a plan'}.`});
    updateJourneyOnPlanCreated(rx);
    saveTiprxs(list);
    localStorage.setItem(SELECTED_KEY, rx.id);
    toast("TIP built today's plan");
    setView('tiprx');
  }

  function deleteTiprx(id){
    if (!confirm('Remove this TIP Plan? Work already completed will stay with your golfer.')) return;
    const list = tiprxs().filter(x => x.id !== id);
    saveTiprxs(list);
    localStorage.removeItem(SELECTED_KEY);
    toast('TIP Plan removed');
    setView('tiprx');
    render();
  }

  function randomizeTiprx(id){
    const list = tiprxs();
    const rx = list.find(x => x.id === id);
    if (!rx) return;
    if ((rx.items || []).some(i => i.done) && !confirm('TIP will replace the mission list for this plan. Completed mission checks on this plan will be reset. Continue?')) return;
    const tags = (rx.tags && rx.tags.length) ? rx.tags : [rx.trigger || 'KEEP_SHARP'];
    const map = chooseMap(tags, { note: `${rx.label || ''} randomize`, hurt:[] });
    const requested = num(rx.requestedMinutes) || num(rx.minutes) || selectedPlanMinutes();
    const categories = rx.mode === 'focused' && rx.focusCategory && bagOrder.includes(rx.focusCategory)
      ? [rx.focusCategory]
      : [...bagOrder].sort((a,b) => (player.bag?.[bagKey[a]]||0) - (player.bag?.[bagKey[b]]||0));
    const fit = buildPlanWithinBudget({ requestedMinutes:requested, categories, tags, map, focusCategory:categories.length===1?categories[0]:null });
    rx.items = fit.items;
    rx.requestedMinutes = fit.requestedMinutes;
    rx.plannedMinutes = fit.plannedMinutes;
    rx.minutes = fit.plannedMinutes;
    rx.status = 'active';
    rx.updatedAt = nowISO();
    saveTiprxs(list);
    toast('TIP built another option');
    renderTiprx();
  }

  function normalizeTiprx(rx){
    if (!rx) return rx;
    if (!Array.isArray(rx.items) || rx.items.length === 0) {
      const map = maps.find(m => m.Trigger_Tag === (rx.trigger || rx.focus)) || maps[0];
      rx.items = [
        missionFromDrill(map.Swing_Drill_ID, 'Swing'),
        missionFromDrill(map.Skill_Drill_ID, 'Skill'),
        missionFromDrill(map.Stretch_Drill_ID, 'Stretch'),
        missionFromDrill(map.Strength_Drill_ID, 'Strength')
      ];
    }
    rx.items = rx.items.filter(Boolean).map(item => ({ ...item, duration:Math.max(1,num(item.duration)||8) }));
    rx.status = rx.status || 'active';
    rx.id = String(rx.id || ('TIP-' + Date.now())).replace(/^RX-/,'TIP-');
    rx.label = rx.label || rx.focus || 'TIP Plan';
    rx.requestedMinutes = num(rx.requestedMinutes) || num(rx.minutes) || sumMissionMinutes(rx.items);
    rx.plannedMinutes = sumMissionMinutes(rx.items);
    rx.minutes = rx.plannedMinutes;
    const mapForRx = maps.find(m => m.Trigger_Tag === (rx.trigger || rx.focus)) || maps[0];
    if (!rx.expected || /^-\d/.test(String(rx.expected)) || String(rx.expected).toLowerCase().includes('big number')) {
      rx.expected = expectedGain(rx.trigger || rx.focus || '', mapForRx);
    }
    return rx;
  }

  function tagToTitle(tag){ return clean(tag).toLowerCase().replace(/_/g,' ').replace(/\b\w/g, c => c.toUpperCase()); }
  function expectedGain(tag, map){
    const label = clean(map?.Prescription_Headline || '');
    if (/PENALTY/.test(tag)) return 'Protect scorecard';
    if (/TEE|FW/.test(tag)) return 'More playable tee shots';
    if (/GIR|APP|SCORING/.test(tag)) return 'More green chances';
    if (/PUTT|THREE/.test(tag)) return 'Fewer wasted putts';
    if (/UD|CHIP|PITCH|BUNKER|SS|GREEN_TWICE/.test(tag)) return 'Cleaner saves';
    if (/MENTAL|ROUTINE|PRESSURE/.test(tag)) return 'Quieter decisions';
    if (/FITNESS|HIP|TURN|STRENGTH|TIGHTNESS|BALANCE|FATIGUE/.test(tag)) return 'Stronger finish';
    return label || 'Better scoring pattern';
  }
  function pick(arr, seed){
    if (!arr || !arr.length) return '';
    const n = Math.abs(seed || 0) % arr.length;
    return arr[n];
  }
  function voiceSeed(trigger='', opts={}){
    const base = `${trigger}|${player.goal}|${opts.mode||''}|${opts.focusCategory||''}|${tiprxs().length}|${rounds().length}|${Date.now()}`;
    return [...base].reduce((a,c)=>((a*31)+c.charCodeAt(0))|0, 7);
  }
  function triggerFamily(trigger='', map={}){
    const t = String(trigger || map.Trigger_Tag || '').toUpperCase();
    const fam = String(map.Trigger_Family || '').toLowerCase();
    if (/PENALTY|DOUBLE|CARD|RECOVERY|BIG_NUMBER/.test(t)) return 'damage';
    if (/TEE|FW|FAIRWAY|DRIVER/.test(t)) return 'tee';
    if (/GIR|APP|GREEN|IRON|WINDOW|SCORING/.test(t)) return 'approach';
    if (/WEDGE|100|PITCH|CHIP|UD|BUNKER|SAVE|SS|SHORT_GAME/.test(t)) return 'shortgame';
    if (/PUTT|THREE|LAG|START_LINE/.test(t)) return 'putting';
    if (/MENTAL|ROUTINE|PRESSURE|FOCUS/.test(t)) return 'mental';
    if (/STRETCH|TURN|HIP|SHOULDER|TIGHT|MOBILITY/.test(t) || fam.includes('physical')) return 'mobility';
    if (/STRENGTH|STABILITY|BALANCE|FATIGUE|FITNESS|CORE|LOWER_BODY/.test(t)) return 'strength';
    return 'general';
  }
  function repeatCount(trigger){
    const t = clean(trigger);
    const roundRepeats = rounds().slice(0,5).filter(r => r.trigger === t || (r.hurt||[]).join(' ').toUpperCase().includes(t)).length;
    const planRepeats = tiprxs().slice(0,6).filter(r => r.trigger === t || (r.tags||[]).includes(t)).length;
    return roundRepeats + planRepeats;
  }
  function caddyText(trigger, map={}, opts={}){
    const seed = voiceSeed(trigger, opts);
    const tier = goalTier();
    const family = triggerFamily(trigger, map);
    const repeat = repeatCount(trigger);
    const source = opts.source || 'round';
    const focus = opts.focusCategory || map.Primary_Focus || opts.label || map.Prescription_Headline || tagToTitle(trigger);

    const openings = {
      round: [
        'I’ve looked at the card.',
        'I’ve been through the round.',
        'The card gave us a clear next move.',
        'There’s a useful lesson in that round.',
        'We do not need to fix everything.'
      ],
      training: [
        'Good. We can build without waiting for another round.',
        'This is a training day, so we’ll keep it focused.',
        'We’ll use today to build the player, not chase everything.',
        'No scorecard needed today. Just useful work.',
        'This is exactly where steady progress happens.'
      ],
      focused: [
        `${focus} is the right place to spend time.`,
        `We’ll give ${focus} direct attention today.`,
        `This is a focused ${focus} session.`,
        `The complete player needs ${focus} too.`,
        `Let’s build the ${focus} foundation.`
      ],
      journey: [
        'This is the next lesson on your journey.',
        'Good. Let’s move the journey forward.',
        'This stage is worth our attention today.',
        'TIP has a lesson ready for this stage.',
        'One stage at a time. That is how we build the player.'
      ]
    };
    const observations = {
      damage: [
        'The expensive shots mattered more than the average ones.',
        'The card was asking us to protect the score before chasing something heroic.',
        'A few decisions made the round harder than it needed to be.',
        'This is about removing damage, not adding brilliance.',
        'The quickest savings are in the shots we stop giving away.'
      ],
      tee: [
        'The tee ball does not need to be perfect. It needs to be playable.',
        'More playable tee shots will make the rest of the round calmer.',
        'We are training a fairway-finder mindset here.',
        'If we can take one side out, the card gets easier fast.',
        'Control from the tee is the first domino.'
      ],
      approach: [
        'The approach window is where the next scoring jump lives.',
        'More green chances will change the round faster than chasing perfect swings.',
        'This is about contact, target discipline, and giving the putter better looks.',
        'We need more approaches finishing in playable places.',
        'The card is pointing us toward better iron and target work.'
      ],
      shortgame: [
        'The short game is where rounds get saved.',
        'We are going to make the next shot easier after a missed green.',
        'A cleaner landing spot and a calmer decision will save shots here.',
        'This work keeps bogey from becoming double.',
        'The goal is simple: miss the green, then recover with discipline.'
      ],
      putting: [
        'Putting does not need drama. It needs pace and a trusted start line.',
        'We are cleaning up the strokes that leak away quietly.',
        'Better speed control will take pressure off every green.',
        'This is not about making everything. It is about wasting fewer putts.',
        'The putter needs a simple job and a repeatable routine.'
      ],
      mental: [
        'The routine drifted, and golf gets loud when the routine disappears.',
        'We are quieting the round down to one decision at a time.',
        'This is not a swing rebuild. It is a commitment rebuild.',
        'The next move is a calmer process before the ball is struck.',
        'The score improves when the mind stops negotiating over every shot.'
      ],
      mobility: [
        'Your body needs a little more room to swing freely.',
        'Better movement gives the swing more options.',
        'This is the quiet work that helps the golf work hold up.',
        'We are giving rotation and posture a better chance.',
        'A freer body usually leads to a quieter swing.'
      ],
      strength: [
        'The swing needs a stable base to repeat under fatigue.',
        'Strength here means control, balance, and a stronger finish.',
        'We are building the engine that carries the round.',
        'Better stability makes the golf easier to trust.',
        'This work helps the swing stay with you late in the round.'
      ],
      general: [
        'There is one clear place to spend the work today.',
        'The plan is simple: build the player and keep moving.',
        'We will make the next practice session useful, not complicated.',
        'The best next step is focused work across the foundations.',
        'Small, clear work compounds.'
      ]
    };
    const goalLines = {
      Beginner: [
        'For your goal, simple and repeatable beats technical.',
        'We are looking for fewer big mistakes and more playable golf.',
        'Keep this simple. One mission at a time.'
      ],
      Developing: [
        'This is the kind of work that helps break the next scoring barrier.',
        'A little more structure here can save real shots.',
        'We are building consistency, not chasing perfect.'
      ],
      Competitive: [
        'At this level, the small leaks matter.',
        'This is about turning decent golf into controlled scoring.',
        'Cleaner windows and better discipline are the difference.'
      ],
      Performance: [
        'For this goal, we are sharpening the edge, not just practicing.',
        'Quality matters more than volume here.',
        'This is performance work. Stay precise.'
      ]
    };
    const repeatLines = [
      `This has shown up before, so we are not brushing past it.`,
      `We have seen this pattern more than once. That makes it worth our attention.`,
      `This is becoming a theme, and themes are where improvement lives.`,
      `This one is back on the card. Good — now we know where to work.`,
      `When the same pattern returns, TIP pays attention.`
    ];
    const closers = [
      'One clear session. Then we take it back to the course.',
      'Do the work cleanly. Let the score follow.',
      'Boring golf is beautiful golf.',
      'Build this, then we play again.',
      'Small work, repeated well, becomes a different golfer.',
      'Stay patient. This is how the player gets built.'
    ];
    const sourceKey = source === 'round' ? 'round' : (opts.mode === 'focused' ? 'focused' : (source === 'journey' || opts.mode === 'journey' ? 'journey' : 'training'));
    const parts = [];
    const opener = pick(openings[sourceKey] || openings.round, seed);
    if (repeat > 1) parts.push(pick(repeatLines, seed + repeat));
    const coach = coachDecision(trigger, expandTags([trigger]), { label:focus });
    parts.push(opener);
    parts.push(pick(observations[family] || observations.general, seed + 3));
    if (coach.confidence >= 55) parts.push(`${coach.certainty} ${coach.pattern}`);
    if (coach.protect) parts.push(coach.protect);
    parts.push(pick(goalLines[tier] || goalLines.Developing, seed + 9));
    parts.push(pick(closers, seed + 17));
    return parts.join('\n\n');
  }

  function voiceHtml(text){
    const parts = String(text || '').split(/\n\s*\n/).map(x => clean(x)).filter(Boolean);
    return parts.length ? parts.map(p => `<p>${esc(p)}</p>`).join('') : '<p>TIP has a simple plan for today.</p>';
  }


  // v2.2.6: one player-facing editorial layer for every plan origin.
  // Engine confidence, evidence, pattern and selection states remain internal.
  function planFoundation(rx){
    const explicit = clean(rx.focusCategory || '');
    if (explicit) return explicit;
    const cats = [...new Set((rx.items || []).map(i => clean(i.category)).filter(Boolean))];
    if (cats.length === 1) return cats[0];
    if (/body/i.test(rx.label || '')) return 'Body';
    if (/mind|routine|mental/i.test(`${rx.label||''} ${rx.trigger||''}`)) return 'Mind';
    if (/builder|equipment|club|bag/i.test(`${rx.label||''} ${rx.note||''}`)) return 'Builder';
    return 'Complete Player';
  }
  function firstUsefulItem(rx){
    return (rx.items || []).find(i => !i.done) || (rx.items || [])[0] || null;
  }
  function cleanSuccessText(text=''){
    return clean(text).replace(/^success(?: looks like| check)?\s*[:\-]\s*/i,'').replace(/\s+/g,' ');
  }
  function buildPlayerFacingPlanBrief(rx){
    const family = triggerFamily(rx.trigger, {});
    const foundation = planFoundation(rx);
    const item = firstUsefulItem(rx);
    const source = clean(rx.source || 'training');
    const stance = rx.coach?.stance || 'learn';
    const goal = clean(player.goal || rx.goal || 'play better golf');
    const repeated = rx.journeyState === 'reinforce' || (source === 'journey' && /reinforce/i.test(rx.expected || ''));

    const focusByFamily = {
      damage:'Remove the expensive mistakes that turn manageable holes into big numbers.',
      tee:'Build a tee ball that finishes in play and makes the next shot simpler.',
      approach:'Build more predictable approach shots that finish in playable places.',
      shortgame:'Turn missed greens into calmer recoveries and fewer wasted shots.',
      putting:'Improve pace and start-line control so fewer strokes leak away on the greens.',
      mental:'Build a quieter routine that helps you commit to one shot at a time.',
      mobility:'Create more freedom to rotate, stay in posture, and swing without forcing it.',
      strength:'Build the stability and control that help the swing hold up through the round.',
      general:`Give ${foundation === 'Complete Player' ? 'the complete player' : foundation} focused attention without adding unnecessary change.`
    };
    let focus = focusByFamily[family] || focusByFamily.general;
    if (source === 'journey') {
      const lessonName = clean(rx.label || '').replace(/^Lesson\s*\d+\s*:\s*/i,'');
      focus = repeated
        ? `Make ${lessonName || 'this lesson'} more reliable before moving on.`
        : `Build ${lessonName || 'the next useful skill'} and connect it to better decisions on the course.`;
    } else if (foundation !== 'Complete Player' && source !== 'round') {
      const focused = {
        Swing:'Build a clearer, more repeatable motion around one useful cue.',
        Skill:'Turn your technique into better targets, choices, and scoring outcomes.',
        Stretch:'Create the mobility your swing needs without forcing range of motion.',
        Strength:'Build stable, golf-specific control that holds up under fatigue.',
        Body:'Connect mobility and stability so the swing has room to work.',
        Mind:'Build a calm routine that makes commitment easier under pressure.',
        Builder:'Improve your understanding of the tools so the golfer and the bag work together.'
      };
      focus = focused[foundation] || focus;
    }

    const whyByFamily = {
      damage:'The fastest scoring gains usually come from making bad shots less expensive, not from chasing more brilliance.',
      tee:'A playable tee shot lowers pressure on the approach and keeps more holes available for par.',
      approach:'More predictable contact and smarter targets create more green chances and easier misses.',
      shortgame:'A reliable next shot protects the scorecard when the approach does not finish on the green.',
      putting:'Better pace and a trusted start line reduce three-putts and make every green feel simpler.',
      mental:'A repeatable process keeps one poor shot from becoming a run of poor decisions.',
      mobility:'Better movement gives the swing room to work and reduces the need to manufacture speed or position.',
      strength:'A stable base supports balance, contact, and tempo when the body begins to tire.',
      general:`This is the clearest place to spend today's work in support of your goal to ${goal.toLowerCase()}.`
    };
    let why = whyByFamily[family] || whyByFamily.general;
    if (source === 'journey') {
      why = repeated
        ? 'You have worked on this before. Today is about making it dependable enough to carry back to the course.'
        : `This lesson supports your season direction and gives you one practical way to move toward ${goal.toLowerCase()}.`;
    } else if (source === 'round') {
      why = `${why} Your latest round made this the most useful place to begin.`;
    } else if (stance === 'protect') {
      why = `This part of your game is helping you. Today's plan keeps it sharp without introducing unnecessary change.`;
    } else if (stance === 'act') {
      why = `${why} It has shown up often enough to deserve deliberate attention.`;
    }

    const rememberByFamily = {
      damage:'Choose the shot that keeps the hole alive. Bogey is often a win after trouble.',
      tee:'Playable beats perfect. Take one side out and swing within yourself.',
      approach:'Center green first. One clear target and one committed swing.',
      shortgame:'Pick the landing spot before the club. Make the next putt easier.',
      putting:'Pace first, then line. Commit to the roll you pictured.',
      mental:'Finish the thinking behind the ball. Over the ball, trust and go.',
      mobility:'Move smoothly and stay below the edge of pain. More range is not always better range.',
      strength:'Own the position before adding speed, load, or repetitions.',
      general:'One clear cue is enough. Quality beats quantity.'
    };
    let remember = rememberByFamily[family] || rememberByFamily.general;
    if (foundation === 'Swing') remember = 'One clear swing cue is enough. Do not turn the session into a rebuild.';
    if (foundation === 'Skill') remember = 'Train the decision as seriously as the motion. The target is part of the skill.';
    if (repeated) remember = 'Repetition is not going backward. It is how a useful lesson becomes dependable.';

    const itemSuccess = cleanSuccessText(item?.successCheck || '');
    let success = itemSuccess
      ? `Start by making this true: ${itemSuccess}`
      : 'Complete the work with full attention, then write down the one change you would carry into your next round.';
    if (source === 'journey') success = itemSuccess
      ? `Complete the lesson and use this check: ${itemSuccess}`
      : 'Finish the lesson cleanly and identify the one decision or feel you will take back to the course.';
    if ((rx.items || []).length > 1 && !itemSuccess) success = 'Complete each mission with intent. Leave the session with one cue, one decision, or one feel to test on the course.';

    return { focus, why, remember, success };
  }
  function planBriefHtml(brief){
    const rows = [
      ['Today’s Focus', brief.focus],
      ['Why Today', brief.why],
      ['Remember', brief.remember],
      ['Success Today', brief.success]
    ];
    return `<div class="plan-brief">${rows.map(([label,text]) => `<div class="plan-brief-row"><div class="plan-brief-label">${esc(label)}</div><p>${esc(text)}</p></div>`).join('')}</div>`;
  }


  function saveRoundReview(d){
    const roundId = 'R-' + Date.now();
    const tags = inferTags(d), map = chooseMap(tags, d);
    const round = {
      id:roundId, date:today(), createdAt:nowISO(),
      course:d.course || 'Round', score:num(d.score), par:num(d.par)||72,
      overPar:(Number.isFinite(+d.overPar) ? +d.overPar : (num(d.score) ? num(d.score)-(num(d.par)||72) : null)),
      fairways:num(d.fairways), gir:num(d.gir), putts:num(d.putts), penalties:num(d.penalties), threePutts:num(d.threePutts),
      doubles:num(d.doubles), upDownPct:num(d.upDownPct), sandSavePct:num(d.sandSavePct), hurt:d.hurt || [], note:d.note || '',
      trigger:map.Trigger_Tag, focus:map.Prescription_Headline, inferredTags:tags, prescriptionMapId:map.Map_ID || map.ID || '',
      planOffered:true, planCreated:false, planId:null
    };
    const allRounds=rounds(); allRounds.unshift(round); saveRounds(allRounds);
    recordRoundMemory(round,tags);
    awardXP(50,'Round added',`round:${roundId}`);
    checkRoundAchievements(round);
    player.streak=(player.streak||0)+1; savePlayer();
    addNotebook({type:'Round Review',title:`${round.course} • ${round.score} on par ${round.par}`,text:`TIP added a ${round.overPar>=0?'+':''}${round.overPar} round and updated your golfer. ${round.focus || tagToTitle(round.trigger)} will carry into future coaching.`,source:'review',trigger:round.trigger});
    saveOSModel();
    return round;
  }
  function buildPlanFromRound(roundId){
    const allRounds=rounds(); const round=allRounds.find(r=>r.id===roundId); if(!round) return null;
    if(round.planCreated && round.planId){ const existing=tiprxs().find(x=>x.id===round.planId); if(existing){ localStorage.setItem(SELECTED_KEY,existing.id); return existing; } }
    const d={...round,hurt:round.hurt||[],overPar:round.overPar};
    const rx=makeTiprx(d,round.id); const plans=tiprxs(); plans.unshift(rx); saveTiprxs(plans);
    round.planCreated=true; round.planId=rx.id; round.planCreatedAt=nowISO(); saveRounds(allRounds);
    localStorage.setItem(SELECTED_KEY,rx.id); saveOSModel(); return rx;
  }
  function renderRoundReceipt(round){
    const relative=`${round.overPar>=0?'+':''}${round.overPar}`;
    const pending=transferIntentions().find(x=>!x.checked);
    const transferHtml=pending?`<div class="transfer-check"><div class="label">From Your Last Plan</div><h3>Did you use it?</h3><p>${esc(pending.type)}: ${esc(pending.text)}</p><div class="time-row"><button data-transfer-result="Yes">Yes</button><button data-transfer-result="Sometimes">Sometimes</button><button data-transfer-result="No">No</button></div></div>`:'';
    $('view-play').innerHTML=`<section class="card round-received"><div class="label">Round Received</div><h2 class="title">Your golfer is updated.</h2><p class="subtitle">TIP added ${esc(round.course)} — ${round.score} (${relative}) — to your recent golf, memory, ratings, and future coaching.</p>${transferHtml}<div class="round-received-insight"><span>What carries forward</span><strong>${esc(round.focus || tagToTitle(round.trigger))}</strong><p>This round will influence the next plan you choose, even if you do not build one now.</p></div><div class="round-received-actions"><button class="btn" id="buildRoundPlan">Build a Plan Now</button><button class="btn secondary" id="continueAfterRound">Continue</button></div></section>`;
    document.querySelectorAll('[data-transfer-result]').forEach(b=>b.onclick=()=>{ const rows=transferIntentions(); const row=rows.find(x=>x.id===pending.id); if(row){row.checked=true;row.result=b.dataset.transferResult;row.checkedAt=nowISO();saveJSON(TRANSFER_KEY,rows);addNotebook({type:'Course Transfer',title:'Transfer checked',source:'transfer',text:`${row.type}: ${row.text} — ${row.result}`});b.parentElement.innerHTML=`<strong>Recorded: ${esc(row.result)}</strong>`;} });
    $('buildRoundPlan').onclick=()=>{ const rx=buildPlanFromRound(round.id); if(!rx) return toast('TIP could not build the plan'); toast('Your plan is ready'); setView('tiprx'); };
    $('continueAfterRound').onclick=()=>{ toast('Round saved. TIP will carry it forward.'); setView('home'); };
  }

  function xpLedger(){ return safeJSON(XP_LEDGER_KEY, []); }
  function awardXP(x, why, eventId=''){ const id=eventId||`xp:${Date.now()}:${Math.random()}`; const ledger=xpLedger(); if(ledger.some(e=>e.id===id)) return false; ledger.unshift({id,x:num(x),why,at:nowISO()}); saveJSON(XP_LEDGER_KEY,ledger.slice(0,2000)); player.xp=num(player.xp)+num(x); player.lastXP={x:num(x),why,at:nowISO()}; savePlayer(); return true; }
  function awardBagXP(category,x,eventId=''){ const key=bagKey[category]||String(category).toLowerCase(); const id=eventId||`bag:${key}:${Date.now()}:${Math.random()}`; const ledger=xpLedger(); if(ledger.some(e=>e.id===id)) return false; ledger.unshift({id,x:num(x),why:`${category} XP`,foundation:key,at:nowISO()}); saveJSON(XP_LEDGER_KEY,ledger.slice(0,2000)); player.bag[key]=num(player.bag[key])+num(x); savePlayer(); return true; }
  function addBadge(name, xp=0){
    if (!player.badges.includes(name)) {
      player.badges.push(name);
      if (xp) awardXP(xp, `Badge: ${name}`, `badge:${name}`);
      savePlayer();
      toast(`Badge earned: ${name}`);
    }
  }
  function checkRoundAchievements(r){
    if (r.penalties === 0 && r.score) addBadge('Penalty Free', 150);
    if (r.threePutts === 0 && r.score) addBadge('No Three Putts', 150);
    if (r.doubles === 0 && r.score) addBadge('Boring Golf Wins', 150);
  }
  function checkBagAchievements(){
    const b = player.bag || {};
    if (Object.values(b).every(x => x > 0)) addBadge('Bag Builder', 150);
    const thresholds = [
      ['swing', 100, 'First Strike'], ['swing', 250, 'Center Face'], ['swing', 500, 'Tempo Keeper'], ['swing', 1000, 'Iron Surgeon'],
      ['skill', 100, 'Green Hunter'], ['skill', 250, 'Course Manager'], ['skill', 500, 'Wedge Wizard'], ['skill', 1000, 'Skill Player'],
      ['stretch', 100, 'Mobility Builder'], ['stretch', 250, 'Rotation Restored'], ['stretch', 500, 'Turn Free'], ['stretch', 1000, 'Fluid Finish'],
      ['strength', 100, 'Strength Base'], ['strength', 250, 'Stable Base'], ['strength', 500, 'Ground Force'], ['strength', 1000, 'Power Builder']
    ];
    thresholds.forEach(([key, xp, badge]) => { if ((b[key]||0) >= xp) addBadge(badge, 75); });
  }

  function completeMission(rxId, missionId){
    const list = tiprxs();
    const rx = list.find(x => x.id === rxId); if (!rx) return;
    const item = rx.items.find(i => i.id === missionId); if (!item) return;
    item.done = !item.done;
    if (item.done) {
      const firstAward = !item.xpAwarded;
      if (firstAward) {
        awardXP(item.xp, `${item.category} mission`, `mission-total:${rx.id}:${item.id}`);
        awardBagXP(item.category, item.xp, `mission-foundation:${rx.id}:${item.id}`);
        item.xpAwarded=true; item.xpAwardedAt=nowISO();
        checkBagAchievements();
        toast(`${item.category} complete: +${item.xp} XP`);
      } else toast(`${item.category} mission complete`);
    } else {
      toast(`${item.category} mission reopened`);
    }
    if (rx.items.every(i => i.done) && rx.status !== 'complete-ready') rx.status = 'complete-ready';
    if (!rx.items.every(i => i.done) && rx.status === 'complete-ready') rx.status = 'active';
    saveTiprxs(list);
    renderTiprx();
  }

  function finishTiprx(id){
    const list = tiprxs();
    const rx = list.find(x => x.id === id); if (!rx) return;
    if (!rx.items.every(i => i.done)) return toast('Finish all missions first');
    rx.status = 'complete';
    rx.completedAt = nowISO();
    const reflection = prompt((rx.coach && rx.coach.prompt) || 'What changed? Contact, confidence, tempo, body, routine, or nothing yet?') || '';
    rx.reflection = reflection;
    const transferType = prompt('What will you take onto the course? Enter cue, decision, routine, movement, or leave blank to skip.') || '';
    if (clean(transferType)) {
      const transferText = prompt(`Write the one ${clean(transferType).toLowerCase()} you will carry into your next round.`) || '';
      if (clean(transferText)) {
        rx.transfer = { type:clean(transferType), text:clean(transferText), createdAt:nowISO(), checked:false };
        const transfers=transferIntentions(); transfers.unshift({id:`transfer-${rx.id}`,planId:rx.id,...rx.transfer}); saveJSON(TRANSFER_KEY,transfers.slice(0,100));
        addNotebook({type:'Course Transfer',title:'Take it to the course',source:'transfer',text:`${clean(transferType)}: ${clean(transferText)}`});
      }
    }
    awardXP(100, 'TIP Plan finished', `plan-finish:${rx.id}`);
    addBadge('First TIP Plan', 100);
    const doneCount = list.filter(x => x.status === 'complete').length;
    const msg = completionMessage(doneCount);
    recordPlanMemory(rx);
    updateJourneyOnPlanComplete(rx);
    evaluateLivingPlayer('plan-complete');
    addNotebook({ type: rx.source === 'journey' ? 'Journey Lesson' : 'TIP Plan', title: rx.label || 'TIP Plan finished', text: msg, reflection, source:rx.source || 'plan', trigger:rx.trigger });
    if ([1,2,3,5,10].includes(doneCount)) addNotebook({ type:'Milestone', title:`${doneCount} TIP Plan${doneCount === 1 ? '' : 's'} finished`, text: msg, source:'milestone' });
    saveOSModel();
    saveTiprxs(list);
    const next = list.find(x => x.status !== 'complete');
    next ? localStorage.setItem(SELECTED_KEY, next.id) : localStorage.removeItem(SELECTED_KEY);
    toast(msg);
    renderTiprx();
  }

  function resetScroll(){
    requestAnimationFrame(() => {
      try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } catch { window.scrollTo(0, 0); }
      document.querySelectorAll('.view, .app-main, dialog').forEach(el => { try { el.scrollTop = 0; } catch {} });
    });
  }

  function setView(name){
    if (!player.setup && name !== 'onboard') name = 'onboard';
    views.forEach(v => $('view-' + v)?.classList.toggle('active', v === name));
    document.querySelectorAll('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    if (name === 'progress') localStorage.setItem(NOTEBOOK_SEEN_KEY, String(notebook().length));
    updateNavLabels(name);
    render(name);
    resetScroll();
  }
  function render(name){ ({ home:renderHome, play:renderPlay, tiprx:renderTiprx, history:renderHistory, progress:renderProgress, onboard:renderOnboard })[name]?.(); }

  function renderOnboard(){
    const goalButtons = goals.map(g => `<button class="choice goal-choice" data-goal="${esc((g.Goal_Name || g.Goal))}"><strong>${esc((g.Goal_Name || g.Goal))}</strong><small>${esc(g.Tier || '')}</small></button>`).join('');
    $('view-onboard').innerHTML = `
      <section class="card">
        <div class="row"><img src="./tip-logo.png" class="hero-logo" alt="The Irish Par"><div><div class="label">TIP • Digital Caddy</div><h2 class="title">Build the Player</h2><p class="subtitle">TIP is your Digital Caddy. Create your TIP golfer, then use real-world rounds, training, notes, and journeys to build the golfer into who you want to be.</p></div></div>
      </section>
      <section class="card">
        <label class="input"><span>Your name</span><input id="setupName" placeholder="First name"></label>
        <label class="input" style="margin-top:12px"><span>Typical score</span><input id="setupScore" inputmode="numeric" placeholder="92"></label>
        <div class="label" style="margin-top:14px">Season Goal</div>
        <div class="pill-row">${goalButtons}</div>
        <button class="btn gold" id="finishSetup" style="margin-top:14px">Build My Player</button><button class="btn secondary" id="onboardRestoreGolfer" style="margin-top:10px">Restore My Golfer</button><input id="onboardRestoreFile" type="file" accept=".tipos,application/json" hidden>
      </section>`;
    document.querySelectorAll('[data-goal]').forEach(btn => btn.onclick = () => {
      document.querySelectorAll('[data-goal]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
    ([...document.querySelectorAll('[data-goal]')].find(b => b.dataset.goal === player.goal) || document.querySelector('[data-goal]'))?.classList.add('active');
    const onboardRestore = $('onboardRestoreGolfer');
    const onboardFile = $('onboardRestoreFile');
    if (onboardRestore && onboardFile) onboardRestore.onclick = () => onboardFile.click();
    if (onboardFile) onboardFile.onchange = () => restoreMyGolferFile(onboardFile.files?.[0]);
    $('finishSetup').onclick = () => {
      player.name = clean($('setupName').value) || 'Player';
      player.typicalScore = clean($('setupScore').value);
      player.goal = document.querySelector('[data-goal].active')?.dataset.goal || 'Break 90';
      player.setup = true; player.tipReady = false; savePlayer(); updateNavLabels('home'); setView('home');
    };
  }

  function bagBars(){
    return bagOrder.map(cat => {
      const key = bagKey[cat], def = bagDef[cat] || {}, lv = bagLevel(key);
      return `<div class="bag-card"><div class="bag-head"><div><strong>${bagIcon[cat]} ${cat}</strong><small>${esc(def.Definition || '')}</small></div><div class="bag-lv">Lv ${lv}</div></div><div class="meter"><span style="width:${bagPct(key)}%"></span></div></div>`;
    }).join('');
  }
  function homeTiprxRows(list){
    return list.slice(0,3).map(r => `<button class="rx-row" data-open-rx="${r.id}"><span><strong>${esc(r.label)}</strong><small>${esc(r.date)} • ${completedCount(r)}/${(r.items||[]).length} missions</small></span><span class="status active">open</span></button>`).join('');
  }

  function foundationQuadrants(){
    const items = ['swing','skill','stretch','strength'];
    return `<div class="foundation-grid">${items.map(k => {
      const cat = keyToCat(k);
      const fp = foundationProgress(k), xp=fp.xp, lv=fp.level, pct=fp.pct;
      return `<button class="foundation-card ${k}" data-foundation-now="${cat}" aria-label="Ask TIP for a ${cat} plan">
        <div class="foundation-top"><span>${cat}</span><strong>Lv ${lv}</strong></div>
        <div class="foundation-meter"><i style="height:${pct}%"></i></div>
        <small>${xp} XP</small>
      </button>`;
    }).join('')}</div>`;
  }

  function completePlayerEightCards(){
    const foundation = ['Swing','Skill','Stretch','Strength'].map(cat => {
      const key = bagKey[cat];
      const fp=foundationProgress(key), xp=fp.xp, lv=fp.level, pct=fp.pct;
      return `<button class="complete-player-item" data-foundation-now="${cat}" aria-label="Ask TIP for a ${cat} plan"><span>${bagIcon[cat] || ''}</span><strong>${cat}</strong><small>Foundation XP • Lv ${lv} • ${xp.toLocaleString()} XP</small><div class="mini-meter"><b style="width:${pct}%"></b></div><em>${fp.left.toLocaleString()} XP to next level</em></button>`;
    });
    const development = playerDevelopment();
    const profile = ['Body','Mind','Builder','Experience'].map(name => {
      const d = development[name], lv = d.level;
      const nextLine = lv.next ? `${lv.left.toLocaleString()} points to Level ${lv.next.level}` : 'Master level established';
      return `<button class="complete-player-item development-card" data-progress-info="${name}" aria-label="Explain ${name} progression"><span>${osAttrIcon[name] || ''}</span><strong>${name}</strong><small>Player Development • Lv ${lv.level}</small><div class="development-rank">${esc(lv.name)}</div><div class="mini-meter"><b style="width:${lv.pct}%"></b></div><em>${esc(nextLine)}</em></button>`;
    });
    return `<div class="complete-player-eight">${[...foundation,...profile].join('')}</div>`;
  }

  function foundationHeadline(){
    const weak = keyToCat(weakestBagKey());
    const topic = ({Swing:'tempo',Skill:'approachPlay',Stretch:'mobility',Strength:'strengthStability'})[weak];
    const obs = topic ? observationForTopic(topic) : null;
    if (obs?.trend === 'Improving') return `TIP notices ${weak} beginning to grow.`;
    if ((obs?.confidence || 0) < 35) return `TIP is beginning to notice an opportunity in ${weak}.`;
    return `TIP notices an opportunity in ${weak}.`;
  }
  function foundationSummary(){
    return ['swing','skill','stretch','strength'].map(k => {
      const cat = keyToCat(k);
      const fp=foundationProgress(k), xp=fp.xp, pct=fp.pct;
      return `<div class="foundation-mini"><span>${cat}</span><strong>Lv ${fp.level}</strong><div class="mini-meter"><b style="width:${pct}%"></b></div><small>${xp.toLocaleString()} XP</small></div>`;
    }).join('');
  }
  function foundationCompletion(){
    const vals = ['swing','skill','stretch','strength'].map(k => player.bag?.[k] || 0);
    const avg = vals.reduce((a,b)=>a+b,0) / vals.length;
    return Math.round(clamp(avg, 0, 100));
  }

  function tipPromiseCard(){
    const ms = memorySummary();
    const identity = computeIdentities().find(x => x.earned) || computeIdentities()[0];
    const journey = currentCampaignLite();
    const line = ms.totalEvidence ? `TIP is carrying ${ms.totalEvidence} memory signals across your rounds, plans, notes, identities, and journeys.` : `TIP will remember your golf, even when you don't.`;
    return `<section class="card tip-promise-card"><div class="label">TIP OS 2.0</div><h2 class="title small-title">Build the Player.</h2><p class="subtitle">${esc(line)}</p><div class="brain-grid mini-brain" style="margin-top:12px"><div class="brain-card"><span>Today</span><strong>${esc(brainHomeFocus())}</strong><small>One useful next move.</small></div><div class="brain-card"><span>Identity</span><strong>${esc(identity?.earned ? identity.name : 'Still forming')}</strong><small>${esc(identity?.earned ? 'Earned slowly.' : 'Built through real work.')}</small></div><div class="brain-card"><span>Journey</span><strong>${esc(journey.activeStage || journey.name || player.goal)}</strong><small>Adaptive, repeatable, not inevitable.</small></div></div></section>`;
  }
  function brainHomeFocus(){
    const model = buildOSModel();
    const weak = model.weakestAttribute || 'Body';
    if (!hasTruePlayerData()) return 'Tell TIP about your golf.';
    if (weak === 'Mind') return 'Protect the card.';
    if (weak === 'Body') return 'Give the swing room.';
    if (weak === 'Builder') return 'Trust the tools.';
    return `Build ${weak}.`;
  }
  function homeRecommendation(){
    const draft = safeJSON(ROUND_DRAFT_KEY, null);
    if (draft && Object.values(draft).some(v => clean(v))) return { eyebrow:'Resume', title:'Finish Your Round Review', note:'TIP kept what you entered. Continue when you are ready.', action:'Resume Review', target:'review' };
    if (!player.tipReady) return {
      eyebrow: "Today's TIP",
      title: `Welcome, ${player.name || 'Golfer'}.`,
      note: "Tell TIP about your golf. TIP will remember the rest.",
      action: "I'm Ready to Work with TIP",
      target: 'ready'
    };
    const rx = activeTiprx();
    if (rx) {
      const next = (rx.items || []).find(i => !i.done);
      return {
        eyebrow: "Today's TIP",
        title: next ? next.name : rx.label,
        note: next ? `${rx.label} • ${completedCount(rx)}/${(rx.items||[]).length} missions complete` : 'This plan is ready to finish.',
        action: 'Continue Plan',
        target: 'plan'
      };
    }
    if (hasTruePlayerData()) {
      const campaign = currentCampaign();
      const rec = adaptiveJourneyRecommendation(campaign);
      if (rec?.stage) return {
        eyebrow: "Today's TIP",
        title: rec.stage.Mission_Name || rec.stage.Lesson_Name || campaign.displayName || campaign.name,
        note: rec.reason || 'This is the next useful lesson in your journey.',
        action: 'Start Lesson',
        target: 'journey'
      };
      return { eyebrow:"Today's TIP", title:brainHomeFocus(), note:brainHomeNote(), action:'Start Lesson', target:'tip' };
    }
    return { eyebrow:"Today's TIP", title:'Tell TIP About Your Latest Session', note:'Tell TIP what you did for your golf today. That gives TIP the first real signal to remember.', action:'Add Session', target:'review' };
  }

  function tipMemberCard(compact=false){
    const st = seasonState();
    const identity = computeIdentities().find(x=>x.earned) || computeIdentities()[0];
    return `<section class="hero-card member-card ${compact?'member-card-compact':''}">
      <div class="member-watermark">TIP</div>
      <div class="member-card-top"><div><div class="member-brand">THE IRISH PAR</div><div class="member-type">TIP MEMBER</div></div><img src="./tip-logo.png" alt="TIP" class="member-shield"></div>
      <div class="member-card-main"><h2>${esc(player.name || 'TIP Golfer')}</h2><p>${esc(livingTitle())}${identity?.earned ? ` · ${esc(identity.name)}` : ''}</p></div>
      <div class="member-card-grid"><div><span>Season Goal</span><strong>${esc(st.seasonGoal || player.goal)}</strong></div><div><span>Golf Season</span><strong>${esc(st.seasonPhase || 'In Season')}</strong></div><div><span>Member Since</span><strong>${esc(player.memberSince || new Date().getFullYear())}</strong></div><div><span>Total XP</span><strong>${num(player.xp).toLocaleString()} XP</strong></div></div>
    </section>`;
  }

  function renderHome(){
    const lp = levelPct(), open = openTiprxs(), rx = activeTiprx(), last = rounds()[0];
    const rec = homeRecommendation();
    $('view-home').innerHTML = `
      ${tipMemberCard(true)}
      <section class="card tip-recommendation-compact">
        <div class="label">${esc(rec.eyebrow)}</div>
        <h2 class="title small-title">${esc(rec.title)}</h2>
        <p class="subtitle">${esc(rec.note)}</p>
        <button class="btn" id="continueWithTip" style="margin-top:12px">${esc(rec.action)}</button>
      </section>
      <section class="card">
        <div class="between"><div><div class="label">Open TIP Plans</div><h2 class="title small-title">${open.length || 'No'} Open</h2><p class="subtitle">${rx ? esc(rx.label) + ' • ' + completedCount(rx) + '/4 complete' : 'TIP is ready when you are.'}</p></div><button class="pill" id="goTiprx">${rx?'View':'Ask TIP'}</button></div>
        ${homeTiprxRows(open)}
      </section>
      <section class="card complete-player-card">
        <div class="complete-player-head"><div><div class="label">The Complete Player</div><h2 class="title small-title">${foundationHeadline()}</h2><p class="subtitle">Swing, Skill, Stretch, and Strength.</p></div></div>
        ${foundationQuadrants()}
      </section>
      <section class="mini-grid home-quick-stats three-stats">
        <button class="mini-card" id="roundsBtn"><strong>${rounds().length}</strong><span>Rounds</span></button>
        <button class="mini-card" id="sessionsBtn"><strong>${rounds().length + sessions().length}</strong><span>Sessions</span></button>
        <button class="mini-card" id="progressBtn"><strong>${tiprxs().filter(x=>x.status==='complete').length}</strong><span>Plans Done</span></button>
      </section>
      ${last ? `<section class="card last-round-card"><div><div class="label">Last Round</div><h3>${esc(last.course)}</h3><p class="subtitle">${esc(last.date)} • Par ${num(last.par)||72}${last.overPar !== null && last.overPar !== undefined ? ` • ${last.overPar >= 0 ? '+' : ''}${last.overPar}` : ''}</p></div><div class="last-score">${last.score}</div></section>` : ''}`;
    $('continueWithTip').onclick = () => {
      if (rec.target === 'ready') { player.tipReady = true; savePlayer(); renderHome(); return toast('TIP is ready when you are'); }
      if (rec.target === 'plan') return setView('tiprx');
      if (rec.target === 'journey') return setView('history');
      if (rec.target === 'review') return setView('play');
      setView('tiprx');
    };
    $('goTiprx').onclick = () => setView('tiprx');
    $('roundsBtn').onclick = () => setView('history');
    const sessionsBtn = $('sessionsBtn'); if (sessionsBtn) sessionsBtn.onclick = () => setView('play');
    $('progressBtn').onclick = () => setView('progress');
    document.querySelectorAll('[data-open-rx]').forEach(b => b.onclick = () => selectTiprx(b.dataset.openRx));
    document.querySelectorAll('[data-foundation-now]').forEach(b => b.onclick = () => saveTrainingTiprx(makeTrainingTiprx({ mode:'home', minutes:selectedPlanMinutes(), foundation:b.dataset.foundationNow })));
  }

  function greeting(){ const h = new Date().getHours(); return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'; }
  function keyToCat(key){ return ({swing:'Swing', skill:'Skill', stretch:'Stretch', strength:'Strength'})[key] || 'Stretch'; }
  function input(id,label,ph){ return `<label class="input"><span>${label}</span><input id="${id}" inputmode="numeric" placeholder="${ph}"></label>`; }
  function hurtGroup(title, items){
    return `<div class="hurt-group"><div class="hurt-title">${esc(title)}</div><div class="pill-row">${items.map(x => `<button class="choice" data-choice="${esc(title)}: ${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`;
  }

  function sessionChoiceButtons(id, items){
    return `<div class="pill-row session-choice-row">${items.map(x => `<button type="button" class="choice" data-session-choice="${esc(id)}" data-session-value="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
  }
  function sessionSelect(id,label,items){
    return `<label class="input"><span>${esc(label)}</span><select id="${esc(id)}">${items.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label>`;
  }
  function sessionText(id,label,placeholder){
    return `<label class="input"><span>${esc(label)}</span><textarea id="${esc(id)}" placeholder="${esc(placeholder)}"></textarea></label>`;
  }
  function nonRoundSessionCard(type, icon, heading, description, body){
    return `<details class="card session-card" data-session-type="${esc(type)}"><summary><span class="session-icon">${icon}</span><span><strong>${esc(heading)}</strong><small>${esc(description)}</small></span></summary><div class="session-card-body">${body}</div></details>`;
  }
  function renderPlay(){
    const roundForm = `
      <div class="form-grid">
        ${input('score','Score','88')}${input('par','Course Par','72')}
        ${input('fairways','Fairways','7')}${input('gir','GIR','5')}
        ${input('putts','Putts','34')}${input('penalties','Penalties','1')}
        ${input('threePutts','3-Putts','1')}${input('doubles','Double+','2')}
        ${input('upDownPct','U/D %','30')}${input('sandSavePct','Sand Save %','0')}
      </div>
      <div id="relativeScore" class="relative-score">Add score and par to show +/−.</div>
      <label class="input" style="margin-top:12px"><span>Course</span><input id="course" placeholder="Course name"></label>
      <div class="label" style="margin-top:14px">What hurt today? Pick up to 4.</div>
      <div class="hurt-groups">
        ${hurtGroup('Swing', ['Contact','Driver','Irons','Wedges','Tempo','Direction','Start Line','Two-Way Miss'])}
        ${hurtGroup('Skill', ['Course Management','Distance Control','Putting','Chipping','Bunkers','Trouble / Recovery','Mental','Routine'])}
        ${hurtGroup('Stretch', ['Tight Today','Limited Turn','Stiff Shoulders','Tight Hips','Couldn’t Finish','Late-Round Tightness'])}
        ${hurtGroup('Strength', ['Fatigue','Poor Balance','Lost Speed','Weak Finish','Walking Fatigue','Stability'])}
      </div>
      <label class="input" style="margin-top:12px"><span>Optional note</span><textarea id="note" placeholder="Example: missed greens short right, felt tight late, two-way miss with driver."></textarea></label>
      <button class="btn" id="generateTiprx" style="margin-top:14px">Tell TIP About This Round</button>`;

    $('view-play').innerHTML = `
      <section class="card"><div class="label">Your Golf</div><h2 class="title">Tell TIP about your latest session.</h2><p class="subtitle">What did you do for your golf today? Open the session that fits and tell TIP the useful parts.</p></section>
      <div class="session-list">
        <details class="card session-card"><summary><span class="session-icon">⛳</span><span><strong>Played a Round</strong><small>Share the scorecard and what showed up.</small></span></summary><div class="session-card-body">${roundForm}</div></details>
        ${nonRoundSessionCard('practice','🏌️','Practice Session','Range, simulator, putting green, short game, or home practice.',`
          <div class="form-grid">${sessionSelect('practiceLocation','Where did you practice?',['Range','Simulator','Putting Green','Short Game Area','Home','Course Practice'])}${input('practiceDuration','Minutes','45')}</div>
          <div class="label session-label">What did you work on?</div>${sessionChoiceButtons('practiceFocus',['Driver','Irons','Wedges','Putting','Short Game','Mixed','Tempo','Contact'])}
          <div class="label session-label">How did it feel?</div>${sessionChoiceButtons('practiceFeel',['Great','Good','Okay','Difficult'])}
          ${sessionText('practiceNote','Optional note','What clicked, what felt difficult, or what do you want TIP to remember?')}
          <button class="btn save-session" data-save-session="practice">Tell TIP About This Practice</button>`)}
        ${nonRoundSessionCard('mental','🧠','Mental Game Session','Routine, visualization, reading, breathing, or tournament preparation.',`
          <div class="form-grid">${sessionSelect('mentalFocus','Focus',['Pre-Shot Routine','Visualization','Breathing','Reading / Learning','Tournament Prep','Reflection'])}${input('mentalDuration','Minutes','15')}</div>
          ${sessionText('mentalNote','What did you learn?','A thought, routine, reminder, or idea TIP should carry forward.')}
          <button class="btn save-session" data-save-session="mental">Tell TIP About This Mental Work</button>`)}
        ${nonRoundSessionCard('strength','💪','Strength Session','The physical work that supports your golf.',`
          <div class="form-grid">${sessionSelect('strengthFocus','Focus',['Full Body','Lower Body','Upper Body','Core / Stability','Balance','Golf-Specific'])}${input('strengthDuration','Minutes','30')}</div>
          <div class="label session-label">How hard was it?</div>${sessionChoiceButtons('strengthFeel',['Light','Moderate','Hard'])}
          ${sessionText('strengthNote','Optional note','Anything TIP should remember about strength, fatigue, balance, or soreness?')}
          <button class="btn save-session" data-save-session="strength">Tell TIP About This Strength Work</button>`)}
        ${nonRoundSessionCard('mobility','🧘','Mobility Session','Stretch, movement, yoga, recovery, or warm-up.',`
          <div class="form-grid">${sessionSelect('mobilityFocus','Session',['Mobility','Stretching','Yoga','Warm-Up','Recovery'])}${input('mobilityDuration','Minutes','15')}</div>
          <div class="label session-label">How did your body feel?</div>${sessionChoiceButtons('mobilityFeel',['Free','Better','Same','Tight'])}
          ${sessionText('mobilityNote','Optional note','Hips, shoulders, turn, soreness, or anything that changed?')}
          <button class="btn save-session" data-save-session="mobility">Tell TIP About This Mobility Work</button>`)}
        ${nonRoundSessionCard('builder','🔧','Workshop / Equipment Session','Record your own equipment work or connect with The Irish Par Studio.',`
          <div class="studio-choice-grid">
            <div class="studio-choice"><div class="label">Your Workshop Work</div><p class="subtitle">Tell TIP what you built, repaired, adjusted, tested, or learned.</p></div>
            <div class="studio-choice studio-links"><div class="label">The Irish Par Studio</div><p class="subtitle">Explore professional builds, repairs, customization, and recent workshop work.</p><a class="btn secondary" href="https://theirishpar.com/" target="_blank" rel="noopener">Visit The Irish Par Studio</a><a class="btn ghost" href="https://www.instagram.com/theirishpar/" target="_blank" rel="noopener">Recent Studio Work</a></div>
          </div>
          <div class="form-grid">${sessionSelect('builderFocus','Activity',['Club Build','Repair / Adjustment','Loft & Lie','Grips','Shaft / Fitting','Bag Review','Equipment Learning','Testing'])}${input('builderDuration','Minutes','30')}</div>
          ${sessionText('builderNote','Optional note','What did you build, change, test, or learn?')}
          <button class="btn save-session" data-save-session="builder">Tell TIP About This Workshop Work</button>`)}
      </div>`;

    document.querySelectorAll('[data-choice]').forEach(btn => btn.onclick = () => {
      const active = [...document.querySelectorAll('[data-choice].active')];
      if (!btn.classList.contains('active') && active.length >= 4) return toast('Pick up to 4');
      btn.classList.toggle('active');
    });
    document.querySelectorAll('[data-session-choice]').forEach(btn => btn.onclick = () => {
      const key = btn.dataset.sessionChoice;
      document.querySelectorAll(`[data-session-choice="${key}"]`).forEach(x=>x.classList.remove('active'));
      btn.classList.add('active');
    });
    const updateRelative = () => {
      const sc = num($('score')?.value), pr = num($('par')?.value) || 72;
      const rel = $('relativeScore');
      if (!rel) return;
      if (!sc) rel.textContent = 'Add score and par to show +/−.';
      else { const over = sc - pr; rel.textContent = `${over >= 0 ? '+' : ''}${over} today against par ${pr}.`; }
    };
    ['score','par'].forEach(id => { const el = $(id); if (el) el.oninput = updateRelative; });
    updateRelative();
    $('generateTiprx').onclick = () => {
      const d = collectRound();
      if (!d.score) return toast('Add your score first');
      const round=saveRoundReview(d);
      toast("Thanks. I've updated what I know about your golf.");
      renderRoundReceipt(round);
    };
    document.querySelectorAll('[data-save-session]').forEach(btn => btn.onclick = () => saveDevelopmentSession(btn.dataset.saveSession));
  }
  function collectRound(){
    const ids = ['score','par','fairways','gir','putts','penalties','threePutts','doubles','upDownPct','sandSavePct','course','note'];
    const d = {};
    ids.forEach(id => d[id] = clean($(id)?.value));
    d.par = num(d.par) || 72;
    d.overPar = num(d.score) ? num(d.score) - d.par : null;
    d.hurt = [...document.querySelectorAll('[data-choice].active')].map(b => b.dataset.choice);
    return d;
  }
  function selectedSessionChoice(key){
    return clean(document.querySelector(`[data-session-choice="${key}"].active`)?.dataset.sessionValue || '');
  }
  function saveDevelopmentSession(type){
    const config = {
      practice:{ title:'Practice Session', focus:clean($('practiceLocation')?.value), detail:selectedSessionChoice('practiceFocus'), feeling:selectedSessionChoice('practiceFeel'), duration:num($('practiceDuration')?.value), note:clean($('practiceNote')?.value), topic:null },
      strength:{ title:'Strength Session', focus:clean($('strengthFocus')?.value), detail:'', feeling:selectedSessionChoice('strengthFeel'), duration:num($('strengthDuration')?.value), note:clean($('strengthNote')?.value), topic:'strengthStability' },
      mobility:{ title:'Mobility Session', focus:clean($('mobilityFocus')?.value), detail:'', feeling:selectedSessionChoice('mobilityFeel'), duration:num($('mobilityDuration')?.value), note:clean($('mobilityNote')?.value), topic:'mobility' },
      mental:{ title:'Mental Game Session', focus:clean($('mentalFocus')?.value), detail:'', feeling:'', duration:num($('mentalDuration')?.value), note:clean($('mentalNote')?.value), topic:'routine' },
      builder:{ title:'Workshop / Equipment Session', focus:clean($('builderFocus')?.value), detail:'', feeling:'', duration:num($('builderDuration')?.value), note:clean($('builderNote')?.value), topic:'builderKnowledge' }
    }[type];
    if (!config) return;
    if (type === 'practice' && !config.detail) return toast('Choose what you worked on');
    const id = 'S-' + Date.now();
    const session = { id, type, date:today(), createdAt:nowISO(), ...config };
    const list = sessions(); list.unshift(session); saveSessions(list.slice(0,300));
    const focusText = [config.focus, config.detail, config.feeling].filter(Boolean).join(' • ');
    addNotebook({ type:config.title, source:'session', title:config.title, text:`${focusText}${config.duration ? ` • ${config.duration} min` : ''}${config.note ? `. ${config.note}` : ''}` });
    if (config.topic) updateMemoryEvidence(config.topic,{signal:/tight|difficult|poor|sore/.test(`${config.feeling} ${config.note}`.toLowerCase()) ? -1 : 1, weight:2, source:'session', ref:id, note:`${focusText}. ${config.note}`});
    if (type === 'practice') {
      const text = `${config.detail} ${config.note}`.toLowerCase();
      const topic = /putt/.test(text) ? 'puttingPace' : /wedge|short game/.test(text) ? 'shortGame' : /driver/.test(text) ? 'teeControl' : /tempo/.test(text) ? 'tempo' : /contact|iron/.test(text) ? 'contact' : 'approachPlay';
      updateMemoryEvidence(topic,{signal:/difficult|poor|worse|bad/.test(`${config.feeling} ${config.note}`.toLowerCase()) ? -1 : 1, weight:2, source:'session', ref:id, note:`${focusText}. ${config.note}`});
    }
    updateMemoryEvidence('habitConsistency',{signal:1, weight:1, source:'session', ref:id, note:`Completed ${config.title}.`});
    if (type === 'practice') { awardXP(25,'Practice session',`session-total:${id}`); awardBagXP('Skill',25,`session-foundation:${id}`); }
    if (type === 'strength') { awardXP(30,'Strength session',`session-total:${id}`); awardBagXP('Strength',30,`session-foundation:${id}`); }
    if (type === 'mobility') { awardXP(30,'Mobility session',`session-total:${id}`); awardBagXP('Stretch',30,`session-foundation:${id}`); }
    if (type === 'mental' || type === 'builder') awardXP(20,`${config.title}`,`session-total:${id}`);
    savePlayer(); evaluateLivingPlayer('session'); saveOSModel({lastSession:id});
    toast("Thanks. I've updated what I know about your golf.");
    setView('history');
  }

  function completedCount(rx){ return (rx.items || []).filter(i => i.done).length; }
  function totalXp(rx){ return (rx.items || []).reduce((a,i)=>a+num(i.xp),0) + 100; }

  function getLockerContext(){
    return safeJSON(LOCKER_CONTEXT_KEY, null);
  }
  function clearLockerContext(){ localStorage.removeItem(LOCKER_CONTEXT_KEY); }
  function lockerCategory(ctx){
    const dim = clean(ctx?.dimension || '');
    if (dim === 'Mobility') return 'Stretch';
    if (dim === 'Strength & Stability' || dim === 'Strength') return 'Strength';
    if (dim === 'Skill') return 'Skill';
    return 'Swing';
  }
  function lockerContextCard(ctx){
    if (!ctx) return '';
    return `<section class="card locker-context-card">
      <div class="between"><div><div class="label">From Your TIP Locker</div><h2 class="title small-title">${esc(ctx.title || 'Locker Item')}</h2></div><button class="pill" id="closeLockerContext" type="button">Close</button></div>
      ${ctx.meta ? `<div class="locker-context-meta">${esc(ctx.meta)}</div>` : ''}
      <p class="subtitle">${esc(ctx.text || ctx.goal || '')}</p>
      ${ctx.how ? `<div class="locker-context-how"><strong>How to use it</strong><p>${esc(ctx.how)}</p></div>` : ''}
      <div class="locker-context-actions"><button class="btn secondary" id="discussLockerItem">Ask TIP About This</button><button class="btn" id="buildLockerPlan">Build a Plan From This</button></div>
    </section>`;
  }
  function makeLockerTiprx(ctx){
    const category = lockerCategory(ctx);
    if (ctx?.kind === 'training' && ctx.id && drillById[ctx.id]) {
      const selected = missionFromDrill(ctx.id, category);
      const tags = expandTags([selected.triggerTag || foundationTag(category), `${category.toUpperCase()}_FOCUS`, 'LOCKER_ITEM', 'TRAINING_SESSION']);
      const map = chooseMap(tags, { note:`Locker item ${ctx.title}`, hurt:[category] });
      const fit = buildPlanWithinBudget({ requestedMinutes:selectedPlanMinutes(), categories:[category], tags, map, focusCategory:category, requiredMission:selected });
      const items = fit.items;
      const label = `${ctx.title} Plan`;
      const reason = `You brought ${ctx.title} from your TIP Locker. TIP built a focused ${category.toLowerCase()} session around it and your current golfer.`;
      const caddy = `This fits the work you were reading about. Start with ${ctx.title}, then use the supporting missions to make the idea transferable.`;
      const rx = makeTiprxFromMap(map, tags, { source:'locker', mode:'focused', focusCategory:category, label, note:reason, caddy, requestedMinutes:fit.requestedMinutes, plannedMinutes:fit.plannedMinutes, items, expected:`Use ${ctx.title} in a complete session`, coach:{ why:reason, protect:'Keep the original idea simple. The supporting work should reinforce it, not add more swing thoughts.', prompt:'TIP asks: did the Locker idea become easier to use after the full session?' } });
      rx.lockerItem = { id:ctx.id, title:ctx.title, section:ctx.section || 'training' };
      return rx;
    }
    const outcome = searchToOutcome(`${ctx?.title || ''} ${ctx?.text || ''}`);
    const rx = makeTrainingTiprx({ mode:'build', minutes:selectedPlanMinutes(), outcome });
    rx.source = 'locker';
    rx.label = `${ctx?.title || 'Locker'} Plan`;
    rx.note = `A plan connected to ${ctx?.title || 'an item'} from your TIP Locker.`;
    rx.lockerItem = { id:ctx?.id || '', title:ctx?.title || 'Locker Item', section:ctx?.section || '' };
    return rx;
  }
  function attachLockerContextHandlers(ctx){
    const close = $('closeLockerContext'); if (close) close.onclick = () => { clearLockerContext(); renderTiprx(); };
    const discuss = $('discussLockerItem'); if (discuss) discuss.onclick = () => {
      const input = $('tiprxSearch');
      if (input) input.value = ctx.title || '';
      toast(`TIP is considering ${ctx.title || 'this Locker item'}`);
      document.querySelector('.locker-context-card')?.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const build = $('buildLockerPlan'); if (build) build.onclick = () => {
      const rx = makeLockerTiprx(ctx);
      clearLockerContext();
      saveTrainingTiprx(rx);
    };
  }

  function renderTiprx(){
    const list = tiprxs(), open = openTiprxs(list), rx = activeTiprx(list);
    if (!rx) {
      const locker = getLockerContext();
      $('view-tiprx').innerHTML = `${lockerContextCard(locker)}${trainingCreatePanel()}<details class="card hidden-depth"><summary>Previous Plans</summary>${tiprxHistory(list)}</details>`;
      attachLockerContextHandlers(locker);
      attachTrainingHandlers();
      attachOpenHandlers();
      return;
    }
    const ready = rx.items.every(i => i.done);
    $('view-tiprx').innerHTML = `
      <section class="card tip-conversation-card">
        <div class="label">TIP</div>
        <h2 class="title small-title">${esc(rx.label)}</h2>
        <div class="coach-why-compact">${coachWhyHtml(rx)}</div>
      </section>
      <section class="card"><div class="between"><div><div class="label">Your Plan</div><h2 class="title small-title">${completedCount(rx)}/${(rx.items||[]).length} complete</h2></div><span class="status open">${sumMissionMinutes(rx.items)} min</span></div><div class="mission-list" style="margin-top:12px">${rx.items.map(missionCard).join('')}</div><div class="plan-choice-row"><button class="btn secondary" id="differentTiprx">Different Plan</button><button class="btn ghost plan-remove" id="removeTiprx">Remove Plan</button></div><button class="btn" id="finishTiprx" style="margin-top:12px">${ready ? 'Finish Plan' : 'Finish All Missions First'}</button></section>
      ${open.length > 1 ? `<details class="card hidden-depth"><summary>Other Open Plans</summary>${openRows(open.filter(x=>x.id!==rx.id), rx.id)}</details>` : ''}
      <details class="card hidden-depth"><summary>Ask TIP for Something Else</summary>${trainingCreatePanel(true)}</details>
      <details class="card hidden-depth"><summary>Previous Plans</summary>${tiprxHistory(list)}</details>`;
    document.querySelectorAll('[data-complete-mission]').forEach(b => b.onclick = () => completeMission(rx.id, b.dataset.completeMission));
    document.querySelectorAll('[data-how]').forEach(b => b.onclick = (e) => { e.stopPropagation(); openMission(rx.items.find(i => i.id === b.dataset.how)); });
    $('differentTiprx').onclick = () => randomizeTiprx(rx.id);
    $('removeTiprx').onclick = () => deleteTiprx(rx.id);
    $('finishTiprx').onclick = () => finishTiprx(rx.id);
    attachTrainingHandlers();
    attachOpenHandlers();
  }

  function missionCard(i){
    return `<div class="mission-card ${i.done ? 'done' : ''}">
      <button class="check" data-complete-mission="${esc(i.id)}">${i.done ? '✓' : ''}</button>
      <div><span class="tag">${bagIcon[i.category] || ''} ${esc(i.category)}</span><h3>${esc(i.name)}</h3><div class="mission-meta">${esc(i.shortLabel || i.focusArea)} • ${i.duration} min • +${i.xp} ${esc(i.category)} XP</div></div>
      <button class="how-btn" data-how="${esc(i.id)}">How To</button>
    </div>`;
  }

  function missionSteps(i){
    const raw = clean(i?.howTo || '');
    let parts = raw
      .replace(/\r/g,'\n')
      .split(/\n+|(?<=\.)\s+(?=\d+\.)/)
      .map(s => clean(s))
      .filter(Boolean);

    // If the engine text is one paragraph with numbered steps, split it cleanly.
    if (parts.length <= 1 && /\d+\./.test(raw)) {
      parts = raw.split(/(?=\b\d+\.)/).map(s => clean(s)).filter(Boolean);
    }
    if (parts.length <= 1) {
      parts = raw.split(/\.\s+/).map(s => clean(s)).filter(Boolean);
    }

    return parts
      .map(s => s.replace(/^\s*\d+\s*[\.)-]?\s*/,'').replace(/^[-•]\s*/,'').replace(/\.$/,''))
      .filter(s => s && !/^\d+$/.test(s))
      .slice(0,6);
  }

  function checklistItems(text, fallback){
    const raw = clean(text || fallback || '');
    let parts = raw.split(/\n+|;|\.\s+/).map(s => clean(s).replace(/^[-•]\s*/,'').replace(/\.$/,'')).filter(Boolean);
    if (!parts.length) parts = [fallback || 'Complete the reps with control.'];
    return parts.slice(0,4);
  }

  function caddyTipFor(i){
    if (i?.tipNote) return i.tipNote;
    const tips = {
      Swing: 'One cue only. Contact first, ball flight second.',
      Skill: 'Make it feel like the course. Change targets and commit.',
      Stretch: 'Do not force range. Breathe, soften, and earn the turn.',
      Strength: 'Own the position before adding speed or load.'
    };
    return tips[i?.category] || 'Do the simple work well. That is where better golf starts.';
  }

  function whyThisMission(i){
    const rx = activeTiprx();
    if (i?.whyMission) return i.whyMission;
    if (!rx) return 'This mission was selected to build one part of your Complete Player.';
    if (rx.source === 'focused') return `${i.category} is the focus for this TIP Plan. This mission helps build that foundation directly.`;
    if (rx.source === 'build') return `You chose ${rx.label}. TIP selected this ${i.category} mission to support that outcome.`;
    if (rx.source === 'round') return `Your round created this plan. This ${i.category} mission supports the pattern TIP saw on the card.`;
    if (rx.source === 'journey') return `This mission supports ${rx.label}. TIP chose it to move your ${rx.goal || player.goal} journey forward.`;
    return rx.note || 'This mission was selected by TIP for today’s plan.';
  }

  function openMission(i){
    if (!i) return;
    if (window.TIPLessonUI) {
      const lesson = window.TIPLessonUI.open({ mission:i, actions:[{ label:'Ask TIP About This', secondary:true, onClick:(resolved) => {
        saveJSON(LOCKER_CONTEXT_KEY, { action:'ask', kind:'lesson', id:resolved.lessonId || i.drillId || i.id, lessonId:resolved.lessonId || '', title:resolved.title || i.name, text:resolved.summary || i.description || '', meta:`${resolved.foundation || i.category} • ${resolved.skill || i.focusArea || ''}`, dimension:resolved.foundation || i.category, category:resolved.skill || i.focusArea || '', section:'active-plan' });
        window.TIPLessonUI.close();
        showView('tiprx');
        toast('TIP is ready to discuss this lesson');
      }}] });
      if (lesson?.lessonId && !i.lessonId) { i.lessonId = lesson.lessonId; const rx=activeTiprx(); if(rx) saveTiprxs(tiprxs().map(x=>x.id===rx.id?rx:x)); }
      return;
    }
    const steps = missionSteps(i), success = missionSuccess(i);
    $('missionContent').innerHTML = `<div class="modal-card mission-detail"><div class="label">${esc(i.category)} Mission</div><h2>${esc(i.name)}</h2><p class="subtitle">${esc(i.description || `${i.name} is an Irish Par mission for building the complete player.`)}</p><div class="modal-section"><strong>How To</strong><ol class="steps">${steps.map(s => `<li>${esc(s)}.</li>`).join('')}</ol></div><div class="modal-section"><strong>You’ve completed this mission when...</strong><ul class="steps success-list">${success.map(s => `<li>${esc(s)}.</li>`).join('')}</ul></div></div>`;
    $('missionDialog').showModal();
  }

  function openRows(list, selected){
    return list.length ? list.map(r => `<button class="rx-row ${r.id === selected ? 'selected' : ''}" data-open-rx="${esc(r.id)}"><span><strong>${esc(r.label)}</strong><small>${esc(r.date)} • ${completedCount(r)}/${(r.items||[]).length} missions</small></span><span class="status active">open</span></button>`).join('') : `<p class="subtitle">No open TIP Plans.</p>`;
  }
  function planSourceLabel(r){
    if (r.source === 'journey') return 'Journey';
    if (r.source === 'round') return 'Review';
    if (r.source === 'home-foundation' || r.source === 'foundation') return 'Foundation';
    if (r.source === 'training') return r.mode === 'build' ? 'Goal' : 'Ask TIP';
    return 'TIP';
  }
  function tiprxHistory(list){
    return `<section class="card"><div class="label">Previous Plans</div>${list.length ? list.map(r => `<button class="rx-row" data-open-rx="${esc(r.id)}"><span><strong>${esc(r.label)}</strong><small>${esc(r.date)} • ${esc(planSourceLabel(r))} • ${completedCount(r)}/${(r.items||[]).length} missions</small></span><span class="status ${r.status === 'complete' ? 'complete':'open'}">${esc(r.status === 'complete' ? 'complete' : 'open')}</span></button>`).join('') : '<p class="subtitle">No TIP Plans yet.</p>'}</section>`;
  }
  function attachOpenHandlers(){ document.querySelectorAll('[data-open-rx]').forEach(b => b.onclick = () => selectTiprx(b.dataset.openRx)); }
  function trainingCreatePanel(hasOpen=false){
    const primaryOutcomes = buildOutcomes.slice(0,8);
    const moreOutcomes = buildOutcomes.slice(8);
    return `<section class="card tip-page-intro">
      <div class="label">TIP • Digital Caddy</div>
      <h2 class="title small-title">How can TIP help today?</h2>
      <p class="subtitle">Tell me what’s happening. I’ll decide what matters most.</p>
    </section>
    <section class="card plan-time-card"><div class="label">Today’s Time</div><h3>How much time do you have?</h3><div class="time-row plan-time-row">${[15,30,45,60].map(m=>`<button type="button" data-plan-time="${m}" class="${selectedPlanMinutes()===m?'active':''}">${m===60?'60+':m} min</button>`).join('')}</div></section>
    <div class="training-actions coach-conversation-actions">
      <div class="train-card train-now"><strong>Where should we begin?</strong><small>Pick a starting point. I’ll shape the session.</small><div class="time-row">${bagOrder.map(cat => `<button data-tiprx-foundation="${cat}">${cat}</button>`).join('')}</div></div>
      <div class="train-card build-game"><strong>Tell TIP what’s on your mind</strong><small>Describe a goal, problem, feeling, or upcoming round.</small><div class="focus-search"><input id="tiprxSearch" placeholder="Missing right, playing tomorrow, bunker trouble..." /><button id="tiprxSearchBtn">Ask TIP</button></div><div class="outcome-grid">${primaryOutcomes.map(o => `<button data-build-outcome="${esc(o.label)}">${esc(o.label)}</button>`).join('')}</div>${moreOutcomes.length ? `<details class="more-conversations"><summary>More ideas +</summary><div class="outcome-grid">${moreOutcomes.map(o => `<button data-build-outcome="${esc(o.label)}">${esc(o.label)}</button>`).join('')}</div></details>` : ''}</div>
    </div>`;
  }
  function attachTrainingHandlers(){
    document.querySelectorAll('[data-plan-time]').forEach(b => b.onclick = () => { localStorage.setItem(PLAN_TIME_KEY,b.dataset.planTime); renderTiprx(); });
    document.querySelectorAll('[data-tiprx-foundation]').forEach(b => b.onclick = () => saveTrainingTiprx(makeTrainingTiprx({ mode:'now', minutes:selectedPlanMinutes(), foundation:b.dataset.tiprxFoundation })));
    document.querySelectorAll('[data-tiprx-now]').forEach(b => b.onclick = () => saveTrainingTiprx(makeTrainingTiprx({ mode:'now', minutes:num(b.dataset.tiprxNow) || 30 }))); // legacy support
    document.querySelectorAll('[data-build-outcome]').forEach(b => {
      b.onclick = () => {
        const outcome = buildOutcomes.find(o => o.label === b.dataset.buildOutcome) || buildOutcomes[0];
        saveTrainingTiprx(makeTrainingTiprx({ mode:'build', minutes:selectedPlanMinutes(), outcome, conversationPrompt:outcome.label, conversationSource:'suggested' }));
      };
    });
    const searchBtn = $('tiprxSearchBtn');
    if (searchBtn) searchBtn.onclick = () => {
      const term = clean($('tiprxSearch')?.value);
      if (!term) return toast('Type a focus first');
      const outcome = searchToOutcome(term);
      saveTrainingTiprx(makeTrainingTiprx({ mode:'build', minutes:selectedPlanMinutes(), outcome, conversationPrompt:term, conversationSource:'typed' }));
    };
    const searchInput = $('tiprxSearch');
    if (searchInput) searchInput.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('tiprxSearchBtn')?.click(); } };
  }

  function renderHistory(){
    const rs = rounds();
    const campaign = currentCampaign();
    const rec = adaptiveJourneyRecommendation(campaign);
    const notes = notebook().slice(0,6);
    $('view-history').innerHTML = `
      <section class="card journey-hero"><div class="label">Current Journey</div><h2 class="title">${esc(campaign.displayName || campaign.name || player.goal)}</h2><p class="subtitle">${esc(campaign.note || 'TIP is shaping the path around what your golf needs now.')}</p></section>
      <section class="card"><div class="label">Current Lesson</div><h2 class="title small-title">${esc(rec?.stage?.Mission_Name || rec?.stage?.Lesson_Name || 'Tell TIP what happened next')}</h2><p class="subtitle">${esc(rec?.reason || 'TIP will use your next round, plan, or reflection to choose the most useful lesson.')}</p>${rec?.stage ? `<button class="btn" id="continueJourney" style="margin-top:12px">Continue Journey</button>` : `<button class="btn" id="journeyReview" style="margin-top:12px">Review a Round</button>`}</section>
      <section class="card notebook-section story-card"><div class="between story-head"><div><div class="label">Golf Journal</div><p class="subtitle">Rounds, plans, lessons, reflections, milestones, and your own notes.</p></div>${notebookComposer({instanceId:'journey',buttonLabel:'+ Note',compact:true})}</div><div class="notebook-list">${notes.length ? notebookRows(8) : '<p class="subtitle">Your Golf Journal will begin when you review a session or add a note.</p>'}</div></section>
      <details class="card hidden-depth"><summary>Past Rounds (${rs.length})</summary>${rs.length ? rs.map(r => { const over=(r.overPar!==null&&r.overPar!==undefined)?r.overPar:(num(r.score)-(num(r.par)||72)); return `<button class="round-row"><span><strong>${esc(r.course)}</strong><small>${esc(r.date)} • ${over>=0?'+':''}${over}</small></span><strong>${r.score}</strong></button>`; }).join('') : '<p class="subtitle">No rounds yet.</p>'}</details>
      <details class="card hidden-depth"><summary>Journey Lessons</summary>${campaign.rows.map(campaignStageRow).join('')}</details>`;
    const c=$('continueJourney'); if(c) c.onclick=()=>startJourneyStage(`${campaign.name}|${rec.stage.Step_Order}`);
    const j=$('journeyReview'); if(j) j.onclick=()=>setView('play');
    document.querySelectorAll('[data-journey-stage]').forEach(btn => btn.onclick = () => startJourneyStage(btn.dataset.journeyStage));
    attachNotebookHandlers();
  }

  function playerAreaLabel(name){
    return ({Swing:'Swing',Skill:'Scoring skill',Stretch:'Movement',Strength:'Strength & stability',Body:'Body readiness',Mind:'Routine & composure',Builder:'Equipment knowledge',Experience:'Playing experience'})[name] || name;
  }
  function latestGolferSignal(){
    const lastRound = rounds()[0];
    if (lastRound) {
      const par = num(lastRound.par) || 72;
      const over = lastRound.overPar !== null && lastRound.overPar !== undefined ? num(lastRound.overPar) : num(lastRound.score) - par;
      return `${lastRound.course || 'Latest round'} • ${num(lastRound.score)} (${over >= 0 ? '+' : ''}${over})`;
    }
    const lastPlan = tiprxs().find(x => x.status === 'complete');
    if (lastPlan) return `${lastPlan.label || 'TIP Plan'} completed`;
    const lastSession = sessions()[0];
    if (lastSession) return `${lastSession.label || lastSession.type || 'Session'} recorded`;
    return 'TIP is still learning your golf';
  }
  function whatTipKnowsCard(){
    const model = buildOSModel();
    const strong = playerAreaLabel(model.strongestAttribute || 'Experience');
    const next = playerAreaLabel(model.weakestAttribute || 'Body');
    const st = seasonState();
    return `<div class="tip-knows-list"><div class="tip-knows-row"><span>What you can trust</span><strong>${esc(strong)}</strong></div><div class="tip-knows-row"><span>What we’re building</span><strong>${esc(next)}</strong></div><div class="tip-knows-row"><span>Latest signal</span><strong>${esc(latestGolferSignal())}</strong></div><div class="tip-knows-row"><span>Current direction</span><strong>${esc(st.seasonGoal || player.goal)}</strong></div><p class="subtitle">This is TIP’s current read of your golfer. It changes quietly as you play, practice, and reflect.</p></div>`;
  }

  function openProgressExplanation(name){
    const d = playerDevelopment()[name]; if(!d) return;
    const lv=d.level; const needs={Body:'mobility, strength, recovery, and repeated on-course readiness',Mind:'mental practice, on-course routines, reflection, and repetition',Builder:'equipment learning, club care, workshop activity, and reflection',Experience:'rounds, sessions, plans, reflection, and time in the game'}[name]||'repeated evidence over time';
    const dialog=$('missionDialog'), content=$('missionContent'); if(!dialog||!content) return;
    content.innerHTML=`<div class="modal-card"><div class="label">How Progression Works</div><h2>${esc(name)}</h2><p class="subtitle">Level ${lv.level} • ${esc(lv.name)}</p><div class="modal-section"><strong>How this grows</strong><p>${esc(name)} develops through ${esc(needs)}.</p></div><div class="modal-section"><strong>Evidence</strong><p>${DEVELOPMENT_TYPES.map(t=>`${t} ${d.types.includes(t)?'✓':'○'}`).join(' · ')}</p></div><div class="modal-section"><strong>Next milestone</strong><p>${lv.next?`${lv.left} development points to Level ${lv.next.level}. Higher levels also require evidence across different days and situations.`:'Master level established.'}</p></div><button class="btn" id="progressPlanBtn">Ask TIP for ${esc(name)} Work</button></div>`;
    dialog.showModal();
    setTimeout(()=>{ const b=$('progressPlanBtn'); if(b) b.onclick=()=>{ dialog.close(); const rx=makeOSAttributeTiprx(name); if(rx) saveTrainingTiprx(rx); else toast('TIP will use your next session to build this area.'); };},0);
  }

  function renderProgress(){
    const rs = rounds(), totalSessions = rs.length + sessions().length;
    const plansDone = tiprxs().filter(x=>x.status==='complete').length;
    const journalCount = notebook().length;
    const st = seasonState();
    const bs = backupStatus();
    const lastBackup = bs.lastBackup ? new Date(bs.lastBackup).toLocaleDateString() : 'Not backed up yet';
    $('view-progress').innerHTML = `
      ${tipMemberCard(false)}
      <section class="card"><div class="label">Who You’re Becoming</div>${identityCardHtml()}</section>
      <section class="card"><div class="label">The Complete Player</div><h2 class="title small-title">Eight parts. One golfer.</h2><p class="subtitle">Swing, Skill, Stretch, Strength, Body, Mind, Builder, and Experience.</p><div style="margin-top:12px">${completePlayerEightCards()}</div></section>
      <section class="mini-grid three-stats"><div class="mini-card"><strong>${rs.length}</strong><span>Rounds</span></div><div class="mini-card"><strong>${totalSessions}</strong><span>Sessions</span></div><div class="mini-card"><strong>${plansDone}</strong><span>Plans Done</span></div></section>
      <details class="card hidden-depth notebook-section"><summary><span>Golf Journal</span><small>${journalCount} ${journalCount===1?'entry':'entries'}</small></summary>${notebookComposer({instanceId:'golfer',buttonLabel:'Add Note'})}<div class="notebook-list">${notebookRows(8)}</div></details>
      <details class="card hidden-depth"><summary><span>Season Goal</span><small>${esc(st.seasonGoal || player.goal)} · ${esc(st.seasonPhase || 'In Season')}</small></summary>${seasonEngineCard()}</details>
      <details class="card hidden-depth"><summary>What TIP Knows</summary>${whatTipKnowsCard()}</details>
      <details class="card hidden-depth"><summary>Badges & Milestones</summary><div class="badge-grid">${badgeCabinet()}</div></details>
      <details class="card hidden-depth"><summary><span>Take Your Golfer Anywhere</span><small>Last backup: ${esc(lastBackup)}</small></summary>${myGolferCard()}</details>
      ${memoryInspectorCard()}`;
    document.querySelectorAll('[data-progress-info]').forEach(btn => btn.onclick = () => openProgressExplanation(btn.dataset.progressInfo));
    document.querySelectorAll('[data-foundation-now]').forEach(btn => btn.onclick = () => saveTrainingTiprx(makeTrainingTiprx({ mode:'player', minutes:selectedPlanMinutes(), foundation:btn.dataset.foundationNow })));
    attachNotebookHandlers();
    attachSeasonHandlers();
    attachGolferFileHandlers();
  }

  function startJourneyStage(key){
    const campaign = currentCampaign();
    const [campaignName, step] = String(key || '').split('|');
    const stage = campaign.rows.find(c => String(c.Step_Order) === String(step) && (!campaignName || c.Campaign_Name === campaignName)) || campaign.rows.find(c => String(c.Step_Order) === String(step));
    if (!stage) return toast('Lesson not found');
    const plans = tiprxs();
    const jPlans = journeyPlans(plans);
    const existing = jPlans.find(r => r.status !== 'complete' && String(r.journeyStep) === String(stage.Step_Order) && (r.journeyGoal === campaign.name || r.journeyGoal === player.goal || r.journeyGoal === campaign.seasonGoal));
    if (existing) return selectTiprx(existing.id);
    const rec = adaptiveJourneyRecommendation(campaign);
    const state = journeyStageState(stage, campaign);
    if (state === 'complete' && !(rec.stage && String(rec.stage.Step_Order || '') === String(stage.Step_Order || ''))) {
      const done = jPlans.find(r => r.status === 'complete' && String(r.journeyStep) === String(stage.Step_Order) && (r.journeyGoal === campaign.name || r.journeyGoal === player.goal || r.journeyGoal === campaign.seasonGoal));
      return done ? selectTiprx(done.id) : toast('Journey lesson already complete');
    }
    const isRecommended = rec.stage && String(rec.stage.Step_Order || '') === String(stage.Step_Order || '');
    const rx = makeJourneyTiprx(stage, campaign.name, isRecommended ? rec : null);
    saveTrainingTiprx(rx);
  }

  function seasonState(){
    const fallback = { version:'engine-5.0-final', seasonGoal:player.goal || 'Build the Complete Player', seasonPhase:'In Season', createdAt:nowISO(), updatedAt:nowISO() };
    const st = { ...fallback, ...safeJSON(SEASON_KEY, {}) };
    st.seasonGoal = st.seasonGoal || player.goal || 'Build the Complete Player';
    st.seasonPhase = st.seasonPhase || 'In Season';
    return st;
  }
  function saveSeasonState(st){ st.version='engine-5.0-rc4'; st.updatedAt=nowISO(); saveJSON(SEASON_KEY, st); }
  function journeyState(){
    const st = { version:'engine-5.0-rc4', journeys:{}, decisions:[], updatedAt:null, ...safeJSON(JOURNEY_KEY, {}) };
    st.journeys = st.journeys || {};
    st.decisions = Array.isArray(st.decisions) ? st.decisions : [];
    return st;
  }
  function saveJourneyState(st){ st.version='engine-5.0-final'; st.updatedAt=nowISO(); saveJSON(JOURNEY_KEY, st); }
  function seasonGoals(){
    const base = ['Break 90','Break 80','Break 75','Tournament Ready','Play More Consistently','Build the Complete Player'];
    const fromEngine = goals.map(g => g.Goal_Name || g.Goal).filter(Boolean);
    return [...new Set([...fromEngine, ...base])].slice(0,10);
  }
  function currentSeasonGoal(){ return seasonState().seasonGoal || player.goal || 'Build the Complete Player'; }
  function journeyKey(campaignName){ return clean(campaignName || currentSeasonGoal() || player.goal || 'journey'); }
  function currentCampaign(){
    const g = goalRow(currentSeasonGoal()) || goalRow();
    const seasonGoal = currentSeasonGoal();
    const tier = g.Tier || goalTier();
    let rows = campaigns.filter(c => c.Campaign_Name === seasonGoal || c.Campaign_Name === player.goal);
    let sourceName = rows[0]?.Campaign_Name || seasonGoal;
    if (!rows.length) {
      rows = campaigns.filter(c => c.Goal_Tier === tier);
      sourceName = rows[0]?.Campaign_Name || seasonGoal;
    }
    if (!rows.length) rows = campaigns.slice(0,3);
    rows = rows.slice().sort((a,b)=>num(a.Step_Order)-num(b.Step_Order));
    const note = `This is a living journey. TIP can repeat, reinforce, pause, or redirect lessons based on your memory — not just a fixed ladder.`;
    return { name: `${sourceName || seasonGoal}`, displayName: `${seasonGoal}`, note, rows, seasonGoal, tier };
  }

  function journeyPlans(plans=null){ return (plans || tiprxs()).filter(r => r.source === 'journey'); }
  function completedJourneySteps(campaign){
    return new Set(journeyPlans()
      .filter(r => r.status === 'complete' && (r.journeyGoal === campaign.name || r.journeyGoal === player.goal || r.journeyGoal === campaign.seasonGoal))
      .map(r => String(r.journeyStep)));
  }
  function repeatedJourneySteps(campaign){
    const counts = {};
    journeyPlans().filter(r => r.status === 'complete' && (r.journeyGoal === campaign.name || r.journeyGoal === player.goal || r.journeyGoal === campaign.seasonGoal)).forEach(r => {
      const k = String(r.journeyStep || ''); counts[k] = (counts[k] || 0) + 1;
    });
    return counts;
  }
  function activeJourneyPlan(campaign){
    return journeyPlans().find(r => r.status !== 'complete' && (r.journeyGoal === campaign.name || r.journeyGoal === player.goal || r.journeyGoal === campaign.seasonGoal));
  }
  function stageTopic(stage){ return topicForTrigger(stage.Trigger_Tag || '', [stage.Trigger_Tag || '']); }
  function stageMemoryFit(stage){
    const obs = observationForTopic(stageTopic(stage));
    const trigger = normalizeTag(stage.Trigger_Tag || 'GOOD_ROUND');
    let score = 0;
    if ((obs.score || 0) < 0) score += Math.abs(obs.score || 0) * 8 + (obs.confidence || 0) * .9;
    if ((obs.score || 0) > 0 && (obs.confidence || 0) >= 70) score -= 25;
    if (/PENALTY|DOUBLE|PROTECT|TEE|FAIRWAY/.test(trigger)) score += 8;
    if (/ROUTINE|PRESSURE|MENTAL/.test(trigger)) score += 6;
    return { obs, score };
  }
  function adaptiveJourneyRecommendation(campaign=currentCampaign()){
    const active = activeJourneyPlan(campaign);
    if (active) {
      const stage = campaign.rows.find(r => String(r.Step_Order) === String(active.journeyStep)) || campaign.rows[0];
      return { stage, state:'continue', action:'Continue Journey', reasonCode:'open_lesson', activePlan:active };
    }
    const done = completedJourneySteps(campaign);
    const repeats = repeatedJourneySteps(campaign);
    const candidates = campaign.rows.map(stage => {
      const step = String(stage.Step_Order || '');
      const fit = stageMemoryFit(stage);
      const completed = done.has(step);
      let score = fit.score;
      if (!completed) score += 35;
      else score += 8 - ((repeats[step] || 1) * 6);
      const order = num(stage.Step_Order) || 99;
      score += Math.max(0, 12 - order);
      return { stage, score, fit, completed };
    }).sort((a,b)=>b.score-a.score);
    const pick = candidates[0] || { stage:campaign.rows[0], fit:{obs:null}, completed:false };
    const lesson = pick.stage;
    const obs = pick.fit?.obs;
    const action = pick.completed ? 'Reinforce Lesson' : 'Start Lesson';
    return {
      stage:lesson,
      state:pick.completed ? 'reinforce' : 'recommended',
      action,
      reasonCode:pick.completed ? 'reinforce_lesson' : 'recommended_lesson',
      observation:obs
    };
  }
  function recordJourneyDecision(kind, data={}){
    const st = journeyState();
    st.decisions.unshift({ id:'journey-' + Date.now(), at:nowISO(), date:today(), kind, ...data });
    st.decisions = st.decisions.slice(0,80);
    saveJourneyState(st);
  }
  function updateJourneyOnPlanCreated(rx){
    if (!rx || rx.source !== 'journey') return;
    const st = journeyState();
    const key = journeyKey(rx.journeyGoal);
    const j = st.journeys[key] || { name:rx.journeyGoal || key, completedLessons:[], repeatedLessons:{}, activeLesson:null, pausedLessons:[], lastReason:'' };
    j.activeLesson = String(rx.journeyStep || '');
    j.lastReason = rx.adaptiveReason || rx.coach?.why || '';
    st.journeys[key] = j;
    st.decisions.unshift({ id:'journey-' + Date.now(), at:nowISO(), date:today(), kind:'created', journey:key, lesson:j.activeLesson, reason:j.lastReason });
    st.decisions = st.decisions.slice(0,80);
    saveJourneyState(st);
  }
  function updateJourneyOnPlanComplete(rx){
    if (!rx || rx.source !== 'journey') return;
    const st = journeyState();
    const key = journeyKey(rx.journeyGoal);
    const step = String(rx.journeyStep || '');
    const j = st.journeys[key] || { name:rx.journeyGoal || key, completedLessons:[], repeatedLessons:{}, activeLesson:null, pausedLessons:[], lastReason:'' };
    if (!j.completedLessons.includes(step)) j.completedLessons.push(step);
    else j.repeatedLessons[step] = (j.repeatedLessons[step] || 1) + 1;
    j.activeLesson = null;
    j.lastCompletedAt = nowISO();
    st.journeys[key] = j;
    st.decisions.unshift({ id:'journey-' + Date.now(), at:nowISO(), date:today(), kind:'completed', journey:key, lesson:step, reason:rx.adaptiveReason || rx.coach?.why || '' });
    st.decisions = st.decisions.slice(0,80);
    saveJourneyState(st);
    addNotebook({ type:'Journey Memory', title:'Journey lesson remembered', source:'journey', text:`TIP recorded ${rx.label || 'this journey lesson'} as part of your ${key} journey.` });
  }
  function journeyStageState(c, campaign=currentCampaign()){
    const rec = adaptiveJourneyRecommendation(campaign);
    const step = String(c.Step_Order || '');
    const done = completedJourneySteps(campaign);
    const active = activeJourneyPlan(campaign);
    if (active && String(active.journeyStep) === step) return 'active';
    if (rec.stage && String(rec.stage.Step_Order || '') === step) return rec.state === 'reinforce' ? 'reinforce' : 'recommended';
    if (done.has(step)) return 'complete';
    return 'open';
  }
  function campaignStageRow(c){
    const campaign = currentCampaign();
    const rec = adaptiveJourneyRecommendation(campaign);
    const state = journeyStageState(c, campaign);
    const stateText = state === 'complete' ? 'Done' : state === 'active' ? 'Active' : state === 'recommended' ? 'TIP Pick' : state === 'reinforce' ? 'Reinforce' : 'Available';
    const isRec = rec.stage && String(rec.stage.Step_Order || '') === String(c.Step_Order || '');
    const reason = isRec ? `<small><strong>TIP Reason:</strong> ${esc(rec.reason)}</small>` : '';
    return `<button class="rx-row campaign-stage ${state}" data-journey-stage="${esc(c.Campaign_Name || '')}|${esc(c.Step_Order || '')}"><span><strong>${esc(c.Mission_Name || 'Journey Lesson')}</strong><small>Lesson ${esc(c.Step_Order || '')} • ${esc(c.Description || '')}</small>${reason}</span><span class="status ${state}">${stateText}</span></button>`;
  }
  function journeyRecommendationCard(campaign=currentCampaign()){
    const rec = adaptiveJourneyRecommendation(campaign);
    const completed = completedJourneySteps(campaign).size;
    const lesson = rec.stage || {};
    return `<div class="journey-recommendation"><div class="brain-card"><span>Current Lesson</span><strong>${esc(lesson.Mission_Name || 'Choose a lesson')}</strong><small>${esc(rec.action || 'Start Journey')}</small></div><div class="brain-card"><span>TIP's Reason</span><strong>${esc(rec.state === 'reinforce' ? 'Reinforce before moving on' : rec.state === 'continue' ? 'Finish the open work' : 'Best next move')}</strong><small>${esc(rec.reason || 'TIP is using memory, season goal, and recent work to choose the next useful lesson.')}</small></div><div class="brain-card"><span>Lessons Completed</span><strong>${completed}</strong><small>Journeys can be repeated. This is evidence, not inevitability.</small></div><button class="btn" data-journey-stage="${esc(lesson.Campaign_Name || '')}|${esc(lesson.Step_Order || '')}">${esc(rec.action || 'Continue Journey')}</button></div>`;
  }

  function seasonEngineCard(){
    const st = seasonState();
    const phases = ['Pre-Season','In Season','Off Season'];
    return `<section class="season-settings"><div class="label">Season Goal</div><h2 class="title small-title">${esc(st.seasonGoal || player.goal)}</h2><p class="subtitle">Tell TIP what you are building toward. TIP will shape the work around that direction.</p><div class="pill-row" style="margin-top:12px">${seasonGoals().map(g => `<button class="choice ${g===st.seasonGoal?'active':''}" data-season-goal="${esc(g)}">${esc(g)}</button>`).join('')}</div><div class="label" style="margin-top:18px">Your Golf Season</div><p class="subtitle">TIP adjusts the balance of playing, practice, body work, and recovery.</p><div class="pill-row" style="margin-top:12px">${phases.map(x => `<button class="choice ${x===st.seasonPhase?'active':''}" data-season-phase="${esc(x)}">${esc(x)}</button>`).join('')}</div></section>`;
  }
  function attachSeasonHandlers(){
    document.querySelectorAll('[data-season-goal]').forEach(btn => btn.onclick = () => {
      const st = seasonState();
      st.seasonGoal = btn.dataset.seasonGoal;
      saveSeasonState(st);
      addNotebook({ type:'Season Goal', title:'Season direction updated', source:'journey', text:`TIP will shape your living journey around ${st.seasonGoal}.` });
      renderProgress();
      toast('Season goal updated');
    });
    document.querySelectorAll('[data-season-phase]').forEach(btn => btn.onclick = () => {
      const st = seasonState();
      st.seasonPhase = btn.dataset.seasonPhase;
      saveSeasonState(st);
      addNotebook({ type:'Golf Season', title:'Golf season updated', source:'journey', text:`TIP will coach this part of the year as ${st.seasonPhase}.` });
      renderProgress();
      toast('Golf season updated');
    });
  }

  function badgeCabinet(){
    const earned = new Set(player.badges || []);
    const library = (achievements || []).map(a => a.Achievement_Name || a.Badge_Name || a.Name).filter(Boolean);
    const core = ['First TIP Plan','Penalty Free','No Three Putts','Boring Golf Wins','Bag Builder','Iron Surgeon','Skill Player','Mobility Builder','Strength Base'];
    const names = [...new Set([...earned, ...core, ...library])].slice(0, 48);
    return names.map(name => {
      const row = achievements.find(a => (a.Achievement_Name || a.Badge_Name || a.Name) === name) || {};
      const icon = row.Icon || row.Icon_Suggestion || '🏆';
      return `<div class="badge-tile ${earned.has(name) ? 'earned' : 'locked'}"><span>${earned.has(name) ? icon : '🔒'}</span><strong>${esc(name)}</strong><small>${earned.has(name) ? 'Earned' : 'Locked'}</small></div>`;
    }).join('');
  }
  function resetAllLocalData(){
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith('tip_') || k.startsWith('TIP_') || k.includes('genesis')) localStorage.removeItem(k);
    });
    player = defaultPlayer();
    savePlayer();
  }


  const SAVE_PREFIXES = ['tip_', 'TIP_'];
  const SAVE_KEYS = [KEY, ROUND_KEY, TIPRX_KEY, SELECTED_KEY, NOTEBOOK_KEY, PLAYER_MODEL_KEY, NOTEBOOK_SEEN_KEY, MEMORY_KEY, IDENTITY_KEY, JOURNEY_KEY, SEASON_KEY, SESSION_KEY];
  function safeFileName(name){
    const base = clean(name || 'golfer').replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '') || 'golfer';
    return base;
  }
  function collectGolferSave(){
    const storage = {};
    Object.keys(localStorage).forEach(k => {
      if (SAVE_KEYS.includes(k) || SAVE_PREFIXES.some(p => k.startsWith(p)) || k.includes('genesis')) storage[k] = localStorage.getItem(k);
    });
    storage[KEY] = JSON.stringify(player);
    return {
      format: 'tipos-player-file',
      extension: '.tipos',
      app: 'The Irish Par TIP OS',
      version: '2.0 PMA',
      schemaVersion: 2,
      release: 'TIP OS v2.3.5 PWA — The Golfer Identity Release.',
      exportedAt: nowISO(),
      playerName: player.name || 'Golfer',
      goal: player.goal || '',
      storage
    };
  }
  function packMyGolfer(){
    const payload = collectGolferSave();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type:'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${safeFileName(player.name || 'golfer')}.tipos`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
    saveJSON(BACKUP_STATUS_KEY,{...backupStatus(),lastBackup:nowISO()}); toast('TIP saved your golfer');
  }
  function restoreMyGolferFile(file){
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result || '{}'));
        const storage = payload.storage || null;
        if (!storage || typeof storage !== 'object') throw new Error('Invalid TIP OS player file');
        if (!confirm(`Restore ${payload.playerName || 'this golfer'}? This replaces the golfer currently stored on this device.`)) return;
        Object.keys(localStorage).forEach(k => {
          if (SAVE_KEYS.includes(k) || SAVE_PREFIXES.some(p => k.startsWith(p)) || k.includes('genesis')) localStorage.removeItem(k);
        });
        Object.entries(storage).forEach(([k,v]) => {
          if (typeof v === 'string') localStorage.setItem(k, v);
        });
        player = loadPlayer();
        player.setup = true;
        savePlayer();
        saveJSON(BACKUP_STATUS_KEY,{...backupStatus(),lastRestore:nowISO()});
        addNotebook({ type:'Golfer Restored', source:'tip', title:'Golfer restored', text:`Welcome back ${player.name || 'Golfer'}. TIP unpacked your player file. Let's keep building.` });
        updateNavLabels('progress');
        setView('progress');
        toast(`Welcome back ${player.name || 'Golfer'}`);
      } catch (err) {
        console.error(err);
        toast('That file could not be restored');
      }
    };
    reader.readAsText(file);
  }
  function memoryInspectorCard(){
    const show = new URLSearchParams(location.search).get('memory') === 'true' || localStorage.getItem('TIP_MEMORY_DEBUG') === '1';
    if (!show) return '';
    const obs = Object.values(memory().observations || {}).filter(o => (o.evidence || 0) > 0).sort((a,b)=>(b.confidence||0)-(a.confidence||0));
    return `<section class="card memory-inspector"><div class="label">Developer • Living Memory</div><h2 class="title small-title">What TIP currently believes</h2>${obs.length ? obs.map(o => `<div class="profile-line"><span>${esc(o.bucket)} • ${esc(o.label)}<br><small>${esc(o.trend)} • evidence ${o.evidence}</small></span><strong>${esc(o.state)}<br><small>${o.confidence}%</small></strong></div>`).join('') : '<p class="subtitle">No memory evidence yet.</p>'}</section>`;
  }

  function myGolferCard(){
    const bs=backupStatus();
    const fmt=x=>x?new Date(x).toLocaleString():'Not yet';
    return `<section class="card my-golfer-section"><div class="label">Player Status</div><h2 class="title small-title">Your golfer is safe on this device</h2><div class="trust-list"><div><span>Saved locally</span><strong>✓</strong></div><div><span>Last backup</span><strong>${esc(fmt(bs.lastBackup))}</strong></div><div><span>Last restore</span><strong>${esc(fmt(bs.lastRestore))}</strong></div><div><span>Export ready</span><strong>✓</strong></div></div><p class="subtitle">A backup lets you move or restore your golfer on another device.</p><div class="note-actions" style="margin-top:14px"><button class="btn" id="packGolferBtn">Save My Golfer</button><button class="btn secondary" id="restoreGolferBtn">Restore My Golfer</button><input id="restoreGolferFile" type="file" accept=".tipos,application/json" hidden></div></section>`;
  }
  function attachGolferFileHandlers(){
    const pack = $('packGolferBtn');
    if (pack) pack.onclick = packMyGolfer;
    const restore = $('restoreGolferBtn');
    const file = $('restoreGolferFile');
    if (restore && file) restore.onclick = () => file.click();
    if (file) file.onchange = () => restoreMyGolferFile(file.files?.[0]);
  }

  function renderProfile(){
    const st = seasonState();
    $('profileContent').innerHTML = `<div class="modal-card utility-menu"><div class="label">Your Golfer</div><h2>${esc(player.name || 'Golfer')}</h2>
      <div class="profile-line"><span>Season Goal</span><strong>${esc(st.seasonGoal || player.goal)}</strong></div>
      <div class="profile-line"><span>Golf Season</span><strong>${esc(st.seasonPhase || 'In Season')}</strong></div>
      <div class="menu-actions"><button class="menu-link" id="menuSeason">Season &amp; Goal <span>›</span></button><button class="menu-link" id="menuPack">Save My Golfer <span>›</span></button><button class="menu-link" id="menuRestore">Restore My Golfer <span>›</span></button><input id="menuRestoreFile" type="file" accept=".tipos,application/json" hidden></div>
      <div class="modal-section"><strong>TIP</strong><div class="menu-actions"><a class="menu-link" href="./library.html">TIP Locker <span>›</span></a></div></div>
      <div class="modal-section"><strong>Settings</strong><div class="menu-actions"><button class="menu-link danger-link" id="resetLocal">Reset Passport <span>›</span></button></div></div>
    </div>`;
    $('menuSeason').onclick = () => { $('profileDialog').close(); setView('progress'); setTimeout(() => document.querySelector('details summary')?.scrollIntoView({behavior:'smooth'}), 50); };
    $('menuPack').onclick = packMyGolfer;
    const restoreFile = $('menuRestoreFile');
    $('menuRestore').onclick = () => restoreFile.click();
    restoreFile.onchange = () => restoreMyGolferFile(restoreFile.files?.[0]);
    $('resetLocal').onclick = () => {
      if (!confirm('Reset your Passport? This permanently removes all rounds, TIP Plans, progress, badges, and profile data stored on this device.')) return;
      resetAllLocalData();
      $('profileDialog').close();
      setView('onboard');
      toast('Passport reset');
    };
    $('profileDialog').showModal();
  }

  document.querySelectorAll('.bottom-nav button').forEach(b => b.onclick = () => setView(b.dataset.view));
  $('closeMission').onclick = () => $('missionDialog').close();
  $('profileBtn').onclick = renderProfile;
  $('closeProfile').onclick = () => $('profileDialog').close();

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('installBtn').style.display='inline-block'; });
  $('installBtn').onclick = async () => {
    if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall=null; }
    else toast('Use Add to Home Screen from your browser menu');
  };

  if (player.setup) migrateToTIPOS20();
  const lockerContext = getLockerContext();
  if (player.setup && lockerContext) {
    setView('tiprx');
    setTimeout(() => {
      if (lockerContext.action === 'build') {
        const rx = makeLockerTiprx(lockerContext);
        clearLockerContext();
        saveTrainingTiprx(rx);
      } else {
        toast('TIP brought this from your Locker');
      }
    }, 60);
  } else {
    setView(player.setup ? 'home' : 'onboard');
  }
})();
