/* Alveris – apparitions sobres au défilement et compteurs (respecte prefers-reduced-motion) */
(function(){
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  var css = '.rv{opacity:0;transform:translateY(16px);transition:opacity .9s cubic-bezier(.2,.6,.2,1),transform .9s cubic-bezier(.2,.6,.2,1);will-change:opacity,transform}'
          + '.rv.in{opacity:1;transform:none}'
          + '.rv-d1{transition-delay:.08s}.rv-d2{transition-delay:.16s}.rv-d3{transition-delay:.24s}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function setup(){
    var sel = 'section.section > *:not(script):not(style), .stats-band .stat-block, .actu-row, .actu-item, .news-card, .case-card, .presse-card, .sector-cta-bar > *, .faq-item, .rc-card';
    var els = document.querySelectorAll(sel);
    var vh = window.innerHeight || 800;
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, {rootMargin:'0px 0px -8% 0px', threshold:0.05});
    var k = 0;
    Array.prototype.forEach.call(els, function(el){
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.9) return;            /* déjà visible : pas d'effet, pas de clignotement */
      el.classList.add('rv');
      var d = k % 3; if (d) el.classList.add('rv-d' + d); k++;
      io.observe(el);
    });

    /* compteurs de la bande de chiffres */
    var nums = document.querySelectorAll('.stat-n');
    if (!nums.length) return;
    var io2 = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        io2.unobserve(en.target);
        var el = en.target, txt = el.textContent.trim();
        var m = txt.match(/^([^0-9]*)([0-9][0-9\s\u202f.,]*)(.*)$/);
        if (!m) return;
        var target = parseFloat(m[2].replace(/[\s\u202f]/g,'').replace(',','.'));
        if (isNaN(target)) return;
        var pre = m[1], suf = m[3], dec = (m[2].indexOf(',')>-1||m[2].indexOf('.')>-1) ? 1 : 0;
        var t0 = null, dur = 1400;
        function step(ts){
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur); p = 1 - Math.pow(1 - p, 3);
          var v = target * p;
          el.textContent = pre + (dec ? v.toFixed(1).replace('.',',') : Math.round(v)) + suf;
          if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
        }
        requestAnimationFrame(step);
      });
    }, {threshold:0.4});
    Array.prototype.forEach.call(nums, function(n){ io2.observe(n); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
