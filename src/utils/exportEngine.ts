import { MEDIA_ASSETS, type MediaAsset } from '../data/assets';
import {
  buildCssFilter,
  getAspectDimensions,
  getFontFamilyCss,
  type StudioDocument,
} from './studioEngine';

export function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildSvgExport(doc: StudioDocument, resolveSrc?: (src: string) => string): string {
  const { width, height } = getAspectDimensions(doc.aspect);
  const parts: string[] = [];

  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
  );
  parts.push(`<rect width="${width}" height="${height}" fill="${escapeHtml(doc.background.color)}" />`);

  if (doc.background.imageUrl) {
    const bgHref = resolveSrc ? resolveSrc(doc.background.imageUrl) : doc.background.imageUrl;
    parts.push(
      `<image href="${escapeHtml(bgHref)}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" />`,
    );
  }

  if (doc.background.overlayOpacity > 0) {
    parts.push(
      `<rect width="${width}" height="${height}" fill="#000000" opacity="${doc.background.overlayOpacity}" />`,
    );
  }

  for (const layer of doc.layers) {
    if (!layer.visible) continue;
    const cx = (layer.x / 100) * width;
    const cy = (layer.y / 100) * height;
    const lw = (layer.width / 100) * width;
    const lh = (layer.height / 100) * height;
    const transform = `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${layer.rotation})`;

    if (layer.type === 'shape') {
      if (layer.shape === 'circle') {
        const r = Math.min(lw, lh) / 2;
        parts.push(
          `<g transform="${transform}" opacity="${layer.opacity}"><circle r="${r.toFixed(1)}" fill="${escapeHtml(layer.fill ?? '#D4A853')}" stroke="${escapeHtml(layer.stroke ?? 'none')}" stroke-width="${layer.strokeWidth ?? 0}" /></g>`,
        );
      } else if (layer.shape === 'line') {
        parts.push(
          `<g transform="${transform}" opacity="${layer.opacity}"><rect x="${(-lw / 2).toFixed(1)}" y="-1.5" width="${lw.toFixed(1)}" height="3" rx="1.5" fill="${escapeHtml(layer.fill ?? '#D4A853')}" /></g>`,
        );
      } else {
        parts.push(
          `<g transform="${transform}" opacity="${layer.opacity}"><rect x="${(-lw / 2).toFixed(1)}" y="${(-lh / 2).toFixed(1)}" width="${lw.toFixed(1)}" height="${lh.toFixed(1)}" rx="${layer.borderRadius ?? 8}" fill="${escapeHtml(layer.fill ?? '#D4A853')}" stroke="${escapeHtml(layer.stroke ?? 'none')}" stroke-width="${layer.strokeWidth ?? 0}" /></g>`,
        );
      }
    } else if (layer.type === 'image' && layer.src) {
      const href = resolveSrc ? resolveSrc(layer.src) : layer.src;
      const preserve = layer.objectFit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice';
      const filterAttr = layer.filters ? ` style="filter:${escapeHtml(buildCssFilter(layer.filters))}"` : '';
      parts.push(
        `<g transform="${transform}" opacity="${layer.opacity}"${filterAttr}><image href="${escapeHtml(href)}" x="${(-lw / 2).toFixed(1)}" y="${(-lh / 2).toFixed(1)}" width="${lw.toFixed(1)}" height="${lh.toFixed(1)}" preserveAspectRatio="${preserve}" /></g>`,
      );
    } else if (layer.type === 'text' && layer.text) {
      const fontSize = layer.fontSize ?? 32;
      const fontFamily = getFontFamilyCss(layer.fontFamily);
      const anchor = layer.textAlign === 'left' ? 'start' : layer.textAlign === 'right' ? 'end' : 'middle';
      const lines = layer.text.split('\n');
      const lineHeight = fontSize * 1.15;
      const startY = -((lines.length - 1) * lineHeight) / 2;
      const fontStyle = layer.italic ? 'italic' : 'normal';
      const letterSpacing = `${((layer.letterSpacing ?? 0) / 100).toFixed(3)}em`;
      const tspans = lines
        .map(
          (line, idx) =>
            `<tspan x="0" dy="${idx === 0 ? startY.toFixed(1) : lineHeight.toFixed(1)}">${escapeHtml(line)}</tspan>`,
        )
        .join('');
      parts.push(
        `<g transform="${transform}" opacity="${layer.opacity}"><text text-anchor="${anchor}" dominant-baseline="middle" font-family="${escapeHtml(fontFamily)}" font-size="${fontSize}" font-weight="${layer.fontWeight ?? 700}" font-style="${fontStyle}" letter-spacing="${letterSpacing}" fill="${escapeHtml(layer.color ?? '#FFFFFF')}">${tspans}</text></g>`,
      );
    }
  }

  parts.push('</svg>');
  return parts.join('\n');
}

export interface WebsiteExportOptions {
  siteTitle: string;
  tagline: string;
  accentColor: string;
  posterDataUrl?: string;
  assets?: MediaAsset[];
  urlMap?: Record<string, string>;
}

export function buildStandaloneWebsiteHtml(options: WebsiteExportOptions): string {
  const assets = options.assets ?? MEDIA_ASSETS;
  const resolveUrl = (asset: MediaAsset): string => options.urlMap?.[asset.id] ?? asset.url;
  const title = escapeHtml(options.siteTitle || 'Alex Shreesh & Annu Tamang');
  const tagline = escapeHtml(
    options.tagline || 'Curated Portraits, Signature Logos & Motion Archive',
  );
  const accent = escapeHtml(options.accentColor || '#D4A853');

  const cardsHtml = assets
    .map((asset) => {
      const src = escapeHtml(resolveUrl(asset));
      const mediaTag =
        asset.type === 'video'
          ? `<video src="${src}" autoplay loop muted playsinline controls></video>`
          : `<img src="${src}" alt="${escapeHtml(asset.title)}" loading="lazy" />`;
      const matteClass = asset.lightMatte ? ' matte' : '';
      return `
      <article class="card reveal">
        <div class="media${matteClass}">${mediaTag}</div>
        <div class="meta">
          <h3>${escapeHtml(asset.title)}</h3>
          <p>${escapeHtml(asset.creator)} · ${escapeHtml(asset.category)} · ${escapeHtml(asset.aspectLabel)}</p>
        </div>
      </article>`;
    })
    .join('\n');

  const posterSection = options.posterDataUrl
    ? `
    <section class="poster-wrap reveal">
      <h2>Studio Featured Composition</h2>
      <img class="poster-img" src="${escapeHtml(options.posterDataUrl)}" alt="Studio Design Composition" />
    </section>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Cormorant+Garamond:ital,wght@0,600;1,600&family=Plus+Jakarta+Sans:wght@400;600&display=swap" rel="stylesheet" />
  <style>
    :root { --bg: #0A0A0C; --card: #131318; --border: #27272E; --text: #F4F4F5; --muted: #A1A1AA; --accent: ${accent}; }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; background: var(--bg); color: var(--text); font-family: "Plus Jakarta Sans", system-ui, sans-serif; line-height: 1.5; }
    header { position: sticky; top: 0; z-index: 20; display: flex; justify-content: space-between; align-items: center; padding: 18px 6vw; background: rgba(10,10,12,.86); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
    .brand { font-family: "Bricolage Grotesque", sans-serif; font-weight: 800; font-size: 18px; letter-spacing: -0.02em; }
    nav a { color: var(--muted); text-decoration: none; margin-left: 24px; font-size: 14px; transition: color .2s; }
    nav a:hover { color: var(--accent); }
    .hero { padding: 92px 6vw 64px; max-width: 1200px; margin: 0 auto; }
    .kicker { color: var(--accent); font-size: 13px; letter-spacing: .12em; text-transform: uppercase; margin-bottom: 14px; }
    h1 { font-family: "Bricolage Grotesque", sans-serif; font-size: clamp(2.5rem, 6vw, 4.75rem); line-height: 1.02; margin: 0 0 18px; letter-spacing: -0.03em; }
    .hero-sub { font-family: "Cormorant Garamond", serif; font-style: italic; font-size: clamp(1.35rem, 2.5vw, 2rem); color: #E4E4E7; margin: 0 0 24px; }
    .lead { color: var(--muted); max-width: 60ch; font-size: 16px; }
    .marquee { overflow: hidden; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 14px 0; white-space: nowrap; color: var(--muted); font-size: 13px; letter-spacing: .18em; text-transform: uppercase; }
    .marquee-track { display: inline-block; animation: slide 28s linear infinite; }
    @keyframes slide { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    main { max-width: 1320px; margin: 0 auto; padding: 64px 6vw; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; transition: transform .35s cubic-bezier(.16,1,.3,1); }
    .card:hover { transform: translateY(-4px); }
    .media { aspect-ratio: 4/3; background: #18181D; overflow: hidden; }
    .media.matte { background: #F7F7F5; padding: 20px; }
    .media img, .media video { width: 100%; height: 100%; object-fit: cover; display: block; }
    .media.matte img { object-fit: contain; }
    .meta { padding: 16px 18px; }
    .meta h3 { margin: 0 0 4px; font-family: "Bricolage Grotesque", sans-serif; font-size: 18px; }
    .meta p { margin: 0; font-size: 13px; color: var(--muted); }
    .poster-wrap { max-width: 1100px; margin: 0 auto 64px; text-align: center; }
    .poster-wrap h2 { font-family: "Bricolage Grotesque", sans-serif; font-size: 28px; margin-bottom: 20px; }
    .poster-img { width: 100%; border-radius: 18px; border: 1px solid var(--border); }
    .reveal { opacity: 0; transform: translateY(20px); transition: opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1); }
    .reveal.visible { opacity: 1; transform: translateY(0); }
    footer { padding: 40px 6vw; border-top: 1px solid var(--border); text-align: center; color: var(--muted); font-size: 13px; }
    @media (prefers-reduced-motion: reduce) { .marquee-track { animation: none; } .reveal { opacity: 1; transform: none; } }
  </style>
</head>
<body>
  <header>
    <div class="brand">Alex Shreesh &amp; Annu Tamang</div>
    <nav>
      <a href="#top">Home</a>
      <a href="#collection">Collection</a>
      <a href="#credits">Credits</a>
    </nav>
  </header>
  <section id="top" class="hero">
    <div class="kicker">Creative Archive · Portraits · Logos · Motion</div>
    <h1>${title}</h1>
    <p class="hero-sub">Featuring Alex Shreesh &amp; Annu Tamang</p>
    <p class="lead">${tagline}</p>
  </section>
  <div class="marquee"><div class="marquee-track">ALEX SHREESH · ANNU TAMANG · PORTRAITS · BRAND EMBLEMS · MOTION REELS · &nbsp;&nbsp; ALEX SHREESH · ANNU TAMANG · PORTRAITS · BRAND EMBLEMS · MOTION REELS · &nbsp;&nbsp;</div></div>
  <main id="collection">
    ${posterSection}
    <div class="grid">
      ${cardsHtml}
    </div>
  </main>
  <footer id="credits">
    Curated edition for Alex Shreesh &amp; Annu Tamang. Exported cleanly from the Creative Studio.
  </footer>
  <script>
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  </script>
</body>
</html>`;
}
