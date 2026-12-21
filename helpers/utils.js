import { expect } from '@playwright/test';
import { authHeaders } from './headers.js';

export const ENDPOINTS = {
  users: '/users',
  login: '/users/login',
  me: '/users/me',
  contacts: '/contacts',
  contact: (id) => `/contacts/${id}`,
};

export async function expectStatus(res, expected, label = '') {
  if (res.status() !== expected) {
    console.log(`${label} response body:`, await res.text());
  }
  expect(res.status(), label).toBe(expected);
}

export async function parseJson(res) {
  return res.json();
}

export function verifyContact(actual, expected) {
  expect(actual._id, 'contact should have an id').toBeTruthy();
  const fields = [
    'firstName', 'lastName', 'birthdate', 'email', 'phone',
    'street1', 'street2', 'city', 'stateProvince', 'postalCode', 'country',
  ];
  for (const field of fields) {
    expect(actual[field], `field "${field}"`).toBe(expected[field]);
  }
}   // <- this closing brace was missing

// Delete must return 200, and the item must then be gone (404)
export async function verifyDeleted(request, token, path, deleteRes) {
  await expectStatus(deleteRes, 200, `DELETE ${path}`);
  const res = await request.get(path, { headers: authHeaders(token) });
  await expectStatus(res, 404, `GET ${path} after delete`);
}