/* C10 shared behaviour: word split, reveal on scroll, parallax */
(function(){
  document.documentElement.classList.add('js');
  // split headings into words for the mask reveal
  document.querySelectorAll('[data-split]').forEach(function(el){
    var i=0;
    el.innerHTML=el.textContent.trim().split(/\s+/).map(function(t){
      return '<span class="w"><span style="--i:'+(i++)+'">'+t+'</span></span>';
    }).join(' ');
    el.classList.add('rv');
  });
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
  },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
  // gentle parallax on images
  var px=[].slice.call(document.querySelectorAll('[data-speed]'));
  if(px.length&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    var t=false;
    function run(){t=false;var h=innerHeight;px.forEach(function(el){
      var r=el.parentElement.getBoundingClientRect();if(r.bottom<-200||r.top>h+200)return;
      el.style.transform='translate3d(0,'+((r.top+r.height/2-h/2)*parseFloat(el.dataset.speed)).toFixed(1)+'px,0)'});}
    addEventListener('scroll',function(){if(!t){t=true;requestAnimationFrame(run)}},{passive:true});
    addEventListener('resize',run);run();
  }
})();
