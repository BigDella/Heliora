import { rest } from 'msw';

export const handlers = [
  rest.get('*/records', async (_req, res, ctx) => {
    await new Promise((resolve) => setTimeout(resolve, 25));
    return res(ctx.json([]));
  }),
  rest.get('*/appointments', async (_req, res, ctx) => {
    await new Promise((resolve) => setTimeout(resolve, 25));
    return res(ctx.json([]));
  }),
  rest.get('*/doctors', async (_req, res, ctx) => {
    await new Promise((resolve) => setTimeout(resolve, 25));
    return res(ctx.json([]));
  }),
];
