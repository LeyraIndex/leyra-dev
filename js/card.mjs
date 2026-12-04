import { isGameAsset } from './game.mjs';
import { personalCard } from './personal-card.mjs?v=20261204.leyra-dev-png-build-layout';

const width = 1200;

const stylesheet = new URL('../assets/build-card.css?v=20261204.leyra-dev-fixed-total-cv-position', import.meta.url);
const logo = new URL('../assets/leyra.svg', import.meta.url);

const dataUrl = blob => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

async function inlineImage(image) {
  if (image.classList.contains('card-footer-brand')) return;
  if (image.getAttribute('src') === 'assets/leyra.svg') {
    try {
      const response = await fetch(logo, { signal: AbortSignal.timeout(3000) });
      if (!response.ok || !/^image\/svg\+xml\b/i.test(response.headers.get('content-type') ?? '')) throw new Error('Logo unavailable');
      image.src = await dataUrl(await response.blob());
    } catch { image.remove(); } // The Leyra wordmark remains if the icon is unavailable.
    return;
  }
  const sources = [image.getAttribute('src'), ...(image.dataset.portraitFallback ?? '').split(' ')];
  for (const source of sources.filter(isGameAsset)) {
    try {
      const response = await fetch(source, { signal: AbortSignal.timeout(3000), referrerPolicy: 'no-referrer' });
      if (!response.ok || !/^image\/(?:png|jpeg)\b/i.test(response.headers.get('content-type') ?? '')) continue;
      image.src = await dataUrl(await response.blob());
      if (source !== sources[0]) image.classList.add('card-portrait-fallback');
      return;
    } catch {
      // Continue with the next permitted portrait.
    }
  }
  if (image.classList.contains('card-splash')) {
    image.remove();
  } else {
    const placeholder = document.createElement('span');
    placeholder.className = `${image.className} image-placeholder`;
    image.replaceWith(placeholder);
  }
}

export async function downloadCard(build, settings, liveCard) {
  const template = document.createElement('template');
  template.innerHTML = personalCard(build, settings);
  const frame = template.content.firstElementChild;
  frame.id = 'leyra-export-frame';
  // Reuse set icons already resolved by the current card, without cloning its interactive controls.
  const setIcons = liveCard?.querySelectorAll('.card-sets li');
  if (setIcons?.length) [...frame.querySelectorAll('.card-sets li')].forEach((item, index) => {
    const icon = setIcons[index]?.querySelector('.card-set-icon');
    if (icon) item.prepend(icon.cloneNode(true));
  });
  const css = await fetch(stylesheet).then(response => {
    if (!response.ok) throw new Error('Card styling is unavailable');
    return response.text();
  });
  const style = document.createElement('style');
  style.textContent = css;
  frame.prepend(style);
  frame.style.width = `${width}px`;
  await Promise.all([...frame.querySelectorAll('img')].map(inlineImage));
  await Promise.all([...frame.querySelectorAll('img')].map(image => image.decode().catch(() => {})));

  frame.style.position = 'absolute';
  frame.style.left = '100vw';
  document.body.append(frame);
  try {
    const height = Math.ceil(frame.getBoundingClientRect().height);
    let png;
    try {
      png = await renderSvg(frame, height);
    } catch {
      const { default: renderCanvas } = await import('./vendor/html2canvas-pro.mjs');
      // Explicit stacking keeps the splash above the card background in the canvas renderer.
      frame.querySelector('.card-character').style.zIndex = '0';
      await rasterizeSplash(frame.querySelector('.card-splash'));
      const canvas = await renderCanvas(frame, {
        width, height, scale: 2, windowWidth: width, backgroundColor: null, logging: false,
      });
      png = await encodePng(canvas);
    }
    const filename = `LeyraShowcase-${String(build.name || 'Showcase').trim().replace(/[^\p{L}\p{N}-]+/gu, '-').replace(/^-+|-+$/g, '') || 'Showcase'}.png`;
    const download = document.createElement('a');
    download.href = URL.createObjectURL(png);
    download.download = filename;
    download.textContent = 'Save PNG';
    return download;
  } finally {
    frame.remove();
  }
}

// The canvas fallback does not paint CSS masks. Bake the desktop crop and fade into its bitmap.
async function rasterizeSplash(image) {
  if (!image) return;
  await image.decode();
  const style = getComputedStyle(image);
  const { width: boxWidth, height: boxHeight } = image.getBoundingClientRect();
  const [positionX, positionY] = style.objectPosition.split(' ').map(value => parseFloat(value) / 100);
  const fadeStart = parseFloat(style.getPropertyValue('--splash-fade-start')) / 100;
  const fadeEnd = parseFloat(style.getPropertyValue('--splash-fade-end')) / 100;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(boxWidth * 2);
  canvas.height = Math.ceil(boxHeight * 2);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
  const artWidth = image.naturalWidth * scale;
  const artHeight = image.naturalHeight * scale;
  context.drawImage(image, (canvas.width - artWidth) * positionX, (canvas.height - artHeight) * positionY, artWidth, artHeight);
  const mask = context.createLinearGradient(0, 0, canvas.width, 0);
  mask.addColorStop(fadeStart, '#000');
  mask.addColorStop(fadeEnd, 'transparent');
  context.globalCompositeOperation = 'destination-in';
  context.fillStyle = mask;
  context.fillRect(0, 0, canvas.width, canvas.height);
  image.style.objectFit = 'fill';
  image.src = canvas.toDataURL('image/png');
  await image.decode();
}

async function renderSvg(frame, height) {
  const snapshot = frame.cloneNode(true);
  snapshot.style.position = '';
  snapshot.style.left = '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="0 0 ${width} ${height}"><foreignObject width="${width}" height="${height}">${new XMLSerializer().serializeToString(snapshot)}</foreignObject></svg>`;
  const rendered = new Image();
  rendered.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await rendered.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  context.drawImage(rendered, 0, 0);
  if (!context.getImageData(width, height, 1, 1).data[3]) throw new Error('Empty image');
  return encodePng(canvas);
}

function encodePng(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed')),
    'image/png',
  ));
}
