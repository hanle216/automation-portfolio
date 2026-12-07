import { test, expect } from '@playwright/test';

test('@smoke products API returns a non-empty list', async ({ request }) => {
  const res = await request.get('/rest/products/search?q=');
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(Array.isArray(body.data)).toBeTruthy();
  expect(body.data.length).toBeGreaterThan(0);
});
