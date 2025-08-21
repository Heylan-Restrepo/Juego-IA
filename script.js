/****************************************************
 * Misión Espacial IA — LÓGICA DE JUEGO (mejorada)
 * - Pistas: números + siluetas
 * - Resaltado del slot correcto al arrastrar
 * - Shake en drop incorrecto
 * - Instrucciones para imágenes y audio
 ****************************************************/

/* ================== CONFIG ASSETS ================== */
// Si vas a usar tus imágenes reales para las piezas, ponlas en /img/pieces/ como:
//   p0.png, p1.png, ..., p9.png  (o .svg/.jpg)
// y cambia a true:
const USE_REAL_PIECES = false;

// Si vas a usar audio (colócalos en /audio/ con esos nombres) cambia a true:
const USE_AUDIO = false;

/* ================== AUDIO (opcional) =============== */
const SFX = {
  hover: USE_AUDIO ? new Audio('audio/hover.mp3') : null,
  correct: USE_AUDIO ? new Audio('audio/correct.mp3') : null,
  wrong: USE_AUDIO ? new Audio('audio/wrong.mp3') : null,
  piece: USE_AUDIO ? new Audio('audio/piece.mp3') : null,
  levelup: USE_AUDIO ? new Audio('audio/levelup.mp3') : null,
  launch: USE_AUDIO ? new Audio('audio/launch.mp3') : null,
  loop: USE_AUDIO ? new Audio('audio/loop-ambient.mp3') : null
};
if (SFX.loop) { SFX.loop.loop = true; SFX.loop.volume = 0.3; }

/* ================== DATA: PREGUNTAS ================= */
// 5 selección múltiple (1-5), 5 emparejamiento (6-10)
const QUESTIONS = [
  { id:1, type:'mc', level:1, context:"Planeta Datos: Tu IA debe aprender a entender frases. ¿Cómo aprenden los LLM?",
    title:"En el planeta de los Datos, los LLM aprenden…",
    options:[ {t:"Leyendo muchísimos textos y ajustando parámetros", correct:true},{t:"Copiando respuestas de otras naves sin leer"},{t:"Usando solo imágenes sin palabras"},{t:"Con magia espacial"} ]},
  { id:2, type:'mc', level:2, context:"Planeta Transformers: Tu nave recibe mensajes largos.",
    title:"¿Qué arquitectura ayuda a entender secuencias de texto largas en LLM?",
    options:[ {t:"Transformers", correct:true},{t:"Semáforos Inteligentes"},{t:"Mapas Estelares"},{t:"Ruedas de Hamster"} ]},
  { id:3, type:'mc', level:3, context:"Planeta Taller: Estás mejorando tu IA poco a poco.",
    title:"El entrenamiento de un LLM es…",
    options:[ {t:"Un proceso iterativo que optimiza miles de millones de parámetros", correct:true},{t:"Un clic y listo"},{t:"Solo cambiar el color de la nave"},{t:"Una carrera de cohetes"} ]},
  { id:4, type:'mc', level:4, context:"Planeta Oficina: Te piden ayuda para escribir y resumir.",
    title:"Un uso real de los LLM es…",
    options:[ {t:"Generación de contenido (artículos, resúmenes)", correct:true},{t:"Hacer pizzas espaciales"},{t:"Inflar asteroides"},{t:"Contar estrellas sin leer"} ]},
  { id:5, type:'mc', level:5, context:"Planeta Ética: Tu equipo quiere que la IA sea justa.",
    title:"Un riesgo importante al usar LLM es…",
    options:[ {t:"Sesgos que lleven a resultados injustos", correct:true},{t:"Demasiadas luces bonitas"},{t:"La nave huele a chocolate"},{t:"Se apagan las estrellas"} ]},
  // Matching
  { id:6, type:'match', level:6, context:"Une cada planeta con su concepto IA correcto.",
    left:[ {id:"L1", t:"Planeta Datos"},{id:"L2", t:"Planeta Taller"},{id:"L3", t:"Planeta Ética"},{id:"L4", t:"Planeta Soporte"},{id:"L5", t:"Planeta Código"} ],
    right:[ {id:"R1", t:"Entrenamiento con muchísimos textos"},{id:"R2", t:"Proceso iterativo (mejora continua)"},{id:"R3", t:"Evitar sesgos y mal uso"},{id:"R4", t:"Atención al cliente inteligente"},{id:"R5", t:"Asistencia en programación"} ],
    pairs:{L1:"R1", L2:"R2", L3:"R3", L4:"R4", L5:"R5"} },
  { id:7, type:'match', level:7, context:"Empareja usos de LLM con ejemplos.",
    left:[ {id:"L1", t:"Generación de contenido"},{id:"L2", t:"Análisis de datos"},{id:"L3", t:"Transparencia"},{id:"L4", t:"Uso malintencionado"},{id:"L5", t:"Colaboración Humano-IA"} ],
    right:[ {id:"R1", t:"Escribir resúmenes y guiones"},{id:"R2", t:"Extraer ideas de textos largos"},{id:"R3", t:"Explicar cómo decide un modelo"},{id:"R4", t:"Riesgo de desinformación"},{id:"R5", t:"Trabajar en equipo con personas"} ],
    pairs:{L1:"R1", L2:"R2", L3:"R3", L4:"R4", L5:"R5"} },
  { id:8, type:'match', level:8, context:"Relación futuro de LLM con enfoque.",
    left:[ {id:"L1", t:"Transformación continua"},{id:"L2", t:"Responsabilidad"},{id:"L3", t:"Sesgos"},{id:"L4", t:"Deepfakes"},{id:"L5", t:"Productividad"} ],
    right:[ {id:"R1", t:"Evolución rápida de capacidades"},{id:"R2", t:"Desarrollo ético y seguro"},{id:"R3", t:"Riesgo de injusticia"},{id:"R4", t:"Suplantación con IA"},{id:"R5", t:"Creatividad aumentada"} ],
    pairs:{L1:"R1", L2:"R2", L3:"R3", L4:"R4", L5:"R5"} },
  { id:9, type:'match', level:9, context:"Vincula herramienta con función.",
    left:[ {id:"L1", t:"Transformers"},{id:"L2", t:"Chatbots"},{id:"L3", t:"Moderación"},{id:"L4", t:"Resumen automático"},{id:"L5", t:"Asistente de código"} ],
    right:[ {id:"R1", t:"Arquitectura para textos"},{id:"R2", t:"Atención al cliente"},{id:"R3", t:"Evitar daños"},{id:"R4", t:"Reducir textos largos"},{id:"R5", t:"Ayuda a programar"} ],
    pairs:{L1:"R1", L2:"R2", L3:"R3", L4:"R4", L5:"R5"} },
  { id:10, type:'match', level:10, context:"Asocia concepto con ejemplo responsable.",
    left:[ {id:"L1", t:"Explicabilidad"},{id:"L2", t:"Datos de entrenamiento"},{id:"L3", t:"Privacidad"},{id:"L4", t:"Evaluación"},{id:"L5", t:"Colaboración"} ],
    right:[ {id:"R1", t:"Entender por qué decide"},{id:"R2", t:"Muchos textos diversos"},{id:"R3", t:"Cuidar información sensible"},{id:"R4", t:"Probar calidad y sesgos"},{id:"R5", t:"Humanos + IA"} ],
    pairs:{L1:"R1", L2:"R2", L3:"R3", L4:"R4", L5:"R5"} }
];

/* ================== STATE & DOM ===================== */
let state = { started:false, current:0, correct:0, placed:0, level:1, startTime:0, interval:null, matches:{} };

const $ = s=>document.querySelector(s);
const $$ = s=>document.querySelectorAll(s);

const screenStart = $('#screenStart');
const screenGame = $('#screenGame');
const modalHow = $('#modalHow');
const modalWin = $('#modalWin');

const qTitle = $('#qTitle');
const qContext = $('#qContext');
const qOptions = $('#qOptions');
const qMatching = $('#qMatching');
const matchingLeft = $('#matchingLeft');
const matchingRight = $('#matchingRight');

const hudLevel = $('#hudLevel');
const hudAccuracy = $('#hudAccuracy');
const hudTimer = $('#hudTimer');
const hudIntel = $('#hudIntel');
const progressFill = $('#progressFill');
const badgePieces = $('#badgePieces');

const shipBlueprint = $('#shipBlueprint');
const pieceTray = $('#pieceTray');
const toggleHints = $('#toggleHints');

/* ================== HELPERS ========================= */
function fmtTime(ms){
  const t = Math.floor(ms/1000); const m = String(Math.floor(t/60)).padStart(2,'0'); const s = String(t%60).padStart(2,'0');
  return `${m}:${s}`;
}
function updateHUD(){
  const total = QUESTIONS.length;
  const acc = state.correct / (state.current) * 100 || 0;
  hudLevel.textContent = `Nivel: ${state.level}`;
  hudAccuracy.textContent = `Acierto: ${Math.round(acc)}%`;
  badgePieces.textContent = `Piezas: ${state.placed}/10`;
  const elapsed = Date.now() - state.startTime; hudTimer.textContent = `Tiempo: ${fmtTime(elapsed)}`;
  const speed = Math.max(0, 1 - (elapsed / (QUESTIONS.length * 25000)));
  const intel = Math.round((acc * 0.6) + (speed * 100 * 0.4));
  hudIntel.textContent = `Inteligencia: ${intel}%`;
  progressFill.style.width = `${(state.current/total)*100}%`;
}
function startTimer(){ state.startTime = Date.now(); state.interval = setInterval(updateHUD, 500); }
function stopTimer(){ clearInterval(state.interval); state.interval=null; updateHUD(); }
function setScreen(id){ $$('.screen').forEach(s=>s.classList.remove('active')); $(id).classList.add('active'); }

/* ============ PREGUNTAS ============================= */
function nextQuestion(){
  if(state.current >= QUESTIONS.length){ stopTimer(); showWin(); return; }
  const q = QUESTIONS[state.current];
  qTitle.textContent = q.title; qContext.textContent = q.context;
  qOptions.innerHTML = ''; qMatching.classList.add('hidden');
  $('#btnNext').disabled = true;

  if(q.type==='mc'){
    const opts = [...q.options].sort(()=>Math.random()-0.5);
    opts.forEach(o=>{
      const el = document.createElement('div'); el.className='option'; el.textContent = o.t; el.tabIndex=0;
      el.addEventListener('click', ()=>{
        if(el.classList.contains('answered')) return;
        el.classList.add('answered');
        if(o.correct){
          state.correct++; state.level = Math.min(10, state.level+1);
          el.classList.add('correct');
          unlockPiece();
          if(SFX.correct) SFX.correct.currentTime=0, SFX.correct.play();
          if(SFX.levelup) SFX.levelup.currentTime=0, SFX.levelup.play();
        } else {
          el.classList.add('wrong');
          if(SFX.wrong) SFX.wrong.currentTime=0, SFX.wrong.play();
        }
        $('#btnNext').disabled = false; state.current++; updateHUD();
      });
      el.addEventListener('mouseenter', ()=>{ if(SFX.hover) SFX.hover.play(); });
      qOptions.appendChild(el);
    });
  } else {
    qMatching.classList.remove('hidden');
    qOptions.innerHTML = '';
    matchingLeft.innerHTML = ''; matchingRight.innerHTML = '';
    state.matches = {};
    const left = [...q.left], right = [...q.right].sort(()=>Math.random()-0.5);
    left.forEach(item=>{
      const chip = document.createElement('div'); chip.className='chip'; chip.textContent=item.t; chip.draggable=true; chip.dataset.id=item.id;
      chip.addEventListener('dragstart', e=>{ chip.classList.add('dragging'); e.dataTransfer.setData('text/plain', item.id); });
      chip.addEventListener('dragend', ()=> chip.classList.remove('dragging'));
      matchingLeft.appendChild(chip);
    });
    right.forEach(item=>{
      const slot = document.createElement('div'); slot.className='slot'; slot.dataset.id=item.id; slot.textContent=item.t;
      slot.addEventListener('dragover', e=>{ e.preventDefault(); slot.classList.add('active'); });
      slot.addEventListener('dragleave', ()=> slot.classList.remove('active'));
      slot.addEventListener('drop', e=>{
        e.preventDefault(); slot.classList.remove('active');
        const leftId = e.dataTransfer.getData('text/plain');
        if(!slot.querySelector('.chip')){
          const chip = [...matchingLeft.querySelectorAll('.chip')].find(c=>c.dataset.id===leftId);
          if(chip){ slot.appendChild(chip); state.matches[leftId]=slot.dataset.id; checkMatchingComplete(q); }
        }
      });
      matchingRight.appendChild(slot);
    });
  }
  updateHUD();
}

function checkMatchingComplete(q){
  const done = Object.keys(state.matches).length === q.left.length;
  if(!done) return;
  let all = true; for(const L in q.pairs){ if(state.matches[L] !== q.pairs[L]) { all=false; break; } }
  if(all){
    state.correct++; state.level = Math.min(10, state.level+1);
    unlockPiece();
    if(SFX.correct) SFX.correct.currentTime=0, SFX.correct.play();
    if(SFX.levelup) SFX.levelup.currentTime=0, SFX.levelup.play();
  } else {
    if(SFX.wrong) SFX.wrong.currentTime=0, SFX.wrong.play();
  }
  $('#btnNext').disabled = false; state.current++; updateHUD();
}

/* ============ PIEZAS & BLUEPRINT ==================== */
function pieceSVG(i){
  const colors = ['#7cf7ff','#ff9cf7','#7aff7a','#ffea7a','#a25bff','#1dd6f2','#ffd36e','#6effda','#ffa2a2','#c3ff8c'];
  const c = colors[i%colors.length];
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'>\
    <rect x='8' y='8' width='64' height='64' rx='12' fill='${c}'/>\
    <path d='M20 50 L40 20 L60 50 Z' fill='rgba(0,0,0,.18)'/>\
  </svg>`;
}

function pieceSrcFor(i){
  if(USE_REAL_PIECES){
    // 🔁 Si tus archivos son .svg o .jpg, cambia la extensión aquí
    return `img/pieces/p${i}.png`;
  }
  return `data:image/svg+xml;utf8,${encodeURIComponent(pieceSVG(i))}`;
}

/** Mejora: resalta el slot correcto mientras arrastras */
function highlightTargetSlot(slotIndex, on){
  const slot = document.querySelector(`.piece-slot[data-slot="${slotIndex}"]`);
  if(slot) slot.classList.toggle('highlight', !!on);
}

function unlockPiece(){
  const idx = state.placed; if(idx>=10) return;

  // Crear pieza
  const p = document.createElement('div'); p.className='piece earned'; p.draggable=true; p.dataset.slot = String(idx);
  const img = document.createElement('img'); img.alt=`Pieza ${idx+1}`; img.src = pieceSrcFor(idx);
  p.appendChild(img);

  // Resalta el slot correcto durante el drag
  p.addEventListener('dragstart', e=>{
    p.classList.add('dragging'); e.dataTransfer.setData('text/plain', p.dataset.slot);
    highlightTargetSlot(p.dataset.slot, true);
  });
  p.addEventListener('dragend', ()=>{
    p.classList.remove('dragging');
    highlightTargetSlot(p.dataset.slot, false);
  });
  pieceTray.appendChild(p);

  // Previsualización (solo visible si activas pistas)
  const targetSlot = document.querySelector(`.piece-slot[data-slot="${idx}"]`);
  if(targetSlot){
    // CSS variable para background-image en modo pistas
    targetSlot.style.setProperty('--preview', `url("${pieceSrcFor(idx)}")`);
  }

  if(SFX.piece) SFX.piece.currentTime=0, SFX.piece.play();

  // Asegurar dropeo
  $$('.piece-slot').forEach(slot=>{
    if(!slot._wired){
      slot._wired = true;
      slot.addEventListener('dragover', e=>{ e.preventDefault(); });
      slot.addEventListener('drop', e=>{
        e.preventDefault();
        const s = e.dataTransfer.getData('text/plain');
        if(slot.dataset.slot === s && !slot.classList.contains('filled')){
          slot.classList.add('filled');
          slot.innerHTML = ''; // podrías dibujar miniatura final aquí
          const piece = [...pieceTray.children].find(x=>x.dataset.slot===s);
          if(piece){ piece.remove(); state.placed++; badgePieces.textContent = `Piezas: ${state.placed}/10`; }
          if(state.placed===10){ setTimeout(launchSequence, 700); }
        } else {
          // Feedback de error
          slot.classList.add('wrong'); setTimeout(()=>slot.classList.remove('wrong'), 300);
          if(SFX.wrong) SFX.wrong.currentTime=0, SFX.wrong.play();
        }
      });
    }
  });
}

/* ============ WIN / RESET / LAUNCH ================== */
function showWin(){
  const acc = Math.round((state.correct/QUESTIONS.length)*100);
  const elapsed = Date.now()-state.startTime;
  const speed = Math.max(0, 1 - (elapsed / (QUESTIONS.length * 25000)));
  const intel = Math.round((acc * 0.6) + (speed * 100 * 0.4));
  $('#statAccuracy').textContent = acc + '%';
  $('#statTime').textContent = fmtTime(elapsed);
  $('#statIntel').textContent = intel + '%';
  modalWin.classList.add('active');
}
function resetGame(){
  state = { started:false, current:0, correct:0, placed:0, level:1, startTime:0, interval:null, matches:{} };
  pieceTray.innerHTML='';
  qOptions.innerHTML=''; matchingLeft.innerHTML=''; matchingRight.innerHTML='';
  $$('.piece-slot').forEach(s=>{ s.classList.remove('filled','highlight','wrong'); s.innerHTML=''; s.style.removeProperty('--preview'); });
  document.body.classList.remove('hints-on');
  toggleHints.checked = false;
  updateHUD(); progressFill.style.width='0%'; badgePieces.textContent='Piezas: 0/10';
}
function launchSequence(){
  const thrust = document.createElement('div'); thrust.className='thrust'; shipBlueprint.appendChild(thrust);
  shipBlueprint.style.animation = 'shake .45s ease-in-out 6';
  if(SFX.launch) SFX.launch.currentTime=0, SFX.launch.play();
  setTimeout(()=>{ showWin(); }, 1400);
}

/* ================== EVENTS ========================== */
$('#btnStart').addEventListener('click', ()=>{
  setScreen('#screenGame'); resetGame(); state.started=true; startTimer(); nextQuestion();
  if(SFX.loop) SFX.loop.play();
});
$('#btnHow').addEventListener('click', ()=> modalHow.classList.add('active'));
$('#btnHowClose').addEventListener('click', ()=> modalHow.classList.remove('active'));
$('#btnNext').addEventListener('click', ()=> nextQuestion());
$('#btnReplay').addEventListener('click', ()=>{ modalWin.classList.remove('active'); setScreen('#screenStart'); });

// Accesibilidad: Enter para avanzar
document.addEventListener('keydown', (e)=>{ if(e.key==='Enter' && !$('#btnNext').disabled && screenGame.classList.contains('active')) nextQuestion(); });

// Mostrar/ocultar pistas
toggleHints.addEventListener('change', ()=>{
  document.body.classList.toggle('hints-on', toggleHints.checked);
});
