// The app's route keys remain hash-shaped so old bookmarks and GitHub Pages keep working.
const sections = new Set([
  'home', 'players', 'characters', 'weapons', 'artifacts', 'achievements',
  'build-score', 'tier-list', 'leaderboards', 'about', 'builds', 'saved',
  'users', 'myprofile', 'profileedit', 'settings', 'announcements', 'changelog',
  'admin', 'support',
]);

export const usesPathRoutes = hostname => hostname.endsWith('.vercel.app');
const pathMode = () => usesPathRoutes(location.hostname);
const cleanRoute = value => String(value ?? '').replace(/^#/, '').replace(/^\/+/, '');
const knownRoute = value => sections.has(cleanRoute(value).split(/[/?]/, 1)[0]);
export const isReturnRoute = value => typeof value === 'string' && value.startsWith('#') && knownRoute(value)
  && !/[#\\\u0000-\u0020]/.test(value.slice(1));

export function routeHref(route, clean = pathMode()) {
  const part = cleanRoute(route);
  if (!part || part === 'home') return clean ? '/' : part ? '#home' : location.pathname + location.search;
  return clean && knownRoute(part) ? '/' + part : '#' + part;
}

export function currentRoute(url = location, clean = pathMode()) {
  if (knownRoute(url.hash)) return url.hash;
  if (!clean) return '';
  const path = url.pathname.replace(/^\/+|\/+$/g, '');
  return path && path !== 'index.html' ? '#' + path + url.search : '';
}

export function linkRoute(link) {
  const href = link.getAttribute('href') ?? '';
  if (href.startsWith('#')) return knownRoute(href) ? href : '';
  if (!pathMode() || !href.startsWith('/') || href.startsWith('//')) return '';
  const url = new URL(href, location.origin);
  return url.pathname === '/' ? '#home' : knownRoute(url.pathname) ? currentRoute(url, true) : '';
}

export function normalizeLegacyRoute() {
  if (!pathMode() || !knownRoute(location.hash)) return;
  const legacy = location.hash;
  const url = new URL(routeHref(legacy, true), location.origin);
  // Keep unrelated query parameters (for example tracking links) without overwriting explicit route filters.
  for (const [key, value] of new URLSearchParams(location.search)) {
    if (!url.searchParams.has(key)) url.searchParams.append(key, value);
  }
  history.replaceState(history.state, '', url);
}

let beforeNavigate = () => true;
const notify = () => window.dispatchEvent(new Event('leyra:routechange'));

export function navigate(route, { replace = false } = {}) {
  const href = routeHref(route);
  if (!pathMode()) {
    if (replace) location.replace(href);
    else location.hash = href;
    return;
  }
  const target = new URL(href, location.origin);
  if (target.href === location.href || !beforeNavigate()) return;
  history[replace ? 'replaceState' : 'pushState'](replace ? history.state : null, '', target);
  notify();
}

export function connectRoutes({ canNavigate }) {
  beforeNavigate = canNavigate;
  const nativeChange = () => {
    normalizeLegacyRoute();
    notify();
  };
  window.addEventListener('hashchange', nativeChange);
  if (!pathMode()) return;
  window.addEventListener('popstate', nativeChange);
  const links = 'a[href^="#"]';
  const updateLink = link => {
    const route = linkRoute(link);
    if (route) link.setAttribute('href', routeHref(route));
  };
  function updateLinks(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(links)) updateLink(node);
    for (const link of node.querySelectorAll(links)) updateLink(link);
  }
  updateLinks(document.documentElement);
  new MutationObserver(records => {
    for (const entry of records) {
      if (entry.type === 'attributes') {
        if (entry.target.matches(links)) updateLink(entry.target);
      } else {
        for (const node of entry.addedNodes) updateLinks(node);
      }
    }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const route = linkRoute(link);
    if (!route) return;
    event.preventDefault();
    navigate(route);
  });
}
