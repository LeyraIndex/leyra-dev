export function showcaseNamecard(value) {
  return typeof value === 'string' &&
    /^https:\/\/enka\.network\/ui\/UI_NameCardPic_[a-z\d_]+\.(?:png|jpe?g)$/i.test(value) ? value : null;
}

export function paintShowcaseNamecard(card, candidate) {
  const namecard = showcaseNamecard(candidate);
  if (!card || !namecard) return;
  let image = card.querySelector('.showcase-card-art');
  if (image?.getAttribute('src') === namecard) return;
  if (!image) {
    image = document.createElement('img');
    image.className = 'showcase-card-art';
    image.alt = '';
    image.loading = 'lazy';
    image.referrerPolicy = 'no-referrer';
    card.prepend(image);
  }
  image.src = namecard;
}
