import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateReadingTime,
  parseMarkdownBlocks,
  sanitizeUrl,
  slugify,
  tokenizeInlineMarkdown,
} from './markdown';

test('slugify produces clean URL slugs', () => {
  assert.equal(slugify('Singer Intune Autopilot Migration!'), 'singer-intune-autopilot-migration');
  assert.equal(slugify('  LAN / WAN Setup -- 2026  '), 'lan-wan-setup-2026');
});

test('estimateReadingTime enforces minimum 1 minute and scales with word count', () => {
  assert.equal(estimateReadingTime('short note'), 1);
  const words = new Array(450).fill('network').join(' ');
  assert.equal(estimateReadingTime(words), 3);
});

test('sanitizeUrl blocks dangerous schemes and permits safe ones', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(sanitizeUrl('//evil.com/phish'), null);
  assert.equal(sanitizeUrl('https://github.com/example'), 'https://github.com/example');
  assert.equal(sanitizeUrl('mailto:sagorroy3188@gmail.com'), 'mailto:sagorroy3188@gmail.com');
  assert.equal(sanitizeUrl('/uploads/photo.png'), '/uploads/photo.png');
});

test('parseMarkdownBlocks parses headings, lists, blockquotes, and fenced code blocks', () => {
  const md = [
    '## Overview',
    'Intro paragraph.',
    '',
    '```powershell',
    'ipconfig /all',
    '```',
    '',
    '> Important note',
    '',
    '- Item A',
    '- Item B',
  ].join('\n');

  const blocks = parseMarkdownBlocks(md);
  assert.equal(blocks.length, 5);
  assert.deepEqual(blocks[0], { type: 'heading', level: 2, text: 'Overview' });
  assert.deepEqual(blocks[1], { type: 'paragraph', text: 'Intro paragraph.' });
  assert.deepEqual(blocks[2], { type: 'code', language: 'powershell', code: 'ipconfig /all' });
  assert.deepEqual(blocks[3], { type: 'blockquote', text: 'Important note' });
  assert.deepEqual(blocks[4], { type: 'ul', items: ['Item A', 'Item B'] });
});

test('tokenizeInlineMarkdown neutralizes unsafe link schemes', () => {
  const tokens = tokenizeInlineMarkdown('Click [here](javascript:alert(1)) and **verify**');
  assert.equal(tokens[1].type, 'text');
  assert.equal(tokens[1].type === 'text' ? tokens[1].value : '', 'here');
  assert.deepEqual(tokens[3], { type: 'bold', value: 'verify' });
});
