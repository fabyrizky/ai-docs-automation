import { beforeEach, vi } from 'vitest';

// Mock browser APIs
beforeEach(() => {
  // Mock navigator.clipboard
  Object.assign(navigator, {
    clipboard: {
      writeText: vi.fn(() => Promise.resolve()),
    },
  });

  // Mock navigator.serviceWorker
  Object.assign(navigator, {
    serviceWorker: {
      register: vi.fn(() => Promise.resolve()),
    },
  });

  // Mock URL.createObjectURL and URL.revokeObjectURL
  global.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
  global.URL.revokeObjectURL = vi.fn();

  // Mock scrollIntoView
  Element.prototype.scrollIntoView = vi.fn();

  // Mock alert
  global.alert = vi.fn();

  // Clear DOM between tests
  document.body.innerHTML = '';
  document.head.innerHTML = '';
});
