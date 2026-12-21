export const baseHeaders = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

export const authHeaders = (token) => ({
  ...baseHeaders,
  Authorization: `Bearer ${token}`,
});