import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { webcrypto } from 'crypto';

vi.mock('next/font/local', () => ({
  default: vi.fn(() => ({
    className: 'font-open-sans-test',
    style: { fontFamily: 'Open Sans' },
    variable: 'font-open-sans-variable-test',
  })),
}));

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock environment variables (vitest automatically sets NODE_ENV=test)

// Mock IntersectionObserver
global.IntersectionObserver = class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  root = null;
  rootMargin = "";
  thresholds = [];
  takeRecords = vi.fn(() => []);
} as unknown as typeof IntersectionObserver;

// Mock ResizeObserver
global.ResizeObserver = class MockResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
} as unknown as typeof ResizeObserver;

// Mock crypto API for auth tests
if (!global.crypto) {
  global.crypto = webcrypto as unknown as Crypto;
}

// Mock fetch if needed
if (!global.fetch) {
  global.fetch = vi.fn() as unknown as typeof fetch;
}
