import assert from 'node:assert/strict';
import test from 'node:test';
import { MEDIA_ASSETS } from '../data/assets';
import {
  buildCssFilter,
  createInitialHistory,
  DEFAULT_FILTERS,
  duplicateLayer,
  pushHistory,
  redoHistory,
  removeLayer,
  reorderLayer,
  STUDIO_TEMPLATES,
  undoHistory,
  updateLayer,
} from './studioEngine';

test('media catalog includes all 10 attached assets plus Pokhara views with unique ids and valid URLs', () => {
  assert.equal(MEDIA_ASSETS.length, 12);
  const ids = new Set(MEDIA_ASSETS.map((a) => a.id));
  assert.equal(ids.size, 12);
  for (const asset of MEDIA_ASSETS) {
    assert.ok(
      asset.url.startsWith('/assets/aistudio/') || asset.url.startsWith('/src/assets/images/'),
      `invalid url: ${asset.url}`,
    );
  }
  const videos = MEDIA_ASSETS.filter((a) => a.type === 'video');
  assert.equal(videos.length, 2);
});

test('templates all include valid aspect presets and non-empty layers', () => {
  assert.ok(STUDIO_TEMPLATES.length >= 4);
  for (const tpl of STUDIO_TEMPLATES) {
    assert.ok(tpl.doc.layers.length >= 3);
    assert.ok(['16:9', '1:1', '4:5', '9:16'].includes(tpl.doc.aspect));
  }
});

test('undo and redo history restores exact document snapshots', () => {
  const h0 = createInitialHistory('duo-editorial');
  const firstLayer = h0.present.layers[0];
  const modified = updateLayer(h0.present, firstLayer.id, { x: 64, y: 72 });
  const h1 = pushHistory(h0, modified);
  assert.equal(h1.present.layers[0].x, 64);
  assert.equal(h1.past.length, 1);

  const undone = undoHistory(h1);
  assert.equal(undone.present.layers[0].x, firstLayer.x);
  assert.equal(undone.future.length, 1);

  const redone = redoHistory(undone);
  assert.equal(redone.present.layers[0].x, 64);
  assert.equal(redone.future.length, 0);
});

test('duplicate, reorder, and remove layer operations behave deterministically', () => {
  const h = createInitialHistory('alex-spotlight');
  const originalCount = h.present.layers.length;
  const targetId = h.present.layers[0].id;

  const { doc: withCopy, newLayerId } = duplicateLayer(h.present, targetId);
  assert.ok(newLayerId);
  assert.equal(withCopy.layers.length, originalCount + 1);

  const reordered = reorderLayer(withCopy, targetId, 'up');
  assert.equal(reordered.layers[1].id, targetId);

  const removed = removeLayer(reordered, newLayerId);
  assert.equal(removed.layers.length, originalCount);
});

test('buildCssFilter outputs valid CSS filter chain', () => {
  const css = buildCssFilter({ ...DEFAULT_FILTERS, contrast: 120, sepia: 15 });
  assert.ok(css.includes('brightness(100%)'));
  assert.ok(css.includes('contrast(120%)'));
  assert.ok(css.includes('sepia(15%)'));
});
