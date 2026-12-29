/* yourownspace themes: romantic all year, new year edition on 1 January 2027 only.
   Uses the visitor's own local date and time. Preview with ?theme=romantic or ?theme=newyear */
(function(){
 'use strict';
 var FROM = new Date(2027,0,1,0,0,0).getTime();
 var TO = new Date(2027,0,2,0,0,0).getTime();
 var query = /[?&]theme=(romantic|newyear)/.exec(location.search);
 var forced = query ? query[1] : null, current = '';
 function apply(){
  var t = window.YOS_NOW ? window.YOS_NOW() : Date.now();   /* the new year test modes supply their own clock */
  var name = forced || (t >= FROM && t < TO ? 'newyear' : 'romantic');
  if (name === current) return;
  current = name;
  var root = document.documentElement;
  root.classList.remove('yos-theme-romantic', 'yos-theme-newyear');
  root.classList.add('yos-theme-' + name);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = name === 'newyear' ? '#24101a' : '#fbf5ee';
 }
 window.YOS_THEME = { force: function(name){ forced = name; apply(); } };
 apply();
 setInterval(apply, 250);
 document.addEventListener('visibilitychange', apply);
})();
