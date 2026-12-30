/* yourownspace - floating hearts (all year) and new year 2027
   31 Dec 23:00  countdown + wish
   1 Jan 00:00   message, then "open ouR space" leads to the usual access gate
   2 Jan 00:00   the countdown and message are over; themes are handled by theme.js
   Times are the visitor's own device time.
   Test: ?newyear=preview (15 second countdown)  or  ?newyear=message */
(function(){
 'use strict';

 var HEARTS_ALL_YEAR = true;   /* set to false to show hearts only from 31 Dec 23:00 to 2 Jan */

 var LETTER = 'happy new yeaR, Raouaa! i hope this yeaR fills you with happiness, love, and success. i hope i get to update this eveRy yeaR of my life. love you, and especially, i hope you have fun and make beautiful memoRies. ❤️';
 var NAMES = ['Raouaa', 'youness'];

 var START = new Date(2026,11,31,23,0,0).getTime();
 var MIDNIGHT = new Date(2027,0,1,0,0,0).getTime();
 var END = new Date(2027,0,2,0,0,0).getTime();

 var query = /[?&]newyear=(preview|message)/.exec(location.search);
 var mode = query ? query[1] : (window.NY_PREVIEW_DEFAULT || '');
 var SPARKS = ['var(--heart-1)', 'var(--heart-2)', 'var(--heart-3)'];
 var INTERACTIVE = 'a,button,input,textarea,select,label,audio,summary,[role="button"],[contenteditable="true"]';
 /* the preview always animates, so the hearts can be tested on any device */
 var calm = !window.NY_PREVIEW && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

 var offset = 0, pausedAt = null, ticker = 0, spawner = 0;
 var intro = null, layer = null, stage = '', clicks = 0, pressed = null;
 var memory = {}, timeouts = [];

 function now(){ return pausedAt !== null ? pausedAt : Date.now() + offset; }
 function key(name){ return 'yos_ny_' + name + (mode ? '_preview' : ''); }
 function read(store, name){ try { var v = window[store].getItem(key(name)); if (v !== null) return v; } catch(_) {} return memory[key(name)] || ''; }
 function write(store, name, value){ memory[key(name)] = value; try { window[store].setItem(key(name), value); } catch(_) {} }
 function forget(store, name){ delete memory[key(name)]; try { window[store].removeItem(key(name)); } catch(_) {} }
 function make(tag, cls, parent, text){ var el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; if (parent) parent.appendChild(el); return el; }
 function later(fn, ms){ timeouts.push(setTimeout(fn, ms)); }
 function behind(inert){ ['yos-access-gate','home'].forEach(function(id){ var el = document.getElementById(id); if (el) el.inert = inert; }); }

 /* ---------- floating hearts (same motion as the reference site) ---------- */
 function createHeart(){
  if (!layer || pausedAt !== null || document.hidden) return;
  var heart = make('span', 'ny-heart ny-c' + Math.floor(Math.random() * 3), layer, '♥\uFE0E');
  heart.style.left = Math.random() * 100 + 'vw';
  heart.style.fontSize = Math.random() * 15 + 15 + 'px';
  if (calm) { heart.style.left = 4 + Math.random() * 88 + 'vw'; heart.style.top = 8 + Math.random() * 80 + 'vh'; }
  else {
   heart.style.animationDuration = Math.random() * 4 + 5 + 's';
   heart.addEventListener('animationend', function(){ heart.remove(); });
  }
 }

 function startHearts(){
  if (layer) return;
  layer = make('div', '', document.body); layer.id = 'ny-hearts'; if (calm) layer.className = 'ny-calm'; layer.setAttribute('aria-hidden', 'true');
  make('span', 'ny-badge', layer, '2027 ♥');
  if (calm) { for (var i = 0; i < 6; i++) createHeart(); }
  else spawner = setInterval(createHeart, 400);
 }

 /* Hearts never capture the pointer, so buttons, links and fields always work.
    A tap on anything that is not a control is checked against the hearts' positions. */
 function heartAt(x, y){
  var hearts = layer ? layer.querySelectorAll('.ny-heart') : [];
  for (var i = hearts.length - 1; i >= 0; i--) {
   var r = hearts[i].getBoundingClientRect(), reach = Math.max(r.width, r.height) / 2 + 9;
   if (Math.abs(x - (r.left + r.width / 2)) <= reach && Math.abs(y - (r.top + r.height / 2)) <= reach) return hearts[i];
  }
  return null;
 }
 function onDown(e){
  pressed = null;
  if (pausedAt !== null || e.button > 0 || (e.target.closest && e.target.closest(INTERACTIVE))) return;
  var heart = heartAt(e.clientX, e.clientY);
  if (heart) pressed = {heart: heart, x: e.clientX, y: e.clientY};
 }
 function onUp(e){
  var p = pressed; pressed = null;
  if (!p || !p.heart.isConnected || Math.abs(e.clientX - p.x) + Math.abs(e.clientY - p.y) > 12) return;
  pop(p.heart, e.clientX, e.clientY);
 }
 function effect(cls, x, y, text){
  var el = make('span', cls, layer, text); el.style.left = x + 'px'; el.style.top = y + 'px';
  later(function(){ el.remove(); }, 1300);
  return el;
 }
 function pop(heart, x, y){
  var size = heart.style.fontSize, shade = heart.className.slice(-4);
  heart.remove();
  effect('ny-name', x, y, NAMES[clicks++ % NAMES.length]);
  if (calm) { later(createHeart, 1500); return; }
  effect('ny-burst ' + shade, x, y, '♥\uFE0E').style.fontSize = size;
  for (var i = 0; i < 6; i++) {
   var dot = effect('ny-particle', x, y), angle = Math.PI * 2 * i / 6;
   dot.style.background = SPARKS[i % SPARKS.length];
   dot.style.setProperty('--dx', Math.cos(angle) * 28 + 'px');
   dot.style.setProperty('--dy', Math.sin(angle) * 28 + 'px');
  }
 }

 /* ---------- countdown, wish and message ---------- */
 function openIntro(){
  intro = make('div', '', document.body); intro.id = 'ny-intro';
  intro.setAttribute('role', 'dialog'); intro.setAttribute('aria-modal', 'true'); intro.setAttribute('aria-label', 'new yeaR 2027');
  behind(true);
 }

 function wishField(card){
  var box = make('div', 'ny-wishbox', card);
  var label = make('label', '', box, 'wRite youR wish foR 2027'); label.htmlFor = 'ny-wish-input';
  var row = make('div', 'ny-row', box);
  var input = make('input', '', row); input.id = 'ny-wish-input'; input.maxLength = 160; input.placeholder = 'i wish…';
  var save = make('button', 'ny-btn ny-soft', row, 'save'); save.type = 'button';
  var status = make('p', 'ny-note', box); status.setAttribute('role', 'status');
  if (read('localStorage', 'wish')) status.textContent = 'a wish is alReady saved. saving again Replaces it.';
  function keep(){
   var value = input.value.trim(); if (!value) return;
   write('localStorage', 'wish', value); input.value = ''; status.textContent = 'youR wish is saved ♥';
  }
  save.addEventListener('click', keep);
  input.addEventListener('keydown', function(e){ if (e.key === 'Enter') keep(); });
  intro.keepWish = keep;
 }

 function showCountdown(){
  stage = 'countdown'; openIntro();
  var card = make('div', 'ny-card', intro);
  make('p', 'ny-kicker', card, 'almost 2027');
  make('h2', '', card, 'counting down with you');
  var clock = make('div', 'ny-clock', card); clock.setAttribute('role', 'timer');
  ['minutes', 'seconds'].forEach(function(unit){
   var tile = make('div', '', clock); make('strong', '', tile, '00').id = 'ny-' + unit; make('span', '', tile, unit);
  });
  make('i', '', make('div', 'ny-progress', card)).id = 'ny-bar';
  wishField(card);
 }

 function showMessage(){
  stage = 'message';
  if (!intro) openIntro(); else { if (intro.keepWish) intro.keepWish(); intro.textContent = ''; intro.keepWish = null; }
  var card = make('div', 'ny-card ny-reveal', intro);
  make('p', 'ny-kicker', card, '1 januaRy 2027');
  make('p', 'ny-letter', card, LETTER);
  var wish = read('localStorage', 'wish');
  if (wish) { make('p', 'ny-note', card, 'youR wish'); make('p', 'ny-wish', card, wish); }
  else wishField(card);
  var go = make('button', 'ny-btn', card, 'open ouR space'); go.type = 'button';
  go.addEventListener('click', enter);
 }

 function enter(){
  if (intro.keepWish) intro.keepWish();
  write('sessionStorage', 'entered', '1');
  intro.remove(); intro = null; stage = 'site'; behind(false);
  var code = document.getElementById('yos-gate-code');
  if (code && document.body.classList.contains('yos-locked')) code.focus();
 }

 /* ---------- clock ---------- */
 function tick(){
  var t = now();
  if (HEARTS_ALL_YEAR || (t >= START && t < END)) startHearts(); else stopHearts();
  if (t >= END) { if (intro) { intro.remove(); intro = null; behind(false); } stage = ''; return; }
  if (t < START) return;
  if (t < MIDNIGHT) {
   if (!stage) showCountdown();
   if (stage === 'countdown') {
    var left = Math.ceil((MIDNIGHT - t) / 1000);
    document.getElementById('ny-minutes').textContent = String(Math.floor(left / 60)).padStart(2, '0');
    document.getElementById('ny-seconds').textContent = String(left % 60).padStart(2, '0');
    document.getElementById('ny-bar').style.width = Math.min(100, (t - START) / 36000) + '%';
   }
  } else if (stage === 'countdown') showMessage();
  else if (!stage) { if (read('sessionStorage', 'entered')) stage = 'site'; else showMessage(); }
 }

 function stopHearts(){
  clearInterval(spawner); if (layer) layer.remove(); layer = null;
 }

 function stop(){
  clearInterval(ticker); timeouts.forEach(clearTimeout); timeouts = []; stopHearts();
  if (intro) intro.remove();
  intro = pressed = null; stage = ''; behind(false);
  document.documentElement.classList.remove('ny-paused');
  document.removeEventListener('pointerdown', onDown, true);
  document.removeEventListener('pointerup', onUp, true);
 }

 function start(){
  stop(); clicks = 0; pausedAt = null; offset = 0;
  if (mode === 'preview') offset = MIDNIGHT - 15000 - Date.now();
  if (mode === 'message') offset = MIDNIGHT + 1000 - Date.now();
  document.addEventListener('pointerdown', onDown, true);
  document.addEventListener('pointerup', onUp, true);
  ticker = setInterval(tick, 200); tick();
 }

 /* ---------- preview-only controls ---------- */
 function controls(){
  var bar = make('div', '', document.body); bar.id = 'ny-controls';
  function button(text, fn){ var b = make('button', '', bar, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function restart(next){
   mode = next; theme(null);
   forget('sessionStorage', 'entered'); forget('localStorage', 'wish');
   try { sessionStorage.removeItem('yos-site-unlocked'); } catch(_) {}
   var gate = document.getElementById('yos-access-gate');
   if (gate) { gate.hidden = false; document.body.classList.add('yos-locked'); }
   window.scrollTo(0, 0); pause.textContent = 'pause'; start();
  }
  function theme(name){ if (window.YOS_THEME) window.YOS_THEME.force(name); }
  button('Romantic', function(){ theme('romantic'); });
  button('new yeaR', function(){ theme('newyear'); });
  button('RestaRt', function(){ restart('preview'); });
  button('message', function(){ restart('message'); });
  var pause = button('pause', function(){
   if (pausedAt === null) pausedAt = now(); else { offset = pausedAt - Date.now(); pausedAt = null; }
   document.documentElement.classList.toggle('ny-paused', pausedAt !== null);
   pause.textContent = pausedAt === null ? 'pause' : 'Resume';
  });
 }

 window.YOS_NOW = now;
 if (mode || window.NY_PREVIEW) controls();
 start();
})();
