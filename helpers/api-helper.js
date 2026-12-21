import { expect } from '@playwright/test';
import { authHeaders, baseHeaders } from './headers.js';
import { ENDPOINTS, expectStatus, parseJson } from './utils.js';

export async function loginAndGetToken(request, { email, password }) {
  const res = await request.post(ENDPOINTS.login, {
    headers: baseHeaders,
    data: { email, password },
  });
  expect(res.ok(), 'API login should succeed').toBeTruthy();
  return (await parseJson(res)).token;
}

export async function createEntity(request, token, path, data) {
  const res = await request.post(path, { headers: authHeaders(token), data });
  await expectStatus(res, 201, `POST ${path}`);
  return parseJson(res);
}

export async function getEntity(request, token, path) {
  return request.get(path, { headers: authHeaders(token) });
}

export async function updateEntity(request, token, path, data) {
  return request.put(path, { headers: authHeaders(token), data });
}

export async function deleteEntity(request, token, path) {
  return request.delete(path, { headers: authHeaders(token) });
}