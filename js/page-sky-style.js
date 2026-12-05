/* Dev preview only; choosing a backdrop applies to this tab, not an account. */
(() => {
  const key = 'leyra.preview.sky';
  const requested = new URLSearchParams(location.search).get('sky');
  const valid = value => value === 'classic' || value === 'quiet';
  let choice = valid(requested) ? requested : 'quiet';
  try {
    if (valid(requested)) sessionStorage.setItem(key, requested);
    else {
      const previous = sessionStorage.getItem(key);
      if (valid(previous)) choice = previous;
    }
  } catch { /* The URL works without browser storage. */ }
  document.documentElement.dataset.skyStyle = choice;
  if (choice === 'classic') {
    document.getElementById('leyra-quiet-sky').media = 'not all';
    for (const old of document.querySelectorAll('link[data-leyra-classic-sky]')) old.media = 'all';
  }
})();
