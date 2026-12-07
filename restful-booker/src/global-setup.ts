import { request } from '@playwright/test';
import 'dotenv/config';

/** Fail fast with a clear message if the public API is down, instead of N confusing test failures. */
export default async function globalSetup() {
  const baseURL = process.env.BASE_URL ?? 'https://restful-booker.herokuapp.com';
  const ctx = await request.newContext({ baseURL });
  const res = await ctx.get('/ping');
  await ctx.dispose();
  if (res.status() !== 201) {
    throw new Error(`Health-check failed: GET ${baseURL}/ping returned ${res.status()} — SUT is down, aborting suite.`);
  }
}
