import { randomUUID } from 'node:crypto';

export function createUser(overrides = {}) {
  return {
    firstName: 'QA',
    lastName: 'Tester',
    //email: `sushi@example.com`,
   email: `qa-${randomUUID()}@example.com`,
    
    password: 'TestPassword123',
    ...overrides,
  };
}

export function createContact(overrides = {}) {
  const suffix = randomUUID().slice(0, 8);
  return {
    firstName: 'John',
    lastName: `Doe${suffix}`, // unique so rows can be found reliably
    birthdate: '1990-05-15',
    email: `john.${suffix}@example.com`,
    phone: '9779812345678',
    street1: '123 Main Street',
    street2: 'Apt 4',
    city: 'Kathmandu',
    stateProvince: 'Bagmati',
    postalCode: '44600',
    country: 'Nepal',
    ...overrides,
  };
}

export const fullName = (c) => `${c.firstName} ${c.lastName}`;

// Negative data sets: each entry overrides one field of a valid contact.
export const invalidContacts = [
  { title: 'empty first name', data: { firstName: '' } },
  { title: 'empty last name', data: { lastName: '' } },
  { title: 'invalid birthdate format', data: { birthdate: '15-05-1990' } },
  { title: 'invalid email format', data: { email: 'not-an-email' } },
  { title: 'phone with letters', data: { phone: 'abcdefghij' } },
  { title: 'postal code too long', data: { postalCode: '12345678901234567890' } },
];