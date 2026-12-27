import { expect, it } from 'vitest';
import worker from './index';

it('answers an unknown API address with a JSON 404', async () => {
  const response = worker.fetch();

  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({ error: 'Not found' });
});
