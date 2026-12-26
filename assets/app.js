(function(){
  // reveal on scroll
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});

  // timeline playhead follows scroll
  var ph=document.getElementById('ph'),phT=document.getElementById('phT');
  function scrub(){
    var max=document.documentElement.scrollHeight-innerHeight, p=max>0?scrollY/max:0;
    ph.style.left=(9+p*86)+'%';
    var s=Math.round(p*720),m=Math.floor(s/60),ss=s%60,f=Math.round((p*720*30)%30);
    phT.textContent='0'+m%10+':'+String(ss).padStart(2,'0')+':'+String(f).padStart(2,'0');
  }
  addEventListener('scroll',scrub,{passive:true});scrub();

  // youtube modal
  var modal=document.getElementById('modal'),mbody=document.getElementById('mbody'),moved=false;
  function openYT(id){mbody.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';modal.classList.add('open');}
  function closeYT(){modal.classList.remove('open');mbody.innerHTML='';}
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-yt]'); if(t&&!moved){e.preventDefault();openYT(t.dataset.yt);}
  });
  document.getElementById('mx').onclick=closeYT;
  modal.addEventListener('click',function(e){if(e.target===modal)closeYT()});
  addEventListener('keydown',function(e){if(e.key==='Escape')closeYT()});

  // longform slider
  var tr=document.getElementById('lf'),pb=document.getElementById('pb'),cnt=document.getElementById('cnt');
  function vis(){return [].slice.call(tr.querySelectorAll('.sl')).filter(function(s){return !s.classList.contains('hide')})}
  function upd(){
    var v=vis(),n=v.length,max=tr.scrollWidth-tr.clientWidth,p=max>0?tr.scrollLeft/max:0;
    var i=Math.min(n,Math.round(p*(n-1))+1);
    pb.style.width=(100/Math.max(n,1))+'%';pb.style.left=(p*(100-100/Math.max(n,1)))+'%';
    cnt.textContent=String(i).padStart(2,'0')+' / '+String(n).padStart(2,'0')+' · drag or swipe to browse';
  }
  tr.addEventListener('scroll',upd,{passive:true});
  function step(d){var c=vis()[0];var w=c?c.getBoundingClientRect().width+20:500;tr.scrollBy({left:d*w,behavior:'smooth'})}
  document.getElementById('prev').onclick=function(){step(-1)};
  document.getElementById('next').onclick=function(){step(1)};
  // mouse drag (desktop)
  var down=false,sx=0,sl=0;
  tr.addEventListener('mousedown',function(e){down=true;moved=false;sx=e.pageX;sl=tr.scrollLeft;});
  addEventListener('mousemove',function(e){if(!down)return;var dx=e.pageX-sx;if(Math.abs(dx)>5){moved=true;tr.classList.add('drag');}tr.scrollLeft=sl-dx;});
  addEventListener('mouseup',function(){if(!down)return;down=false;tr.classList.remove('drag');setTimeout(function(){moved=false},50);});
  // filters
  document.querySelectorAll('.filters').forEach(function(fl){
    fl.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      fl.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
      var f=b.dataset.f;
      tr.querySelectorAll('.sl').forEach(function(s){s.classList.toggle('hide',f!=='all'&&s.dataset.c!==f)});
      tr.scrollLeft=0;upd();
    });
  });
  upd();addEventListener('resize',upd);

  // short-form slider
  var sf=document.getElementById('sf'),spb=document.getElementById('spb'),scnt=document.getElementById('scnt');
  var cards=[].slice.call(sf.querySelectorAll('.card'));
  function supd(){
    var n=cards.length,max=sf.scrollWidth-sf.clientWidth,p=max>0?sf.scrollLeft/max:0,i=Math.min(n,Math.round(p*(n-1))+1);
    spb.style.width=(100/n)+'%';spb.style.left=(p*(100-100/n))+'%';
    scnt.textContent=String(i).padStart(2,'0')+' / '+String(n).padStart(2,'0')+' · drag or swipe to browse';
  }
  sf.addEventListener('scroll',supd,{passive:true});supd();addEventListener('resize',supd);
  function sstep(d){var w=cards[0].getBoundingClientRect().width+20;sf.scrollBy({left:d*w*2,behavior:'smooth'})}
  document.getElementById('sprev').onclick=function(){sstep(-1)};
  document.getElementById('snext').onclick=function(){sstep(1)};
  var sdown=false,ssx=0,ssl=0,smoved=false;
  sf.addEventListener('mousedown',function(e){if(e.target.closest('.snd'))return;sdown=true;smoved=false;ssx=e.pageX;ssl=sf.scrollLeft;});
  addEventListener('mousemove',function(e){if(!sdown)return;var dx=e.pageX-ssx;if(Math.abs(dx)>5){smoved=true;sf.classList.add('drag');}sf.scrollLeft=ssl-dx;});
  addEventListener('mouseup',function(){if(!sdown)return;sdown=false;sf.classList.remove('drag');setTimeout(function(){smoved=false},50);});

  // short-form video: muted preview on hover/scroll, tap for sound
  var hover=matchMedia('(hover:hover)').matches,loud=null;
  function V(c){return c.querySelector('video')}
  function load(v){if(!v.getAttribute('src'))v.src=v.dataset.src;}
  function play(c){var v=V(c);load(v);v.play().catch(function(){});c.classList.add('playing');}
  function stop(c){var v=V(c);v.pause();c.classList.remove('playing');if(loud===c)mute(c);}
  function mute(c){V(c).muted=true;c.classList.remove('sound');if(loud===c)loud=null;}
  function unmute(c){if(loud&&loud!==c)stop(loud);var v=V(c);v.muted=false;c.classList.add('sound');loud=c;play(c);}
  document.querySelectorAll('.card.vc').forEach(function(c){
    var v=V(c),bar=c.querySelector('.bar i');
    v.addEventListener('timeupdate',function(){if(v.duration)bar.style.width=(v.currentTime/v.duration*100)+'%';});
    c.querySelector('.snd').addEventListener('click',function(e){e.stopPropagation();c.classList.contains('sound')?mute(c):unmute(c);});
    c.querySelector('.th').addEventListener('click',function(){
      if(smoved)return;
      if(c.classList.contains('sound')&&!v.paused){stop(c);}
      else unmute(c);
    });
    if(hover){
      c.addEventListener('mouseenter',function(){if(!c.classList.contains('playing'))play(c);});
      c.addEventListener('mouseleave',function(){if(loud!==c)stop(c);});
    }
  });
  // pause anything that scrolls out of view; on touch, autoplay muted when in view
  var vo=new IntersectionObserver(function(es){es.forEach(function(e){
    var c=e.target;
    if(e.intersectionRatio<.35){if(c.classList.contains('playing'))stop(c);}
    else if(!hover&&e.intersectionRatio>.75&&!c.classList.contains('playing')&&!loud)play(c);
  })},{threshold:[0,.35,.75,1]});
  document.querySelectorAll('.card.vc').forEach(function(c){vo.observe(c)});

  // before/after compare
  var cmp=document.getElementById('cmp'),drag=false;
  function setX(x){var r=cmp.getBoundingClientRect();var p=Math.max(2,Math.min(98,(x-r.left)/r.width*100));cmp.style.setProperty('--x',p+'%');}
  cmp.addEventListener('pointerdown',function(e){drag=true;setX(e.clientX);cmp.setPointerCapture(e.pointerId)});
  cmp.addEventListener('pointermove',function(e){if(drag)setX(e.clientX)});
  cmp.addEventListener('pointerup',function(){drag=false});
  cmp.addEventListener('pointercancel',function(){drag=false});
})();
