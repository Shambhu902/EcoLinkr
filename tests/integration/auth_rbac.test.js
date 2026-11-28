const { describe, it, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('../../backend/marketplace/node_modules/mongoose');

const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:4000';
const MONGO_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://00511ghost_db_user:iLxd67GByiOK9Co4@lvl0.jburfhu.mongodb.net/ecolinkr_auth?retryWrites=true&w=majority&appName=lvl0';

describe('Integration Tests: Authentication, Token Security & Role-Based Access Control (RBAC)', () => {
  const testCollectorEmail = `test.rbac.collector.${Date.now()}@ecolinkr-test.internal`;
  const testPassword = 'Password123#Secure';
  let collectorToken = null;
  let collectorId = null;

  after(async () => {
    // Clean up created test user from database
    try {
      const conn = await mongoose.createConnection(MONGO_URI).asPromise();
      await conn.collection('users').deleteOne({ email: testCollectorEmail });
      await conn.close();
    } catch (e) {
      console.error('Error cleaning up RBAC test user:', e.message);
    }
  });

  it('rejects public registration attempts with ADMIN role (400 or 403 Forbidden)', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Malicious Admin Wannabe',
        email: `fake.admin.${Date.now()}@ecolinkr-test.internal`,
        password: 'Password123#Secure',
        role: 'ADMIN',
      }),
    });

    assert.ok([400, 403].includes(res.status));
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  it('rejects admin registration with an invalid secret key (403 Forbidden)', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/register-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Unauthorized Admin',
        email: `unauth.admin.${Date.now()}@ecolinkr-test.internal`,
        password: 'Password123#Secure',
        adminSecretKey: 'WRONG_SECRET_KEY',
      }),
    });

    assert.strictEqual(res.status, 403);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  it('rejects registration with invalid or missing required parameters (400 Bad Request)', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: '',
        email: 'not-an-email',
        password: 'short',
        role: 'COLLECTOR',
      }),
    });

    assert.strictEqual(res.status, 400);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  it('successfully registers a genuine collector account (201 Created)', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'RBAC Test Collector',
        email: testCollectorEmail,
        password: testPassword,
        role: 'COLLECTOR',
        phone: '+919876543210',
        city: 'Mumbai',
        state: 'Maharashtra',
      }),
    });

    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.token);
    assert.strictEqual(body.user.email, testCollectorEmail);
    assert.strictEqual(body.user.role, 'COLLECTOR');

    collectorToken = body.token;
    collectorId = body.user._id || body.user.id;
  });

  it('authenticates collector login with valid credentials (200 OK)', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testCollectorEmail,
        password: testPassword,
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.token);
    assert.strictEqual(body.user.role, 'COLLECTOR');
  });

  it('rejects login with invalid credentials (401 Unauthorized)', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testCollectorEmail,
        password: 'IncorrectPassword!#123',
      }),
    });

    assert.strictEqual(res.status, 401);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  it('allows collector to access own profile endpoint with JWT (200 OK)', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/profile`, {
      headers: {
        Authorization: `Bearer ${collectorToken}`,
      },
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.user.email, testCollectorEmail);
  });

  it('ENFORCES RBAC: Prevents Collector from accessing Admin-only user list (403 Forbidden)', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/users`, {
      headers: {
        Authorization: `Bearer ${collectorToken}`,
      },
    });

    assert.strictEqual(res.status, 403);
    const body = await res.json();
    assert.strictEqual(body.success, false);
    assert.ok(body.message.includes('Forbidden') || body.message.includes('ADMIN'));
  });
});
