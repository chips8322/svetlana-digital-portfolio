const toggle=document.querySelector('.menu-toggle');
const nav=document.getElementById('nav');
if(toggle&&nav){
  toggle.addEventListener('click',()=>{let isOpen=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(isOpen));toggle.setAttribute('aria-label',isOpen?'Закрыть меню':'Открыть меню');});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));
}

const hero=document.querySelector('.hero');
const heroVideo=document.querySelector('.hero-video');
if(hero&&heroVideo){
  const markReady=()=>hero.classList.add('video-ready');
  const revealFirstFrame=()=>{
    if('requestVideoFrameCallback' in heroVideo){
      heroVideo.requestVideoFrameCallback(markReady);
    }else if(heroVideo.readyState>=2&&heroVideo.videoWidth>0){
      requestAnimationFrame(()=>requestAnimationFrame(markReady));
    }
  };
  heroVideo.addEventListener('playing', revealFirstFrame, {once:true});
  heroVideo.addEventListener('error', ()=>hero.classList.remove('video-ready'));
  const startVideo=async()=>{
    const sceneImage=new Image();
    sceneImage.src=matchMedia('(max-width:850px)').matches
      ?'assets/hero-scene-mobile.webp':'assets/hero-scene-fast.webp';
    heroVideo.poster=sceneImage.src;
    await Promise.all([sceneImage.decode().catch(()=>{}),document.fonts.ready]);
    // Let the full-quality static scene paint before requesting the original clip.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      setTimeout(()=>{
        const source=heroVideo.querySelector('source[data-src]');
        if(!source)return;
        source.src=source.dataset.src;
        heroVideo.load();
        const playPromise=heroVideo.play();
        if(playPromise)playPromise.catch(()=>{});
      },350);
    }));
  };
  if(document.readyState==='complete')startVideo();
  else window.addEventListener('load',startVideo,{once:true});
}

const mobileContact=document.querySelector('.mobile-contact');
const primaryContact=document.querySelector('.hero .button-main');
const contacts=document.getElementById('contacts');
if(mobileContact&&primaryContact&&contacts){
  let queued=false;
  const updateContact=()=>{
    queued=false;
    const primary=primaryContact.getBoundingClientRect();
    const destination=contacts.getBoundingClientRect();
    const show=primary.bottom<=0&&destination.top>=innerHeight;
    mobileContact.classList.toggle('is-visible',show);
    mobileContact.setAttribute('aria-hidden',String(!show));
    mobileContact.tabIndex=show?0:-1;
  };
  const scheduleUpdate=()=>{
    if(queued)return;
    queued=true;
    requestAnimationFrame(updateContact);
  };
  window.addEventListener('scroll',scheduleUpdate,{passive:true});
  window.addEventListener('resize',scheduleUpdate);
  updateContact();
}
