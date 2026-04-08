// k6 Load Testing Configuration for NEXORA Platform
// Run: k6 run load-test.js
// Docs: https://k6.io/docs/

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const loginDuration = new Trend('login_duration');

// Test configuration
export const options = {
  // Stages: ramp up → sustained load → ramp down
  stages: [
    { duration: '30s', target: 10 },   // Warm up: 10 users
    { duration: '1m', target: 50 },    // Ramp up: 50 users
    { duration: '3m', target: 50 },    // Sustained: 50 users for 3 min
    { duration: '1m', target: 100 },   // Peak: 100 users
    { duration: '2m', target: 100 },   // Sustained peak
    { duration: '30s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],  // 95% of requests under 2s
    http_req_failed: ['rate<0.01'],      // Error rate under 1%
    errors: ['rate<0.05'],               // Custom error rate under 5%
  },
};

const BASE_URL = __ENV.API_URL || 'https://localhost:5001';
const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'admin@nexora.com';
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || 'Admin@123';

// ── Setup: Login and get JWT ──
export function setup() {
  const loginRes = http.post(`${BASE_URL}/api/auth/admin/login`, JSON.stringify({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  }), {
    headers: { 'Content-Type': 'application/json' },
  });

  check(loginRes, { 'login succeeded': (r) => r.status === 200 });

  const body = JSON.parse(loginRes.body);
  return { token: body.accessToken || body.token };
}

// ── Test Scenarios ──
export default function (data) {
  const headers = {
    Authorization: `Bearer ${data.token}`,
    'Content-Type': 'application/json',
  };

  // 1. Health check (no auth)
  const healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, { 'health OK': (r) => r.status === 200 });

  // 2. Get admins list (paginated)
  const adminsRes = http.get(`${BASE_URL}/api/admins?page=1&pageSize=20`, { headers });
  check(adminsRes, { 'admins list OK': (r) => r.status === 200 });
  errorRate.add(adminsRes.status !== 200);

  // 3. Get editions
  const editionsRes = http.get(`${BASE_URL}/api/editions?page=1&pageSize=20`, { headers });
  check(editionsRes, { 'editions OK': (r) => r.status === 200 });

  // 4. Get features
  const featuresRes = http.get(`${BASE_URL}/api/features?page=1&pageSize=50`, { headers });
  check(featuresRes, { 'features OK': (r) => r.status === 200 });

  // 5. Get tenants
  const tenantsRes = http.get(`${BASE_URL}/api/tenants?page=1&pageSize=20`, { headers });
  check(tenantsRes, { 'tenants OK': (r) => r.status === 200 });

  // 6. Get roles
  const rolesRes = http.get(`${BASE_URL}/api/roles?page=1&pageSize=20`, { headers });
  check(rolesRes, { 'roles OK': (r) => r.status === 200 });

  // 7. Get dashboard
  const dashboardRes = http.get(`${BASE_URL}/api/dashboard`, { headers });
  check(dashboardRes, { 'dashboard OK': (r) => r.status === 200 });

  // Simulate user think time
  sleep(1);
}

// ── Teardown ──
export function teardown(data) {
  console.log('Load test complete. Token used:', data.token ? 'yes' : 'no');
}
