(function(){
  'use strict';
  // Horario (0 = domingo). Hora de El Salvador (UTC-6, sin cambio de hora).
  var HOURS={0:[12,22],1:[12,21],2:[12,21],3:[12,21],4:[12,21],5:[12,22],6:[12,22]};
  var DAYS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

  function nowSV(){
    var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/El_Salvador',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());
    var o={};p.forEach(function(x){o[x.type]=x.value});
    var wd={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[o.weekday];
    return {d:wd,m:(parseInt(o.hour,10)%24)*60+parseInt(o.minute,10)};
  }
  function fmt(h){var s=h>=12?'p. m.':'a. m.';return ((h+11)%12+1)+':00 '+s}

  function updateStatus(){
    var n=nowSV(),h=HOURS[n.d],open=n.m>=h[0]*60&&n.m<h[1]*60;
    var st=document.getElementById('status'),tx=document.getElementById('status-text'),hn=document.getElementById('hours-now');
    var msg;
    if(open){
      var left=h[1]*60-n.m;
      msg='Abierto ahora · cierra a las '+fmt(h[1]);
      if(left<=60)msg+=' (en '+left+' min)';
    }else{
      var d=n.d,next=n.m<h[0]*60?n.d:(n.d+1)%7;
      var when=next===n.d?'hoy':(next===(n.d+1)%7?'mañana':'el '+DAYS[next]);
      msg='Cerrado · abre '+when+' a las '+fmt(HOURS[next][0]);
    }
    tx.textContent=msg;
    st.classList.toggle('open',open);st.classList.toggle('closed',!open);
    if(hn)hn.textContent=msg;
    document.querySelectorAll('#hours-table tr').forEach(function(tr){tr.classList.toggle('today',+tr.dataset.d===n.d)});
  }
  updateStatus();setInterval(updateStatus,60000);

  // Cabecera con fondo al hacer scroll + menú móvil
  var hd=document.querySelector('.site-header'),bg=document.querySelector('.burger'),nav=document.getElementById('nav');
  function onScroll(){hd.classList.toggle('scrolled',window.scrollY>40)}
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  bg.addEventListener('click',function(){var o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o)});
  nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');bg.setAttribute('aria-expanded','false')}});

  // Pestañas del menú (accesibles con teclado)
  var tabs=[].slice.call(document.querySelectorAll('.tabs [role=tab]')),panels=[].slice.call(document.querySelectorAll('.panel'));
  function show(btn,focus){
    tabs.forEach(function(t){t.setAttribute('aria-selected',t===btn)});
    panels.forEach(function(p){var on=p.id===btn.getAttribute('aria-controls');p.hidden=!on;p.classList.toggle('active',on);
      if(on)p.querySelectorAll('.reveal').forEach(function(r){r.classList.add('in')})});
    btn.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
    if(focus)btn.focus();
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){show(t)});
    t.addEventListener('keydown',function(e){
      var k={ArrowRight:1,ArrowLeft:-1}[e.key];
      if(k){e.preventDefault();show(tabs[(i+k+tabs.length)%tabs.length],true)}
    });
  });

  // Aparición suave al hacer scroll
  var items=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    items.forEach(function(el){io.observe(el)});
  }else{items.forEach(function(el){el.classList.add('in')})}
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
})();
