import { ASSET_BY_ID } from '../data/assets';
import {
  buildCssFilter,
  getAspectDimensions,
  getFontFamilyCss,
  type StudioDocument,
  type StudioLayer,
} from './studioEngine';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function parseLinearGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  gradient?: string,
): CanvasGradient | null {
  if (!gradient) return null;
  const hexes = gradient.match(/#[0-9a-fA-F]{3,8}/g);
  if (!hexes || hexes.length < 2) return null;
  const grad = gradient.includes('radial')
    ? ctx.createRadialGradient(w * 0.5, h * 0.25, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.8)
    : ctx.createLinearGradient(0, 0, w, h);
  hexes.forEach((hex, i) => {
    grad.addColorStop(i / Math.max(1, hexes.length - 1), hex);
  });
  return grad;
}

function drawImageCoverOrContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  fit: 'cover' | 'contain',
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = dw / Math.max(1, dh);
  if (fit === 'contain') {
    let rw = dw;
    let rh = dh;
    if (imgRatio > boxRatio) {
      rh = dw / imgRatio;
    } else {
      rw = dh * imgRatio;
    }
    ctx.drawImage(img, dx + (dw - rw) / 2, dy + (dh - rh) / 2, rw, rh);
  } else {
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    let sx = 0;
    let sy = 0;
    if (imgRatio > boxRatio) {
      sw = sh * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = sw / boxRatio;
      sy = (img.naturalHeight - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }
}

export async function renderStudioToDataUrl(
  doc: StudioDocument,
  options: { format?: 'png' | 'jpeg'; scale?: number; videoElement?: HTMLVideoElement | null } = {},
): Promise<string> {
  const format = options.format ?? 'png';
  const scale = options.scale ?? 2;
  const { width, height } = getAspectDimensions(doc.aspect);

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is not available.');

  ctx.scale(scale, scale);

  // Base fill
  ctx.fillStyle = doc.background.color;
  ctx.fillRect(0, 0, width, height);

  // Gradient
  const grad = parseLinearGradient(ctx, width, height, doc.background.gradient);
  if (grad) {
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Video backdrop current frame
  if (doc.background.videoUrl && options.videoElement && options.videoElement.readyState >= 2) {
    try {
      const v = options.videoElement;
      const vRatio = v.videoWidth / Math.max(1, v.videoHeight);
      const cRatio = width / Math.max(1, height);
      let sw = v.videoWidth;
      let sh = v.videoHeight;
      let sx = 0;
      let sy = 0;
      if (vRatio > cRatio) {
        sw = sh * cRatio;
        sx = (v.videoWidth - sw) / 2;
      } else {
        sh = sw / cRatio;
        sy = (v.videoHeight - sh) / 2;
      }
      ctx.drawImage(v, sx, sy, sw, sh, 0, 0, width, height);
    } catch {
      // ignore if tainted or unready
    }
  } else if (doc.background.imageUrl) {
    try {
      const bgImg = await loadImage(doc.background.imageUrl);
      drawImageCoverOrContain(ctx, bgImg, 0, 0, width, height, 'cover');
    } catch {
      // keep solid/gradient background
    }
  }

  if (doc.background.overlayOpacity > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${doc.background.overlayOpacity})`;
    ctx.fillRect(0, 0, width, height);
  }

  // Layers
  for (const layer of doc.layers) {
    if (!layer.visible) continue;
    await drawLayer(ctx, layer, width, height);
  }

  return canvas.toDataURL(format === 'jpeg' ? 'image/jpeg' : 'image/png', 0.94);
}

async function drawLayer(
  ctx: CanvasRenderingContext2D,
  layer: StudioLayer,
  canvasW: number,
  canvasH: number,
) {
  const cx = (layer.x / 100) * canvasW;
  const cy = (layer.y / 100) * canvasH;
  const lw = (layer.width / 100) * canvasW;
  const lh = (layer.height / 100) * canvasH;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.globalAlpha = layer.opacity;
  if (layer.mixBlendMode && layer.mixBlendMode !== 'normal') {
    ctx.globalCompositeOperation = layer.mixBlendMode as GlobalCompositeOperation;
  }

  if (layer.type === 'shape') {
    if (layer.shape === 'circle') {
      const r = Math.min(lw, lh) / 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      if (layer.fill) {
        ctx.fillStyle = layer.fill;
        ctx.fill();
      }
      if (layer.stroke && (layer.strokeWidth ?? 0) > 0) {
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = layer.strokeWidth ?? 1;
        ctx.stroke();
      }
    } else if (layer.shape === 'line') {
      ctx.fillStyle = layer.fill ?? '#D4A853';
      drawRoundedRectPath(ctx, -lw / 2, -1.5, lw, 3, 1.5);
      ctx.fill();
    } else {
      drawRoundedRectPath(ctx, -lw / 2, -lh / 2, lw, lh, layer.borderRadius ?? 8);
      if (layer.fill) {
        ctx.fillStyle = layer.fill;
        ctx.fill();
      }
      if (layer.stroke && (layer.strokeWidth ?? 0) > 0) {
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = layer.strokeWidth ?? 1;
        ctx.stroke();
      }
    }
  } else if (layer.type === 'image' && layer.src) {
    try {
      const img = await loadImage(layer.src);
      ctx.save();
      if (layer.shadow) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 10;
      }
      const radius = layer.borderRadius ?? 0;
      if (radius > 0) {
        drawRoundedRectPath(ctx, -lw / 2, -lh / 2, lw, lh, radius);
        ctx.clip();
      }
      const isLightMatte =
        layer.assetId &&
        ASSET_BY_ID[layer.assetId]?.lightMatte &&
        layer.mixBlendMode !== 'multiply';
      if (isLightMatte) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-lw / 2, -lh / 2, lw, lh);
      }
      ctx.filter = buildCssFilter(layer.filters);
      const pad = isLightMatte ? 8 : 0;
      drawImageCoverOrContain(
        ctx,
        img,
        -lw / 2 + pad,
        -lh / 2 + pad,
        Math.max(1, lw - pad * 2),
        Math.max(1, lh - pad * 2),
        layer.objectFit ?? 'cover',
      );
      ctx.restore();
    } catch {
      // skip missing asset cleanly
    }
  } else if (layer.type === 'text' && layer.text) {
    const fontSize = layer.fontSize ?? 32;
    const style = layer.italic ? 'italic' : 'normal';
    const weight = layer.fontWeight ?? 700;
    const family = getFontFamilyCss(layer.fontFamily);
    ctx.font = `${style} ${weight} ${fontSize}px ${family}`;
    ctx.fillStyle = layer.color ?? '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.textAlign = layer.textAlign ?? 'center';
    const tx = layer.textAlign === 'left' ? -lw / 2 : layer.textAlign === 'right' ? lw / 2 : 0;
    const lines = layer.text.split('\n');
    const lineHeight = fontSize * 1.15;
    const startY = -((lines.length - 1) * lineHeight) / 2;

    if ('letterSpacing' in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(
        ((layer.letterSpacing ?? 0) / 100) *
        fontSize
      ).toFixed(2)}px`;
    }

    lines.forEach((line, idx) => {
      ctx.fillText(line, tx, startY + idx * lineHeight, lw);
    });
  }

  ctx.restore();
}

export function triggerFileDownload(href: string, filename: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function downloadTextFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  triggerFileDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
