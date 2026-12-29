/* New Year 2027. Shows only from 31 December 23:00 to the end of 1 January (visitor's device time).
   Order: countdown and wish, then your message, then the passcode, then the decorated website. */
(function(){
 'use strict';
 /* YOUR HAPPY NEW YEAR MESSAGE - change the text between the quotes. */
 var LETTER = "Sana sa3ida Raouaa. Nchallah 2027 tkoun 3am zwin, fih sse7a, l-fer7a o bzaf dyal d7ik.";

 var MIDNIGHT = new Date(2027,0,1,0,0,0).getTime();
 var START = MIDNIGHT - 3600000;                       /* one hour before */
 var END = new Date(2027,0,2,0,0,0).getTime();         /* 24 hours after */
 var preview = /[?&]newyear=preview/.test(location.search);
 var offset = preview ? MIDNIGHT - 15000 - Date.now() : 0;
 function now(){ return Date.now() + offset; }
 if (now() >= END) return;

 var colors = ['#c2954b','#c98291','#b4546c','#e8a0ad','#d9b36c'];
 var memory = {};
 function get(store, key){ try { var v = window[store].getItem(key); if (v !== null) return v; } catch(_) {} return memory[key] || ''; }
 function set(store, key, value){ memory[key] = value; try { window[store].setItem(key, value); } catch(_) {} }
 function make(tag, cls, parent, text){ var el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; if (parent) parent.appendChild(el); return el; }

 var decorated = false, intro = null, clock = null, fire = 0;

 /* Romantic decorations: lights, falling hearts and petals. They never block taps. */
 function decorate(){
  if (decorated) return; decorated = true;
  var box = make('div','',document.body); box.id = 'ny-deco'; box.setAttribute('aria-hidden','true');
  var lights = make('div','ny-garland',box);
  for (var i = 0; i < 22; i++) make('span','ny-bulb',lights).style.animationDelay = (i % 4) * .35 + 's';
  for (var j = 0; j < 30; j++) { var heart = j % 2 === 0, c = make('span', heart ? 'ny-fall ny-heart' : 'ny-fall ny-petal', box, heart ? '♥' : '');
   c.style.left = Math.random() * 100 + '%'; c.style[heart ? 'color' : 'background'] = colors[j % colors.length];
   c.style.animationDuration = 9 + Math.random() * 9 + 's'; c.style.animationDelay = -Math.random() * 18 + 's';
   if (heart) c.style.fontSize = 10 + Math.random() * 12 + 'px'; }
  make('span','ny-badge',box,'♥ 2027 ♥');
 }

 function fireworks(holder){
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var canvas = make('canvas','ny-sky',holder), ctx = canvas.getContext('2d'), sparks = [], until = performance.now() + 8000, next = 0;
  canvas.setAttribute('aria-hidden','true'); canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  function draw(t){
   ctx.clearRect(0,0,canvas.width,canvas.height);
   if (t < until && t > next) { next = t + 450; var x = canvas.width * (.15 + Math.random() * .7), y = canvas.height * (.1 + Math.random() * .3), color = colors[Math.floor(Math.random() * colors.length)];
    for (var i = 0; i < 50; i++) { var a = Math.PI * 2 * i / 50, s = 1 + Math.random() * 3; sparks.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,color:color}); } }
   sparks = sparks.filter(function(p){ p.x += p.vx; p.y += p.vy; p.vx *= .98; p.vy = p.vy * .98 + .04; p.life -= .014;
    if (p.life <= 0) return false; ctx.globalAlpha = p.life; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x,p.y,2.2,0,7); ctx.fill(); return true; });
   if (canvas.isConnected && (t < until || sparks.length)) fire = requestAnimationFrame(draw); else canvas.remove();
  }
  fire = requestAnimationFrame(draw);
 }

 /* Screen 1: countdown (before midnight) and the wish */
 function open(){
  intro = make('div','',document.body); intro.id = 'ny-intro'; intro.setAttribute('role','dialog'); intro.setAttribute('aria-modal','true'); intro.setAttribute('aria-label','New Year 2027');
  var card = make('div','ny-card',intro), counting = now() < MIDNIGHT;
  make('div','ny-mark',card,'♥');
  make('h2','',card, counting ? 'Countdown to 2027' : 'Welcome to 2027');
  if (counting) { clock = make('p','ny-clock',card); clock.setAttribute('role','timer'); }
  make('p','',card,'Ktbi chi omniya l 2027.');
  var input = make('input','',card); input.maxLength = 160; input.placeholder = 'My wish for 2027…'; input.setAttribute('aria-label','Your wish for 2027');
  var seal = make('button','ny-btn',card,'SEAL MY WISH ✦'); seal.type = 'button';
  var status = make('p','ny-note',card); status.setAttribute('role','status');
  function save(){
   var value = input.value.trim(); if (!value) return;
   set('localStorage','yos_wish_2027',value); input.value = ''; status.textContent = 'Your wish is sealed ♥';
   if (now() >= MIDNIGHT) message();
  }
  seal.addEventListener('click',save);
  input.addEventListener('keydown',function(e){ if (e.key === 'Enter') save(); });
  if (!counting) { var skip = make('button','ny-link',card,'Continue'); skip.type = 'button'; skip.addEventListener('click',function(){ save(); if (intro.dataset.step !== 'message') message(); }); }
  intro.ny_save = save;
 }

 /* Screen 2: the Happy New Year message, then on to the passcode */
 function message(){
  intro.ny_save = null; intro.dataset.step = 'message'; intro.textContent = ''; clock = null;
  decorate();
  var card = make('div','ny-card',intro);
  make('div','ny-mark',card,'♥');
  make('h2','',card,'Happy New Year 2027 ✨');
  make('p','ny-letter',card,LETTER);
  var wish = get('localStorage','yos_wish_2027');
  if (wish) { make('p','ny-note',card,'Your wish:'); make('p','ny-wish',card,wish); }
  var go = make('button','ny-btn',card,'OPEN OUR SPACE ♥'); go.type = 'button';
  go.addEventListener('click',function(){
   set('sessionStorage','yos_ny_done','1'); cancelAnimationFrame(fire); intro.remove(); intro = null;
   var code = document.getElementById('yos-gate-code'); if (code && document.body.classList.contains('yos-locked')) code.focus();
  });
  fireworks(intro);
 }

 var done = false;
 function tick(){
  var t = now();
  if (t >= END) { clearInterval(timer); if (intro) intro.remove(); var box = document.getElementById('ny-deco'); if (box) box.remove(); return; }
  if (t < START) return;
  if (!intro && !done) {
   if (t >= MIDNIGHT && get('sessionStorage','yos_ny_done')) { decorate(); done = true; return; }
   done = true; open();
  }
  if (t >= MIDNIGHT) {
   decorate();
   if (intro && clock) { if (intro.ny_save) intro.ny_save(); if (intro.dataset.step !== 'message') message(); }
  } else if (clock) {
   var s = Math.ceil((MIDNIGHT - t) / 1000);
   clock.textContent = String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0');
  }
 }
 var timer = setInterval(tick, 250); tick();
})();
