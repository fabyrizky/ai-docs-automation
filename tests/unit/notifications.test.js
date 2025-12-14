import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DocumentationGenerator } from '../../script.js';

describe('Notification System', () => {
  let generator;

  beforeEach(() => {
    document.body.innerHTML = `
      <button id="generateBtn"></button>
      <button id="copyBtn"></button>
      <button id="downloadBtn"></button>
    `;
    generator = new DocumentationGenerator();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('showNotification()', () => {
    it('creates notification element in DOM', () => {
      generator.showNotification('Test message');

      const notifications = document.querySelectorAll('div');
      const hasNotification = Array.from(notifications).some(el =>
        el.textContent === 'Test message'
      );

      expect(hasNotification).toBe(true);
    });

    it('displays the message text', () => {
      const message = 'Documentation copied successfully!';
      generator.showNotification(message);

      const notifications = document.querySelectorAll('div');
      const notification = Array.from(notifications).find(el =>
        el.textContent === message
      );

      expect(notification).toBeDefined();
      expect(notification.textContent).toBe(message);
    });

    it('applies success styling by default', () => {
      generator.showNotification('Success message');

      const notifications = document.querySelectorAll('div');
      const notification = Array.from(notifications).find(el =>
        el.textContent === 'Success message'
      );

      expect(notification.style.cssText).toContain('var(--success)');
    });

    it('applies error styling when type is error', () => {
      generator.showNotification('Error message', 'error');

      const notifications = document.querySelectorAll('div');
      const notification = Array.from(notifications).find(el =>
        el.textContent === 'Error message'
      );

      expect(notification.style.cssText).toContain('var(--error)');
    });

    it('positions notification fixed at top right', () => {
      generator.showNotification('Test');

      const notifications = document.querySelectorAll('div');
      const notification = Array.from(notifications).find(el =>
        el.textContent === 'Test'
      );

      expect(notification.style.position).toBe('fixed');
      expect(notification.style.top).toBe('20px');
      expect(notification.style.right).toBe('20px');
    });

    it('sets high z-index for overlay', () => {
      generator.showNotification('Test');

      const notifications = document.querySelectorAll('div');
      const notification = Array.from(notifications).find(el =>
        el.textContent === 'Test'
      );

      expect(notification.style.zIndex).toBe('1000');
    });

    it('applies slideIn animation', () => {
      generator.showNotification('Test');

      const notifications = document.querySelectorAll('div');
      const notification = Array.from(notifications).find(el =>
        el.textContent === 'Test'
      );

      expect(notification.style.animation).toContain('slideIn');
    });

    it('removes notification after 3 seconds', () => {
      generator.showNotification('Test');

      let notification = Array.from(document.querySelectorAll('div')).find(el =>
        el.textContent === 'Test'
      );
      expect(notification).toBeDefined();

      // Fast-forward time by 3000ms
      vi.advanceTimersByTime(3000);

      // Notification should still exist but have slideOut animation
      notification = Array.from(document.querySelectorAll('div')).find(el =>
        el.textContent === 'Test'
      );
      expect(notification.style.animation).toContain('slideOut');

      // Fast-forward another 300ms for removal
      vi.advanceTimersByTime(300);

      // Notification should be removed from DOM
      notification = Array.from(document.querySelectorAll('div')).find(el =>
        el.textContent === 'Test'
      );
      expect(notification).toBeUndefined();
    });

    it('handles multiple notifications', () => {
      generator.showNotification('First message');
      generator.showNotification('Second message');

      const notifications = Array.from(document.querySelectorAll('div'));
      const firstExists = notifications.some(el => el.textContent === 'First message');
      const secondExists = notifications.some(el => el.textContent === 'Second message');

      expect(firstExists).toBe(true);
      expect(secondExists).toBe(true);
    });

    it('handles empty message', () => {
      generator.showNotification('');

      const notifications = document.querySelectorAll('div');
      const emptyNotification = Array.from(notifications).find(el =>
        el.textContent === ''
      );

      expect(emptyNotification).toBeDefined();
    });

    it('handles special characters in message', () => {
      const message = 'Message with <special> & "characters"';
      generator.showNotification(message);

      const notifications = document.querySelectorAll('div');
      const notification = Array.from(notifications).find(el =>
        el.textContent === message
      );

      expect(notification).toBeDefined();
    });

    it('handles very long messages', () => {
      const longMessage = 'A'.repeat(1000);
      generator.showNotification(longMessage);

      const notifications = document.querySelectorAll('div');
      const notification = Array.from(notifications).find(el =>
        el.textContent === longMessage
      );

      expect(notification).toBeDefined();
    });
  });

  describe('displayError()', () => {
    it('displays error message in output content', () => {
      document.body.innerHTML += '<div id="outputContent"></div>';

      generator.displayError('Something went wrong');

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).toContain('Something went wrong');
      expect(outputContent.innerHTML).toContain('Error:');
    });

    it('includes error emoji', () => {
      document.body.innerHTML += '<div id="outputContent"></div>';

      generator.displayError('Test error');

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).toContain('⚠️');
    });

    it('includes helpful guidance text', () => {
      document.body.innerHTML += '<div id="outputContent"></div>';

      generator.displayError('Test error');

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).toContain('Please check your input and try again');
    });

    it('styles error with error color variable', () => {
      document.body.innerHTML += '<div id="outputContent"></div>';

      generator.displayError('Test error');

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).toContain('var(--error)');
    });

    it('handles empty error message', () => {
      document.body.innerHTML += '<div id="outputContent"></div>';

      generator.displayError('');

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).toContain('Error:');
    });

    it('handles special characters in error message', () => {
      document.body.innerHTML += '<div id="outputContent"></div>';

      generator.displayError('Error with <script>alert("xss")</script>');

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).toContain('Error with');
    });
  });
});
