import { handlers } from '@/__mocks__/handlers';

describe('MSW network handlers', () => {
  it('registers network handlers for records, appointments, and doctors', () => {
    expect(handlers).toHaveLength(3);
    expect(handlers.map((handler) => handler.info.method)).toEqual(['GET', 'GET', 'GET']);
  });
});
