import { currentRoute, linkRoute, navigate, routeHref } from './routes.mjs?v=20261205.event-gallery';
import { icon } from './icons.mjs?v=20261205.achievement-checklist';

import { navigationGroups } from './desktop-navigation.mjs?v=20261205.mobile-polish';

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
  entries.append(...details.querySelectorAll('a'));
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
    if (trigger && breakpoint.matches) trigger.focus({ preventScroll:true });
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
    title.focus({ preventScroll:true });
    trigger=control;
    trigger.setAttribute('aria-expanded','true');
    document.documentElement.style.setProperty('--mobile-scroll-offset',`-${scroll}px`);
    document.documentElement.setAttribute('data-mobile-drawer','');
    return true;
  }

  function decorate(link) {
    link.addEventListener('click',event=>{
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      dismiss(()=>navigate(linkRoute(link)));
    });
  }

  function buildMenu(menu) {
    const accountSection = document.createElement('section');
    accountSection.className = 'mobile-menu-account';
    accountSection.setAttribute('aria-labelledby','mobile-menu-account-label');
    accountSection.innerHTML = '<h3 id="mobile-menu-account-label">Account &amp; site</h3>';
    if (menu) {
      accountMenu=menu;
      accountParent=menu.parentNode;
      accountPosition=menu.nextSibling;
      accountSection.append(menu);
      menu.hidden=false;
    } else {
      const guest = document.createElement('div');
      guest.className = 'mobile-guest-actions mobile-menu-group';
      for (const item of document.querySelectorAll('.desktop-guest-actions a')) {
        const link = item.cloneNode(true);
        decorate(link);
        guest.append(link);
      }
      const login = document.querySelector('#discord-account');
      const signIn = document.createElement('button');
      signIn.type = 'button';
      signIn.disabled = login.disabled;
      signIn.setAttribute('aria-label','Sign in with Discord');
      signIn.innerHTML = icon('discord', 18) + '<span>Sign in</span>';
      signIn.onclick = () => dismiss(()=>login.click());
      guest.append(signIn);
      accountSection.append(guest);
    }
    const links=document.createElement('nav');
    links.className='mobile-page-links mobile-menu-group';
    links.setAttribute('aria-label','Main navigation');
    const route = currentRoute().split('?')[0];
    for (const [index, original] of [...nav.children].entries()) {
      if (original.tagName !== 'A') continue;
      const key = linkRoute(original);
      const group = navigationGroups[key.slice(1)];
      const clone = original.cloneNode(true);
      if (!group) {
        if (key === '#home') clone.classList.add('mobile-nav-home');
        decorate(clone);
        links.append(clone);
        continue;
      }
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.append(...clone.childNodes);
      details.append(summary);
      const overview = clone.cloneNode(false);
      overview.innerHTML = icon(key === '#tools' ? 'nav-progress' : 'nav-book',18) + '<span>Overview</span>';
      details.append(overview);
      for (const [path, name, glyph] of group) {
        const link = document.createElement('a');
        link.href = routeHref(path);
        link.innerHTML = icon(glyph, 18) + '<span>' + name + '</span>';
        if (route === path || route.startsWith(path + '/')) link.setAttribute('aria-current','page');
        details.append(link);
      }
      const accordion = mobileAccordion(details, index);
      for (const link of accordion.querySelectorAll('a')) decorate(link);
      links.append(accordion);
    }
    body.append(links);
    const share=document.createElement('button');
    share.className='mobile-drawer-share';
    share.type='button';
    share.innerHTML=icon('share',18) + '<span>Share Leyra</span>';
    share.onclick=()=>dismiss(()=>document.querySelector('#share-site').click());
    (accountSection.querySelector('.mobile-guest-actions') ?? accountSection).append(share);
    body.append(accountSection);
  }

  menuButton.addEventListener('click',() => {
    if (open('Menu',menuButton,'header')) buildMenu();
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
      if (open('Menu',control,'header')) buildMenu(menu);
    },
  };
}
