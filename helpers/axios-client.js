import axios from 'axios';

const BASE_URL = process.env.BASE_URL ?? 'https://thinking-tester-contact-list.herokuapp.com';

export function apiClient(token) {
  return axios.create({
    baseURL: BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    validateStatus: () => true, // don't throw on 4xx/5xx; let tests assert the status
  });
}

export const createEntity = (api, path, data) => api.post(path, data);
export const getEntity    = (api, path)       => api.get(path);
export const updateEntity = (api, path, data) => api.put(path, data);
export const deleteEntity = (api, path)       => api.delete(path);