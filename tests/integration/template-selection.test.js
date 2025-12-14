import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DocumentationGenerator } from '../../script.js';

describe('Template Selection', () => {
  let generator;

  beforeEach(() => {
    document.body.innerHTML = `
      <input id="promptInput" value="" />
      <select id="docType">
        <option value="api">API</option>
        <option value="readme">README</option>
      </select>
      <button id="generateBtn"></button>
      <button id="copyBtn"></button>
      <button id="downloadBtn"></button>
    `;
    generator = new DocumentationGenerator();
  });

  describe('useTemplate()', () => {
    it('populates prompt input with template prompt', () => {
      const promptInput = document.getElementById('promptInput');

      generator.useTemplate('api');

      expect(promptInput.value).toBe(generator.templates.api.prompt);
      expect(promptInput.value).toContain('RESTful web service');
    });

    it('updates document type dropdown', () => {
      const docType = document.getElementById('docType');

      generator.useTemplate('api');

      expect(docType.value).toBe('api');
    });

    it('scrolls input into view', () => {
      const promptInput = document.getElementById('promptInput');
      const scrollSpy = vi.fn();
      promptInput.scrollIntoView = scrollSpy;

      generator.useTemplate('api');

      expect(scrollSpy).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'center'
      });
    });

    it('focuses the prompt input', () => {
      const promptInput = document.getElementById('promptInput');
      const focusSpy = vi.fn();
      promptInput.focus = focusSpy;

      generator.useTemplate('api');

      expect(focusSpy).toHaveBeenCalled();
    });

    it('shows notification with template name', () => {
      const showNotificationSpy = vi.spyOn(generator, 'showNotification');

      generator.useTemplate('api');

      expect(showNotificationSpy).toHaveBeenCalledWith('Api template loaded!');
    });

    it('handles component template', () => {
      const promptInput = document.getElementById('promptInput');
      const docType = document.getElementById('docType');

      // Add technical option
      const option = document.createElement('option');
      option.value = 'technical';
      option.text = 'Technical';
      docType.appendChild(option);

      generator.useTemplate('component');

      expect(promptInput.value).toContain('React component');
      expect(docType.value).toBe('technical');
    });

    it('handles setup template', () => {
      const promptInput = document.getElementById('promptInput');
      const docType = document.getElementById('docType');

      // Add user-guide option to select
      const option = document.createElement('option');
      option.value = 'user-guide';
      option.text = 'User Guide';
      docType.appendChild(option);

      generator.useTemplate('setup');

      expect(promptInput.value).toContain('installation guide');
      expect(docType.value).toBe('user-guide');
    });

    it('handles invalid template type gracefully', () => {
      const promptInput = document.getElementById('promptInput');
      const originalValue = promptInput.value;

      generator.useTemplate('invalid-template');

      // Should not change anything for invalid template
      expect(promptInput.value).toBe(originalValue);
    });

    it('capitalizes template name in notification', () => {
      const showNotificationSpy = vi.spyOn(generator, 'showNotification');

      generator.useTemplate('api');

      expect(showNotificationSpy).toHaveBeenCalledWith('Api template loaded!');
    });

    it('handles templates with special characters in name', () => {
      // Add a custom template for testing
      generator.templates['test-template'] = {
        prompt: 'Test prompt',
        type: 'technical'
      };

      const promptInput = document.getElementById('promptInput');

      generator.useTemplate('test-template');

      expect(promptInput.value).toBe('Test prompt');
    });
  });

  describe('Template Card Integration', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <input id="promptInput" value="" />
        <select id="docType">
          <option value="api">API</option>
          <option value="technical">Technical</option>
          <option value="user-guide">User Guide</option>
        </select>
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
        <div class="template-card" data-template="api"></div>
        <div class="template-card" data-template="component"></div>
        <div class="template-card" data-template="setup"></div>
      `;
      generator = new DocumentationGenerator();
    });

    it('clicking API template card loads API template', () => {
      const apiCard = document.querySelector('[data-template="api"]');
      const promptInput = document.getElementById('promptInput');

      apiCard.click();

      expect(promptInput.value).toContain('RESTful web service');
    });

    it('clicking component template card loads component template', () => {
      const componentCard = document.querySelector('[data-template="component"]');
      const promptInput = document.getElementById('promptInput');

      componentCard.click();

      expect(promptInput.value).toContain('React component');
    });

    it('clicking setup template card loads setup template', () => {
      const setupCard = document.querySelector('[data-template="setup"]');
      const promptInput = document.getElementById('promptInput');

      setupCard.click();

      expect(promptInput.value).toContain('installation guide');
    });

    it('multiple template selections override previous selection', () => {
      const apiCard = document.querySelector('[data-template="api"]');
      const componentCard = document.querySelector('[data-template="component"]');
      const promptInput = document.getElementById('promptInput');

      apiCard.click();
      expect(promptInput.value).toContain('RESTful web service');

      componentCard.click();
      expect(promptInput.value).toContain('React component');
      expect(promptInput.value).not.toContain('RESTful web service');
    });
  });

  describe('Template and Generation Workflow', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <input id="promptInput" value="" />
        <select id="docType">
          <option value="api">API</option>
          <option value="technical">Technical</option>
        </select>
        <select id="tone">
          <option value="professional">Professional</option>
        </select>
        <select id="length">
          <option value="detailed">Detailed</option>
        </select>
        <button id="generateBtn"></button>
        <button id="copyBtn" style="display: none;"></button>
        <button id="downloadBtn" style="display: none;"></button>
        <div id="progressContainer" style="display: none;"></div>
        <div id="loadingOverlay" style="display: none;"></div>
        <div id="outputContent"></div>
        <div class="template-card" data-template="api"></div>
      `;
      generator = new DocumentationGenerator();
    });

    it('can select template and generate documentation', async () => {
      const apiCard = document.querySelector('[data-template="api"]');
      const outputContent = document.getElementById('outputContent');

      // Select template
      apiCard.click();

      // Generate documentation
      await generator.generateDocumentation();

      // Should have generated API documentation
      expect(outputContent.innerHTML).toContain('API Documentation');
    });

    it('template selection sets appropriate doc type for generation', async () => {
      const apiCard = document.querySelector('[data-template="api"]');
      const docType = document.getElementById('docType');
      const outputContent = document.getElementById('outputContent');

      // Select template
      apiCard.click();

      expect(docType.value).toBe('api');

      // Generate documentation
      await generator.generateDocumentation();

      // Should match the selected template type
      expect(outputContent.innerHTML).toContain('API Documentation');
    });

    it('can modify template prompt before generation', async () => {
      const apiCard = document.querySelector('[data-template="api"]');
      const promptInput = document.getElementById('promptInput');
      const outputContent = document.getElementById('outputContent');

      // Select template
      apiCard.click();

      // Modify the prompt
      promptInput.value = 'My Custom API System';

      // Generate documentation
      await generator.generateDocumentation();

      // Should include the modified prompt
      expect(outputContent.innerHTML).toContain('My Custom API System');
    });
  });
});
