import { currentRoute, linkRoute, navigate, routeHref } from './routes.mjs?v=20261205.event-gallery';
import { icon } from './icons.mjs?v=20261205.achievement-checklist';

const icons = { home:'star',players:'nav-portrait','build-score':'nav-podium',characters:'builds','tier-list':'nav-tiers',achievements:'nav-checklist','my-collection':'bookmark',changelog:'clock',about:'globe' };

function mobileAccordion(details, index) {
  const section = document.createElement('div');
  section.className = 'mobile-nav-accordion';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'mobile-nav-trigger';
  const summary = details.querySelector('summary');
  if (!summary.querySelector('svg')) trigger.innerHTML = icon('nav-book', 18);
  trigger.append(...summary.childNodes);

  const panel = document.createElement('div');
  panel.className = 'mobile-nav-panel';
  panel.id = `mobile-nav-panel-${index}`;
  trigger.setAttribute('aria-controls', panel.id);
  const entries = document.createElement('div');
  entries.className = 'mobile-nav-entries';
  for (const link of details.querySelectorAll('a')) {
    link.querySelectorAll('svg').forEach(image => image.remove());
    entries.append(link);
  }
  panel.append(entries);
  section.append(trigger, panel);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let motion;
  function setExpanded(expanded, animate = false) {
    const start = animate ? panel.getBoundingClientRect().height : 0;
    motion?.cancel();
    trigger.setAttribute('aria-expanded', String(expanded));
    panel.inert = !expanded;
    panel.style.height = expanded ? 'auto' : '0px';
    if (!animate || reducedMotion.matches) return;
    const end = expanded ? entries.offsetHeight : 0;
    const animation = panel.animate(
      [{ height: `${start}px` }, { height: `${end}px` }],
      { duration: 250, easing: 'ease-in-out' },
    );
    motion = animation;
    animation.onfinish = () => { if (motion === animation) motion = undefined; };
  }
  setExpanded(Boolean(entries.querySelector('[aria-current]')));
  trigger.addEventListener('click', () => setExpanded(trigger.getAttribute('aria-expanded') !== 'true', true));
  return section;
}

export function connectMobileNavigation({ nav }) {
  const breakpoint = matchMedia('(max-width: 890px)');
  const drawer = document.querySelector('#mobile-drawer');
  const title = drawer.querySelector('h2');
  const body = drawer.querySelector('.mobile-drawer-content');
  const menuButton = document.querySelector('.mobile-toggle');
  let trigger, accountMenu, accountParent, accountPosition, scroll, afterBack;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let closeTimer;

  function finish() {
    clearTimeout(closeTimer);
    drawer.classList.remove('closing');
    if (!drawer.open) return;
    if (accountMenu) {
      accountMenu.hidden = true;
      accountParent.insertBefore(accountMenu,accountPosition);
      accountMenu = accountParent = accountPosition = undefined;
    }
    drawer.close();
    body.replaceChildren();
    delete drawer.dataset.placement;
    document.documentElement.removeAttribute('data-mobile-drawer');
    document.documentElement.style.removeProperty('--mobile-scroll-offset');
    window.scrollTo(0,scroll);
    trigger?.setAttribute('aria-expanded','false');
    trigger = undefined;
  }

  function dismiss(next) {
    if (!drawer.open) { next?.(); return; }
    if (drawer.classList.contains('closing')) return;
    const complete = () => {
      finish();
      if (history.state?.leyraMobileDrawer) {
        afterBack = next;
        history.back();
      } else next?.();
    };
    drawer.classList.add('closing');
    closeTimer = setTimeout(complete,reducedMotion.matches ? 0 : 160);
  }

  function open(label, control, placement = 'bottom') {
    if (!breakpoint.matches || drawer.open || history.state?.leyraMobileDrawer) return false;
    title.textContent = label;
    scroll=window.scrollY;
    history.pushState({ ...history.state, leyraMobileDrawer:true },'');
    drawer.dataset.placement = placement;
    drawer.showModal();
    trigger=control;
    trigger.setAttribute('aria-expanded','true');
    document.documentElement.style.setProperty('--mobile-scroll-offset',`-${scroll}px`);
    document.documentElement.setAttribute('data-mobile-drawer','');
    return true;
  }

  menuButton.addEventListener('click',() => {
    if (!open('Menu',menuButton,'header')) return;
    const links=document.createElement('nav');
    links.className='mobile-page-links';
    links.setAttribute('aria-label','Main navigation');
    function decorate(link, mainEntry = false) {
      if(mainEntry && !link.querySelector('svg')) link.insertAdjacentHTML('afterbegin',icon(icons[linkRoute(link).slice(1)] ?? 'star', 18));
      link.addEventListener('click',event=>{
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        dismiss(()=>{ navigate(linkRoute(link)); });
      });
    }
    for (const [index, original] of [...nav.children].entries()) {
      const clone = original.cloneNode(true);
      const item = clone.tagName === 'DETAILS' ? mobileAccordion(clone, index) : clone;
      if (item.tagName === 'A') decorate(item, true);
      else for (const link of item.querySelectorAll('a')) decorate(link);
      links.append(item);
    }
    const guestSettings = document.querySelector('#guest-settings:not([hidden])');
    if (guestSettings) {
      const guestLink = guestSettings.cloneNode(true);
      guestLink.removeAttribute('id');
      guestLink.className = 'mobile-guest-settings';
      guestLink.append('Settings');
      decorate(guestLink, true);
      const supportLink = document.createElement('a');
      supportLink.href = routeHref('#support');
      supportLink.innerHTML = icon('notes', 18) + 'Support';
      decorate(supportLink, true);
      links.append(guestLink, supportLink);
    }
    body.append(links);
    const share=document.createElement('button');
    share.className='button mobile-drawer-share';
    share.type='button';
    share.textContent='Share Leyra';
    share.onclick=()=>dismiss(()=>document.querySelector('#share-site').click());
    body.append(share);
  });

  drawer.querySelector('[data-close-drawer]').addEventListener('click',()=>dismiss());
  drawer.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
  drawer.addEventListener('click',event=>{ if(event.target===drawer)dismiss(); });
  breakpoint.addEventListener('change',event=>{if(!event.matches)dismiss();});
  window.addEventListener('popstate',()=>{
    if(history.state?.leyraMobileDrawer){
      history.replaceState({ leyraRoute:currentRoute(), leyraPrevious:history.state.leyraPrevious },'');
      return;
    }
    finish();
    const next=afterBack;
    afterBack=undefined;
    next?.();
  });
  window.addEventListener('leyra:routechange',finish);

  // A reload can leave a closed drawer's history marker behind.
  if(history.state?.leyraMobileDrawer)history.replaceState({leyraRoute:currentRoute(),leyraPrevious:history.state.leyraPrevious},'');
  return {
    isMobile:()=>breakpoint.matches,
    hasAccount:()=>Boolean(accountMenu),
    dismiss,
    openAccount(menu,control) {
      if(!open('Account',control,'header'))return;
      accountMenu=menu;
      accountParent=menu.parentNode;
      accountPosition=menu.nextSibling;
      body.append(menu);
      menu.hidden=false;
    },
  };
}
