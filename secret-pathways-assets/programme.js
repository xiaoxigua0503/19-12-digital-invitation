/* One dialog, one timeline. Native top layer supplies focus containment and background inertness. */
(() => {
  const {t,setLanguage}=window.HueI18n;
  const make=(tag,key,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(key){el.dataset.i18n=key;el.textContent=t(key);}return el;};
  const dialog=make('dialog',null,'programme-dialog');dialog.id='programme-dialog';dialog.setAttribute('aria-labelledby','programme-title');dialog.setAttribute('aria-describedby','programme-date');
  const toolbar=make('div',null,'programme-toolbar'),languages=make('div',null,'programme-languages');languages.setAttribute('role','group');languages.dataset.i18nAriaLabel='programme.languages';languages.setAttribute('aria-label',t('programme.languages'));
  for(const [lang,label] of [['vi','VI'],['en','EN'],['zh','中文']]){
    const b=make('button');b.type='button';b.textContent=label;b.dataset.language=lang;b.dataset.i18nAriaLabel='language.native.'+lang;b.setAttribute('aria-label',t('language.native.'+lang));b.setAttribute('aria-pressed',String(lang===window.HueI18n.language));
    b.addEventListener('click',()=>{rememberReading();setLanguage(lang);});languages.append(b);
  }
  const close=make('button',null,'programme-close');close.type='button';close.textContent='×';close.autofocus=true;close.dataset.i18nAriaLabel='programme.close';close.setAttribute('aria-label',t('programme.close'));
  toolbar.append(languages,close);
  const scroll=make('div',null,'programme-scroll');
  const heading=make('h2','programme.title');heading.id='programme-title';const date=make('p','programme.date','programme-date');date.id='programme-date';scroll.append(heading,date,make('p','programme.note','programme-note'));
  for(const group of window.HueProgrammeData.groups){
    const section=make('section',null,'programme-group');section.append(make('h3','programme.'+group.id));
    for(const [id,start,end] of group.items){
      const row=make('article',null,'programme-item');row.dataset.programmeItem=id;
      const time=make('time');time.dateTime='2026-12-19T'+start+':00+08:00';time.textContent=start+'–'+end;
      const content=make('div');content.append(make('h4','programme.'+id+'.title'),make('p','programme.'+id+'.body'));row.append(time,content);section.append(row);
    }
    scroll.append(section);
  }
  const register=make('button',null,'programme-register');register.type='button';register.append(make('span','programme.register'));const arrow=make('span');arrow.textContent='↓';arrow.setAttribute('aria-hidden','true');register.append(arrow);scroll.append(register);dialog.append(toolbar,scroll);document.body.append(dialog);
  const opener=document.getElementById('programme-open');
  let savedY=0,returnTo=null,reading=null,restoring=false,closingForRsvp=false;
  function rememberReading(){
    if(!dialog.open||restoring)return;
    const top=scroll.getBoundingClientRect().top;
    const nodes=[...scroll.querySelectorAll('[data-programme-item]')];
    const row=nodes.find(n=>n.getBoundingClientRect().bottom>top+12);
    reading=scroll.scrollTop<30?null:row&&{id:row.dataset.programmeItem,offset:row.getBoundingClientRect().top-top};
  }
  scroll.addEventListener('scroll',rememberReading,{passive:true});
  document.addEventListener('hue:languagechange',()=>{
    if(!dialog.open)return;
    restoring=true;
    if(reading){const row=scroll.querySelector('[data-programme-item="'+reading.id+'"]');scroll.scrollTop+=row.getBoundingClientRect().top-scroll.getBoundingClientRect().top-reading.offset;}
    else scroll.scrollTop=0;
    // Language translation may remeasure the page; the locked background keeps its original coordinate.
    window.scrollTo(0,savedY);
    requestAnimationFrame(()=>{restoring=false;rememberReading();});
  });
  opener.addEventListener('click',()=>{
    savedY=window.scrollY;returnTo=document.activeElement;closingForRsvp=false;
    document.documentElement.classList.add('programme-open');dialog.showModal();scroll.scrollTop=0;reading=null;
    document.dispatchEvent(new CustomEvent('hue:programme-state',{detail:{open:true}}));
  });
  close.addEventListener('click',()=>dialog.close());
  // Native Escape triggers close as well; cleanup has one path.
  dialog.addEventListener('close',()=>{
    document.documentElement.classList.remove('programme-open');window.scrollTo(0,savedY);
    document.dispatchEvent(new CustomEvent('hue:programme-state',{detail:{open:false}}));
    if(!closingForRsvp)returnTo?.focus({preventScroll:true});
  });
  register.addEventListener('click',async()=>{
    closingForRsvp=true;dialog.close();
    // Wait for native close cleanup before starting the existing page scroll.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const input=document.getElementById('rsvp-fullName');
    const target=()=>Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,input.getBoundingClientRect().top+scrollY-innerHeight*.32));
    window.scrollTo({top:target(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    const started=performance.now();let last=window.scrollY,stable=0;
    await new Promise(resolve=>{function check(){const y=window.scrollY;stable=Math.abs(y-last)<.5?stable+1:0;last=y;if((stable>5&&performance.now()-started>250)||performance.now()-started>3500)resolve();else requestAnimationFrame(check);}requestAnimationFrame(check);});
    input.focus({preventScroll:true});
  });
})();
