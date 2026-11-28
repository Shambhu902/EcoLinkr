const { describe, it } = require('node:test');
const assert = require('node:assert');

const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:4000';

describe('Integration Tests: API Gateway, Microservice Routing & Security Hardening', () => {
  it('GET /health returns 200 and healthy status for all microservices', async () => {
    const res = await fetch(`${GATEWAY_URL}/health`);
    assert.strictEqual(res.status, 200);

    const body = await res.json();
    assert.strictEqual(body.service, 'gateway');
    assert.strictEqual(body.status, 'running');
    assert.strictEqual(body.services.auth.status, 'running');
    assert.strictEqual(body.services.catalog.status, 'running');
    assert.strictEqual(body.services.marketplace.status, 'running');
    assert.strictEqual(body.services.ai.status, 'running');
  });

  it('Gateway correctly routes requests to the Catalog microservice', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/catalog/categories`);
    assert.strictEqual(res.status, 200);

    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.categories));
    assert.ok(body.categories.length > 0);
    assert.ok(body.categories.some((c) => c.name.includes('Circuit') || c.id.includes('circuit')));
  });

  it('Gateway correctly routes requests to the Marketplace microservice', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/marketplace/stats`);
    assert.strictEqual(res.status, 200);

    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(typeof body.stats.totalListings === 'number');
    assert.ok(typeof body.stats.activeListings === 'number');
    assert.ok(typeof body.stats.totalTransactions === 'number');
  });

  it('Gateway rejects unauthenticated requests to protected endpoints with 401 Unauthorized', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/auth/profile`);
    assert.strictEqual(res.status, 401);

    const body = await res.json();
    assert.strictEqual(body.success, false);
    assert.ok(body.message.includes('Authentication required') || body.message.includes('token'));
  });

  it('SECURITY TEST: Prevents Header Spoofing & Role Escalation Attacks', async () => {
    // An attacker attempts to forge admin headers without a valid JWT token
    const res = await fetch(`${GATEWAY_URL}/api/auth/users`, {
      method: 'GET',
      headers: {
        'x-user-id': 'spoofed-attacker-id',
        'x-user-role': 'ADMIN',
        'x-user-email': 'attacker@malicious.org',
        'x-user-name': 'Attacker',
      },
    });

    // The Gateway MUST strip these headers, causing downstream auth middleware to reject with 401
    assert.strictEqual(res.status, 401);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  it('Gateway handles invalid endpoints cleanly with 404 status', async () => {
    const res = await fetch(`${GATEWAY_URL}/api/unknown-endpoint-${Date.now()}`);
    assert.strictEqual(res.status, 404);
  });

  it('Gateway includes CORS headers for cross-origin frontend support', async () => {
    const res = await fetch(`${GATEWAY_URL}/health`, {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:3000',
        'Access-Control-Request-Method': 'GET',
      },
    });
    // CORS preflight returns 204 or 200 with Access-Control-Allow-Origin
    assert.ok(res.status === 200 || res.status === 204);
    const allowOrigin = res.headers.get('access-control-allow-origin');
    assert.ok(allowOrigin === '*' || allowOrigin === 'http://localhost:3000');
  });
});
