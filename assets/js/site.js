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
    const els=[...document.querySelectorAll('main h2, .stat, .slant__t, .pfig, .form, .gproof, .also, .about__txt, .about__media, .faq__box')]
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

  /* 3b. Siffrorna rullar upp som ett räkneverk när de syns */
  const nums=[...document.querySelectorAll('[data-count]')];
  if(nums.length&&!RM&&'IntersectionObserver' in window){
    nums.forEach(n=>{const txt=n.textContent.trim();n.setAttribute('aria-label',txt);n.textContent='';
      [...txt].forEach((ch,i)=>{const s=document.createElement('span');s.setAttribute('aria-hidden','true');
        if(/\d/.test(ch)){s.className='odo';const st=document.createElement('span');st.className='odo__s';
          st.innerHTML=Array.from({length:20},(_,k)=>'<span>'+(k%10)+'</span>').join('')+'<span>'+ch+'</span>';
          st.style.transitionDuration=(2200+i*300)+'ms';s.appendChild(st);}else s.textContent=ch;
        n.appendChild(s);});});
    const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-rolled');cio.unobserve(e.target);}}),{rootMargin:'0px 0px -25% 0px'});
    nums.forEach(n=>cio.observe(n));
  }

  /* 3c. Tjänstepanelerna växer ut till skärmens kanter när man scrollar fram till dem */
  const sl=document.querySelector('.slant');
  if(sl){const mq=matchMedia('(min-width:900px)');let t2=false;
    const upd=()=>{t2=false;
      if(!mq.matches){sl.style.marginInline='';sl.style.removeProperty('--h');return;}
      const wrap=sl.parentElement,cs=getComputedStyle(wrap);
      const w=wrap.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),vw=document.documentElement.clientWidth;
      const r=sl.getBoundingClientRect();
      let p=RM?1:Math.min(1,Math.max(0,(innerHeight*.95-r.top)/(innerHeight*.6)));p=1-Math.pow(1-p,2);
      sl.style.marginInline=(-(vw-w)/2*p).toFixed(1)+'px';
      const H=Math.max(560,Math.min(innerHeight*.84,780));sl.style.setProperty('--h',(560+(H-560)*p).toFixed(1)+'px');};
    const req=()=>{if(!t2){t2=true;requestAnimationFrame(upd);}};
    addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();}

  /* 4. Vanliga frågor: dragspel med sökning och markering */
  document.querySelectorAll('[data-faq]').forEach(box=>{
    const items=[...box.querySelectorAll('.faq__item')],input=box.querySelector('input'),clr=box.querySelector('.faq__clear'),empty=box.querySelector('.faq__empty');
    items.forEach(it=>it.querySelectorAll('.faq__q span, .faq__a p').forEach(el=>{el.dataset.t=el.textContent;}));
    let open=items[0]||null;
    const setOpen=()=>items.forEach(it=>{const on=it===open;it.classList.toggle('is-open',on);
      it.querySelector('.faq__q').setAttribute('aria-expanded',String(on));it.querySelector('.faq__a').inert=!on;});
    setOpen();
    items.forEach(it=>it.querySelector('.faq__q').addEventListener('click',()=>{open=open===it?null:it;setOpen();}));
    const esc=s=>s.replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
    const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    input.addEventListener('input',()=>{const q=input.value.trim(),ql=q.toLowerCase();clr.hidden=!q;const vis=[];
      items.forEach(it=>{const els=[...it.querySelectorAll('[data-t]')];const m=!q||els.some(e=>e.dataset.t.toLowerCase().includes(ql));
        it.hidden=!m;if(m)vis.push(it);
        els.forEach(e=>{e.innerHTML=q?esc(e.dataset.t).replace(new RegExp('('+rx(esc(q))+')','gi'),'<mark>$1</mark>'):esc(e.dataset.t);});});
      empty.hidden=vis.length>0;
      if(q){if(!vis.includes(open))open=vis[0]||null;}else open=items[0]||null;
      setOpen();});
    clr.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('input'));input.focus();});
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
