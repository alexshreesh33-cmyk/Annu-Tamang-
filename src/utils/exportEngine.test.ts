import assert from 'node:assert/strict';
import test from 'node:test';
import { MEDIA_ASSETS } from '../data/assets';
import { buildStandaloneWebsiteHtml, buildSvgExport, escapeHtml } from './exportEngine';
import { createInitialHistory } from './studioEngine';

test('escapeHtml neutralizes HTML special characters', () => {
  assert.equal(
    escapeHtml(`<script>"Alex & Annu's"</script>`),
    '&lt;script&gt;&quot;Alex &amp; Annu&#39;s&quot;&lt;/script&gt;',
  );
});

test('buildStandaloneWebsiteHtml includes both names, escaped inputs, and all media assets', () => {
  const html = buildStandaloneWebsiteHtml({
    siteTitle: 'Alex & Annu <Gallery>',
    tagline: 'Trending Motion Showcase',
    accentColor: '#D4A853',
  });
  assert.ok(html.includes('Alex Shreesh'));
  assert.ok(html.includes('Annu Tamang'));
  assert.ok(html.includes('Alex &amp; Annu &lt;Gallery&gt;'));
  for (const asset of MEDIA_ASSETS) {
    assert.ok(html.includes(escapeHtml(asset.title)), `missing asset title: ${asset.title}`);
  }
});

test('buildSvgExport produces valid SVG markup containing visible text layers', () => {
  const { present } = createInitialHistory('duo-editorial');
  const svg = buildSvgExport(present);
  assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(svg.endsWith('</svg>'));
  assert.ok(svg.includes('ALEX SHREESH'));
  assert.ok(svg.includes('ANNU TAMANG'));
});
