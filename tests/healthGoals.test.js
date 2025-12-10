const request = require('supertest');
const app = require('../app');
const store = require('../src/store/inMemoryStore');

beforeEach(() => store.clear());

describe('Health Goals API', () => {
  test('creates, lists, updates and deletes a health goal', async () => {
    const createRes = await request(app)
      .post('/health-goals')
      .send({ title: 'Run 5km', description: 'Run 5 km every Sunday', progress: 0 });

    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.id).toBeDefined();

    const id = createRes.body.id;

    const listRes = await request(app).get('/health-goals');
    expect(listRes.statusCode).toBe(200);
    expect(Array.isArray(listRes.body)).toBe(true);
    expect(listRes.body.length).toBe(1);

    const updateRes = await request(app)
      .put(`/health-goals/${id}`)
      .send({ progress: 40 });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.progress).toBe(40);

    const delRes = await request(app)
      .delete(`/health-goals/${id}`);
    expect(delRes.statusCode).toBe(204);

    const listAfter = await request(app).get('/health-goals');
    expect(listAfter.body.length).toBe(0);
  });

  test('validates input on create', async () => {
    const res = await request(app).post('/health-goals').send({ title: 'a' });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Validation error');
  });
});
