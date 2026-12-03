// Shared by homepage versions: live blog feed + PostHog.
(function(){
  var list=document.getElementById('posts');
  if(list) fetch('https://blog.chaitanyashahare.com/index.xml').then(function(r){return r.text()}).then(function(x){
    var items=[].slice.call(new DOMParser().parseFromString(x,'application/xml').querySelectorAll('item'),0,4);
    if(items.length<4) return;
    var esc=function(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    list.innerHTML=items.map(function(i){
      var d=new Date(i.querySelector('pubDate').textContent).toLocaleDateString('en-US',{month:'short',year:'numeric'});
      return '<li><a href="'+esc(i.querySelector('link').textContent)+'"><time>'+d+'</time><span class="t">'+esc(i.querySelector('title').textContent)+'</span><span class="ar">→</span></a></li>';
    }).join('');
  }).catch(function(){});
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],o="init capture register identify reset get_distinct_id opt_in_capturing opt_out_capturing".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  posthog.init("phc_wKiSc4RYHcLmq46VWmUdiaGoZJfYGLhtRUCRTDrdFtag",{api_host:"https://us.i.posthog.com",person_profiles:"identified_only",defaults:"2025-05-24"});
  [].forEach.call(document.querySelectorAll('form[data-track]'),function(f){f.addEventListener('submit',function(){posthog.capture('newsletter_submit',{where:f.dataset.track,page:location.pathname})})});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&a.hostname&&a.hostname!==location.hostname)posthog.capture('outbound_click',{url:a.href,host:a.hostname,text:(a.innerText||'').trim().slice(0,80)})});
})();
