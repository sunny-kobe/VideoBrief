import assert from 'node:assert/strict';
import test from 'node:test';
import { commonsRights, dedupeSignalMediaUrls, parseFeed, signalBrief, stripSignalMarkup } from '../src/dailySignalServer';

test('removes RSS markup before a summary enters a brief', () => {
  assert.equal(stripSignalMarkup('<img src="hero.png"><p>Gemini Omni makes video creation easier.</p>'), 'Gemini Omni makes video creation easier.');
});

test('keeps the largest variant of one topical image', () => {
  const values = dedupeSignalMediaUrls([
    'https://storage.example.com/hero.max-600x600.format-webp.webp',
    'https://storage.example.com/hero.width-1300.png',
    'https://storage.example.com/second.width-800.png',
  ]);
  assert.deepEqual(values, [
    'https://storage.example.com/hero.width-1300.png',
    'https://storage.example.com/second.width-800.png',
  ]);
});

test('one malformed RSS date does not lose the feed or turn unknown dates into today', () => {
  const xml = ['invalid', '', '2026-01-01'].map((date, i) =>
    `<item><title>Title ${i}</title><link>https://example.org/${i}</link><pubDate>${date}</pubDate></item>`).join('');
  const entries = parseFeed(`<rss>${xml}</rss>`, { label: 'example', url: 'https://example.org', kind: 'rss' });
  assert.deepEqual(entries.map(entry => entry.publishedAt), ['', '', '2026-01-01T00:00:00.000Z']);
});

test('new developer projects use the default landscape brief and a license label is not clearance', () => {
  const brief = signalBrief({ title: '产品更新', summary: '变动', sources: [] });
  assert.equal(brief.aspectRatio, '16:9');
  assert.doesNotMatch(brief.platform, /小红书|Shorts/);
  assert.equal(commonsRights({ license: '', artist: '' }).rightsStatus, 'review_required');
  const metadata = commonsRights({ license: 'CC BY', artist: '作者甲' });
  assert.equal(metadata.rightsStatus, 'review_required');
  assert.match(metadata.rightsNote, /CC BY.*作者甲/);
});
