const bar = (width, height) => `<span class="skeleton-shape" style="width:${width};height:${height}"></span>`;
const repeat = (count, f) => Array.from({ length:count }, (_, i) => f(i)).join('');

export function wishDashboardSkeleton(demo = false) {
  return `<div class="skeleton-shell wish-skeleton" aria-hidden="true">
    <section class="wish-account-section">
      <div class="wish-account-card"><div class="wish-account-identity">${bar('clamp(3.65rem, 7vw, 6rem)','clamp(3.65rem, 7vw, 6rem)')}
        <div class="wish-skeleton-copy">${bar('6rem','.75rem')}${bar('min(13rem, 45vw)','1.8rem')}${bar('8rem','1.35rem')}</div></div></div>
      ${demo ? '' : `<div class="wish-account-row">${bar('8.5rem','2.3rem')}</div>`}
    </section>
    <div class="wish-banners">${repeat(4, () => `<div class="panel wish-banner">
      ${bar('83%','1.35rem')}<div class="wish-metrics">${repeat(3, () => `<span>${bar('70%','.68rem')}${bar('1.45rem','1.4rem')}</span>`)}</div>
      <span class="wish-last">${bar('42%','.76rem')}<span class="wish-last-item">${bar('2rem','2rem')}${bar('55%','.8rem')}</span></span>
    </div>`)}
    <section class="panel wish-activity"><div class="wish-activity-heading"><div class="wish-skeleton-copy">
      ${bar('7rem','1rem')}${bar('min(18rem,65vw)','.8rem')}</div>${bar('9rem','2.4rem')}</div>
      <div class="wish-chart-scroll"><ol class="wish-chart" style="--wish-buckets:7">${repeat(7, i => `<li>${bar('1.2rem','.75rem')}
        <span class="wish-chart-track">${bar('100%',(26 + (i*37)%70)+'%')}</span>${bar('75%','.7rem')}</li>`)}</ol></div></section>
    </div>
    <div class="panel wish-history"><div class="wish-skeleton-copy">${bar('11rem','1.4rem')}
      ${repeat(4, () => bar('100%','2.2rem'))}</div></div>
  </div>`;
}

export function wishPageSkeleton(demo) {
  return `<div class="skeleton-shell skeleton-back" aria-hidden="true">${bar('100%','100%')}</div>
    <header class="page-heading game-heading wish-heading" aria-hidden="true"><div><h1>Wish Counter</h1>
      <p>${demo ? 'Demo · Fictional pulls, not saved' : 'Your Genshin wish history stays in this browser.'}</p></div>
      <div class="wish-actions skeleton-shell">${repeat(demo ? 1 : 3, () => bar('7.2rem','2.3rem'))}</div></header>
    ${wishDashboardSkeleton(demo)}`;
}
