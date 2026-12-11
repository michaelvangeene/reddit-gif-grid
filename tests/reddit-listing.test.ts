import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error Node's native TypeScript runner needs the explicit extension.
import { linkPosts, listingUrl, nextMediaPage } from '../src/lib/reddit-listing.ts';

test('saved and upvoted request different Reddit listings and safely encode the cursor', () => {
  const saved = new URL(listingUrl('saved', 'user-name', 50, 't3_1&raw=0'));
  assert.equal(saved.pathname, '/user/user-name/saved');
  assert.equal(saved.searchParams.get('after'), 't3_1&raw=0');
  assert.equal(saved.searchParams.get('raw_json'), '1');
  assert.equal(new URL(listingUrl('upvoted', 'user-name', 100)).pathname, '/user/user-name/upvoted');
});

test('saved comments and malformed posts are not sent to media filters', () => {
  const post = { id: 'one', url: 'https://example.test/clip.mp4' };
  assert.deepEqual(linkPosts([
    { kind: 't1', data: { id: 'comment' } },
    { kind: 't3', data: post },
    { kind: 't3', data: { id: 'bad' } },
  ]), [post]);
});

test('pages of saved comments do not hide videos on subsequent pages', async () => {
  const seen: (string | null)[] = [];
  const result = await nextMediaPage(async (cursor: string | null) => {
    seen.push(cursor);
    return cursor ? { items: ['video'], after: 'more' } : { items: [], after: 'next' };
  }, null);
  assert.deepEqual(seen, [null, 'next']);
  assert.deepEqual(result, { items: ['video'], after: 'more' });
  await assert.rejects(nextMediaPage(async () => ({ items: [], after: 'same' }), 'same'), /herhaalde/);
});
