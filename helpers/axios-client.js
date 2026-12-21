import axios from 'axios';
import { expect } from '@playwright/test';
import { ENDPOINTS } from './utils.js';

const BASE_URL = process.env.BASE_URL ?? 'https://thinking-tester-contact-list.herokuapp.com';

// Axios client. Pass a token for authenticated calls, or nothing for signup/login.
export function apiClient(token) {
  return axios.create({
    baseURL: BASE_URL,
    timeout: 30000, // don't hang forever if Heroku is slow
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    validateStatus: () => true, // don't throw on 4xx/5xx; tests assert the status
  });
}

// Axios version of expectStatus: res.status is a property, not a function
export function expectAxiosStatus(res, expected, label = '') {
  if (res.status !== expected) {
    console.log(`${label} response body:`, res.data);
  }
  expect(res.status, label).toBe(expected);
}

export async function registerUser(user) {
  const res = await apiClient().post(ENDPOINTS.users, user);
  expect(res.status >= 200 && res.status < 300, 'API user registration should succeed').toBeTruthy();
  return res.data;
}

export async function loginAndGetToken({ email, password }) {
  const res = await apiClient().post(ENDPOINTS.login, { email, password });
  expect(res.status >= 200 && res.status < 300, 'API login should succeed').toBeTruthy();
  return res.data.token;
}

// CREATE: asserts 201, returns the created object
export async function createEntity(api, path, data) {
  const res = await api.post(path, data);
  expectAxiosStatus(res, 201, `POST ${path}`);
  return res.data;
}

// READ / UPDATE / DELETE: return the raw response so tests choose the expected status
export const getEntity = (api, path) => api.get(path);
export const updateEntity = (api, path, data) => api.put(path, data);
export const deleteEntity = (api, path) => api.delete(path);

// Delete must return 200, and the item must then be gone (404)
export async function verifyDeletedAxios(api, path, deleteRes) {
  expectAxiosStatus(deleteRes, 200, `DELETE ${path}`);
  const res = await api.get(path);
  expectAxiosStatus(res, 404, `GET ${path} after delete`);
}