import { test, expect } from '@playwright/test';

test('@smoke valid credentials return a token', async ({ request }) => {
  const res = await request.post('/auth', {
    data: { username: process.env.RB_USERNAME ?? 'admin', password: process.env.RB_PASSWORD ?? 'password123' },
  });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(typeof body.token).toBe('string');
  expect(body.token.length).toBeGreaterThan(0);
});
