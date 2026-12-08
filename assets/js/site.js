(()=>{
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Navigation: solid efter 80 px, mobilmeny */
  const nav=document.querySelector('[data-nav]');
  const burger=document.querySelector('[data-burger]');
  const panel=document.querySelector('[data-panel]');
  const solid=()=>{if(nav&&!nav.classList.contains('nav--page'))nav.classList.toggle('is-solid',scrollY>80);};
  addEventListener('scroll',solid,{passive:true});solid();
  const close=()=>{nav.classList.remove('is-open');burger.setAttribute('aria-expanded','false');panel.hidden=true;};
  if(burger){
    burger.addEventListener('click',()=>{const open=burger.getAttribute('aria-expanded')!=='true';
      burger.setAttribute('aria-expanded',String(open));panel.hidden=!open;nav.classList.toggle('is-open',open);});
    panel.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
    addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();burger.focus();}});
  }

  /* 2. Inträde */
  if(!RM&&'IntersectionObserver' in window){
    const els=[...document.querySelectorAll('main h2, .stat, .gal, .form, .gproof, .about__txt, .about__media, .faq__box')]
      .filter(el=>el.getBoundingClientRect().top>innerHeight*.9);
    els.forEach(el=>{el.classList.add('fx');const sib=[...el.parentElement.children].filter(c=>c.classList.contains('fx'));
      el.style.setProperty('--d',Math.min(sib.indexOf(el),5)*80+'ms');});
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
    els.forEach(el=>io.observe(el));
  }

  /* 3. Så går det till: linjen fylls med scroll, stegen poppar upp (samma logik som MJC) */
  document.querySelectorAll('.chat').forEach(ch=>{
    const steps=[...ch.querySelectorAll('.cstep')];
    if(RM){ch.style.setProperty('--p',1);steps.forEach(s=>{s.style.setProperty('--np',1);s.classList.add('is-on');});return;}
    let tick=false;
    const upd=()=>{tick=false;const r=ch.getBoundingClientRect(),line=innerHeight*.6,R=200;
      ch.style.setProperty('--p',Math.min(1,Math.max(0,(line-r.top)/r.height)).toFixed(4));
      steps.forEach(s=>{const n=s.querySelector('.cstep__node').getBoundingClientRect(),c=n.top+n.height/2;
        const np=Math.min(1,Math.max(0,(line-(c-R))/R));s.style.setProperty('--np',np.toFixed(3));if(np>=.98)s.classList.add('is-on');});};
    const req=()=>{if(!tick){tick=true;requestAnimationFrame(upd);}};
    addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
  });

  /* 3b. Siffrorna räknas upp en gång när de syns */
  const nums=[...document.querySelectorAll('[data-count]')];
  if(nums.length&&!RM&&'IntersectionObserver' in window){
    const fmt=(v,d)=>d?v.toFixed(d).replace('.',','):String(Math.round(v));
    nums.forEach(n=>{n.setAttribute('aria-label',n.textContent.trim());n.textContent=fmt(Number(n.dataset.from||0),Number(n.dataset.dec||0));});
    const run=n=>{const to=Number(n.dataset.count),from=Number(n.dataset.from||0),d=Number(n.dataset.dec||0),T=2200,t0=performance.now();
      const f=t=>{const k=Math.min(1,(t-t0)/T),e=1-Math.pow(1-k,3);n.textContent=fmt(from+(to-from)*e,d);if(k<1)requestAnimationFrame(f);};
      requestAnimationFrame(f);};
    const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){run(e.target);cio.unobserve(e.target);}}),{rootMargin:'0px 0px -25% 0px'});
    nums.forEach(n=>cio.observe(n));
  }

  /* 4. Vanliga frågor: dragspel, första frågan öppen */
  document.querySelectorAll('[data-faq]').forEach(box=>{
    const items=[...box.querySelectorAll('.faq__item')];let open=items[0]||null;
    const setOpen=()=>items.forEach(it=>{const on=it===open;it.classList.toggle('is-open',on);
      it.querySelector('.faq__q').setAttribute('aria-expanded',String(on));it.querySelector('.faq__a').inert=!on;});
    items.forEach(it=>it.querySelector('.faq__q').addEventListener('click',()=>{open=open===it?null:it;setOpen();}));
    setOpen();
  });

  /* 4b. Projekt: bildspel. Tiden styrs av staplarnas animation, pausas vid hover, fokus, knapp eller utanför skärmen */
  document.querySelectorAll('[data-pshow]').forEach(sh=>{
    const S=[...sh.querySelectorAll('.pshow__s')],B=[...sh.querySelectorAll('.pshow__bar')],num=sh.querySelector('[data-pshow-n]'),pp=sh.querySelector('[data-pshow-pause]');
    let i=0;
    const go=k=>{i=(k+S.length)%S.length;
      S.forEach((s,j)=>{s.classList.toggle('is-on',j===i);s.toggleAttribute('aria-hidden',j!==i);});
      B.forEach((b,j)=>{b.classList.remove('is-on');void b.offsetWidth;b.classList.toggle('is-on',j===i);b.setAttribute('aria-current',String(j===i));});
      num.textContent=String(i+1).padStart(2,'0');};
    B.forEach((b,j)=>{b.addEventListener('click',()=>go(j));b.addEventListener('animationend',()=>{if(j===i)go(i+1);});});
    sh.querySelector('[data-pshow-prev]').addEventListener('click',()=>go(i-1));
    sh.querySelector('[data-pshow-next]').addEventListener('click',()=>go(i+1));
    const setP=p=>{sh.classList.toggle('is-paused',p);pp.setAttribute('aria-pressed',String(p));pp.setAttribute('aria-label',p?'Spela bildspelet':'Pausa bildspelet');};
    let user=false;pp.addEventListener('click',()=>{user=!sh.classList.contains('is-paused');setP(user);});
    if(RM){user=true;setP(true);}
    if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{if(!user)setP(!e.isIntersecting);})).observe(sh);
    go(0);
  });

  /* 4c. Tjänstekarusell: pilar, prickar och dragning (native scroll-snap) */
  document.querySelectorAll('[data-gal]').forEach(g=>{
    const tr=g.querySelector('.gal__track'),items=[...tr.children],dots=[...g.querySelectorAll('.gal__dot')];
    const sec=g.closest('section'),prev=sec.querySelector('[data-gal-prev]'),next=sec.querySelector('[data-gal-next]');
    const step=()=>items[0].getBoundingClientRect().width+parseFloat(getComputedStyle(tr).columnGap||0);
    const beh=RM?'auto':'smooth';
    const upd=()=>{const max=tr.scrollWidth-tr.clientWidth-2,i=Math.round(tr.scrollLeft/step());
      if(prev)prev.disabled=tr.scrollLeft<=2;if(next)next.disabled=tr.scrollLeft>=max;
      const cur=tr.scrollLeft>=max?items.length-1:Math.min(items.length-1,i);
      dots.forEach((d,k)=>{d.classList.toggle('is-on',k===cur);d.setAttribute('aria-current',String(k===cur));});};
    prev&&prev.addEventListener('click',()=>tr.scrollBy({left:-step(),behavior:beh}));
    next&&next.addEventListener('click',()=>tr.scrollBy({left:step(),behavior:beh}));
    dots.forEach((d,k)=>d.addEventListener('click',()=>tr.scrollTo({left:k*step(),behavior:beh})));
    let t=false;tr.addEventListener('scroll',()=>{if(!t){t=true;requestAnimationFrame(()=>{t=false;upd();});}},{passive:true});
    addEventListener('resize',upd);upd();
  });

  /* 5. "Få offert" på tjänstekorten förväljer tjänsten i formuläret */
  const sel=document.getElementById('f-tjanst');
  document.querySelectorAll('[data-svc]').forEach(a=>a.addEventListener('click',()=>{if(sel)sel.value=a.dataset.svc;}));

  /* 6. Formulär: validering. Skickas till data-endpoint när en mottagare är kopplad. */
  const form=document.querySelector('[data-form]');
  if(form){
    const msg=form.querySelector('.form__msg');
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      let ok=true;
      form.querySelectorAll('[required]').forEach(f=>{const bad=f.type==='checkbox'?!f.checked:!f.value.trim();
        f.setAttribute('aria-invalid',String(bad));if(bad)ok=false;});
      if(!ok){msg.textContent='Fyll i namn, telefon, en beskrivning och godkänn villkoren.';form.querySelector('[aria-invalid="true"]').focus();return;}
      const ep=form.dataset.endpoint;
      try{
        if(ep){const r=await fetch(ep,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});if(!r.ok)throw 0;}
        form.reset();msg.textContent='Tack för er förfrågan. Vi hör av oss så snart vi kan. Brådskande? Ring 072-447 47 47.';
      }catch{msg.textContent='Något gick fel. Ring oss på 072-447 47 47 så hjälper vi er direkt.';}
    });
  }
})();
