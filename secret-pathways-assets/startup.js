/* Non-critical artwork and audio start only after a real scene frame or usable fallback. */
(() => {
  let ready=false,failed=false;
  const watchdog=setTimeout(()=>fail("Startup deadline exceeded"),18000);
  function fail(reason){
    if(ready)return;failed=true;
    document.documentElement.classList.add("no-webgl");document.body.classList.add("no-webgl");document.body.classList.remove("is-locked");
    document.querySelectorAll("[data-rv],.mask-line").forEach(el=>el.classList.add("rv-in"));
    document.getElementById("pre")?.classList.add("done");
    performance.mark("hue:startup-fallback");console.warn("[hue] Showing the usable HTML fallback:",reason);
    const nav=document.getElementById('nav'),button=document.querySelector('.nav-burger');
    if(nav&&button&&!nav.dataset.hueNavWired){
      nav.dataset.hueNavWired='true';
      const menu=open=>{nav.classList.remove('hide');nav.classList.toggle('menu-open',open);button.classList.toggle('active',open);button.setAttribute('aria-expanded',String(open));button.dataset.i18nAriaLabel=open?'menu.close':'menu.open';if(window.HueI18n)button.setAttribute('aria-label',HueI18n.t(button.dataset.i18nAriaLabel));document.documentElement.classList.toggle('nav-open',open);};
      button.addEventListener('click',()=>menu(!nav.classList.contains('menu-open')));
      nav.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',()=>menu(false)));
      addEventListener('keydown',event=>{if(event.key==='Escape')menu(false);});
    }
    window.HueStartup.complete();
  }
  document.addEventListener("error",event=>{
    if(event.target instanceof HTMLScriptElement&&/\/(three\.min|i18n|hue-courtyard)\.js(?:\?|$)/.test(event.target.src))fail("Essential script failed");
  },true);
  function hydrateArt(){
    const items=document.querySelectorAll('[data-lazy-src],[data-background-src]');
    const load=el=>{
      if(el.dataset.lazySrc){el.src=el.dataset.lazySrc;delete el.dataset.lazySrc;}
      if(el.dataset.backgroundSrc){el.style.setProperty('--card-image','url("'+el.dataset.backgroundSrc+'")');delete el.dataset.backgroundSrc;document.dispatchEvent(new CustomEvent('hue:card-ready',{detail:{element:el}}));}
    };
    if(!('IntersectionObserver' in window)){items.forEach(load);return;}
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){load(e.target);observer.unobserve(e.target);}}),{rootMargin:'650px'});
    items.forEach(el=>observer.observe(el));
  }
  window.HueStartup={get ready(){return ready;},get failed(){return failed;},complete(){if(ready)return;ready=true;clearTimeout(watchdog);performance.mark('hue:visual-ready');document.dispatchEvent(new Event('hue:visual-ready'));hydrateArt();}};
})();
