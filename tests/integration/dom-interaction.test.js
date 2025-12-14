import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DocumentationGenerator } from '../../script.js';

describe('DOM Interaction', () => {
  describe('Event Listener Binding', () => {
    it('binds click event to generate button', () => {
      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
      `;

      const generator = new DocumentationGenerator();
      const generateBtn = document.getElementById('generateBtn');
      const generateSpy = vi.spyOn(generator, 'generateDocumentation');

      generateBtn.click();

      expect(generateSpy).toHaveBeenCalled();
    });

    it('binds click event to copy button', () => {
      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
      `;

      const generator = new DocumentationGenerator();
      const copyBtn = document.getElementById('copyBtn');
      const copySpy = vi.spyOn(generator, 'copyToClipboard');

      copyBtn.click();

      expect(copySpy).toHaveBeenCalled();
    });

    it('binds click event to download button', () => {
      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
      `;

      const generator = new DocumentationGenerator();
      const downloadBtn = document.getElementById('downloadBtn');
      const downloadSpy = vi.spyOn(generator, 'downloadMarkdown');

      downloadBtn.click();

      expect(downloadSpy).toHaveBeenCalled();
    });

    it('binds click events to all template cards', () => {
      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
        <div class="template-card" data-template="api"></div>
        <div class="template-card" data-template="component"></div>
        <div class="template-card" data-template="setup"></div>
      `;

      const generator = new DocumentationGenerator();
      const templateSpy = vi.spyOn(generator, 'useTemplate');

      const cards = document.querySelectorAll('.template-card');

      cards[0].click();
      expect(templateSpy).toHaveBeenCalledWith('api');

      cards[1].click();
      expect(templateSpy).toHaveBeenCalledWith('component');

      cards[2].click();
      expect(templateSpy).toHaveBeenCalledWith('setup');

      expect(templateSpy).toHaveBeenCalledTimes(3);
    });
  });

  describe('Constructor Initialization', () => {
    it('initializes with isModelLoaded as false', () => {
      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
      `;

      const generator = new DocumentationGenerator();

      expect(generator.isModelLoaded).toBe(false);
    });

    it('initializes generator as null', () => {
      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
      `;

      const generator = new DocumentationGenerator();

      expect(generator.generator).toBeNull();
    });

    it('loads templates on initialization', () => {
      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
      `;

      const generator = new DocumentationGenerator();

      expect(generator.templates).toBeDefined();
      expect(generator.templates).toHaveProperty('api');
      expect(generator.templates).toHaveProperty('component');
      expect(generator.templates).toHaveProperty('setup');
    });

    it('calls initializeEventListeners on construction', () => {
      const initSpy = vi.spyOn(DocumentationGenerator.prototype, 'initializeEventListeners');

      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
      `;

      new DocumentationGenerator();

      expect(initSpy).toHaveBeenCalled();

      initSpy.mockRestore();
    });

    it('calls loadTemplates on construction', () => {
      const loadSpy = vi.spyOn(DocumentationGenerator.prototype, 'loadTemplates');

      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
      `;

      new DocumentationGenerator();

      expect(loadSpy).toHaveBeenCalled();

      loadSpy.mockRestore();
    });
  });

  describe('DOM Element Access', () => {
    it('finds all required input elements', () => {
      document.body.innerHTML = `
        <input id="promptInput" />
        <select id="docType"></select>
        <select id="tone"></select>
        <select id="length"></select>
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
        <div id="progressContainer"></div>
        <div id="loadingOverlay"></div>
        <div id="outputContent"></div>
      `;

      const promptInput = document.getElementById('promptInput');
      const docType = document.getElementById('docType');
      const tone = document.getElementById('tone');
      const length = document.getElementById('length');
      const generateBtn = document.getElementById('generateBtn');
      const copyBtn = document.getElementById('copyBtn');
      const downloadBtn = document.getElementById('downloadBtn');
      const progressContainer = document.getElementById('progressContainer');
      const loadingOverlay = document.getElementById('loadingOverlay');
      const outputContent = document.getElementById('outputContent');

      expect(promptInput).not.toBeNull();
      expect(docType).not.toBeNull();
      expect(tone).not.toBeNull();
      expect(length).not.toBeNull();
      expect(generateBtn).not.toBeNull();
      expect(copyBtn).not.toBeNull();
      expect(downloadBtn).not.toBeNull();
      expect(progressContainer).not.toBeNull();
      expect(loadingOverlay).not.toBeNull();
      expect(outputContent).not.toBeNull();
    });
  });

  describe('Button State Management', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <input id="promptInput" value="Test" />
        <select id="docType">
          <option value="api">API</option>
        </select>
        <select id="tone">
          <option value="professional">Professional</option>
        </select>
        <select id="length">
          <option value="brief">Brief</option>
        </select>
        <button id="generateBtn"></button>
        <button id="copyBtn" style="display: none;"></button>
        <button id="downloadBtn" style="display: none;"></button>
        <div id="progressContainer" style="display: none;"></div>
        <div id="loadingOverlay" style="display: none;"></div>
        <div id="outputContent"></div>
      `;
    });

    it('action buttons are hidden initially', () => {
      const copyBtn = document.getElementById('copyBtn');
      const downloadBtn = document.getElementById('downloadBtn');

      expect(copyBtn.style.display).toBe('none');
      expect(downloadBtn.style.display).toBe('none');
    });

    it('action buttons are shown after generation', async () => {
      const generator = new DocumentationGenerator();
      const copyBtn = document.getElementById('copyBtn');
      const downloadBtn = document.getElementById('downloadBtn');

      await generator.generateDocumentation();

      expect(copyBtn.style.display).toBe('flex');
      expect(downloadBtn.style.display).toBe('flex');
    });

    it('generate button is enabled initially', () => {
      new DocumentationGenerator();
      const generateBtn = document.getElementById('generateBtn');

      expect(generateBtn.disabled).toBe(false);
    });
  });

  describe('Progress Indicator', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <input id="promptInput" value="Test" />
        <select id="docType">
          <option value="api">API</option>
        </select>
        <select id="tone">
          <option value="professional">Professional</option>
        </select>
        <select id="length">
          <option value="brief">Brief</option>
        </select>
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
        <div id="progressContainer" style="display: none;"></div>
        <div id="loadingOverlay" style="display: none;"></div>
        <div id="outputContent"></div>
      `;
    });

    it('progress container is hidden initially', () => {
      const progressContainer = document.getElementById('progressContainer');
      expect(progressContainer.style.display).toBe('none');
    });

    it('loading overlay is hidden initially', () => {
      const loadingOverlay = document.getElementById('loadingOverlay');
      expect(loadingOverlay.style.display).toBe('none');
    });

    it('progress container is hidden after generation', async () => {
      const generator = new DocumentationGenerator();
      const progressContainer = document.getElementById('progressContainer');

      await generator.generateDocumentation();

      expect(progressContainer.style.display).toBe('none');
    });

    it('loading overlay is hidden after AI initialization', async () => {
      const generator = new DocumentationGenerator();
      const loadingOverlay = document.getElementById('loadingOverlay');

      await generator.initializeAI();

      expect(loadingOverlay.style.display).toBe('none');
    });
  });

  describe('Output Display', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
        <div id="outputContent"></div>
      `;
    });

    it('output is empty initially', () => {
      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).toBe('');
    });

    it('output contains HTML after displaying result', () => {
      const generator = new DocumentationGenerator();
      const outputContent = document.getElementById('outputContent');

      generator.displayResult('# Test\n\nContent');

      expect(outputContent.innerHTML).not.toBe('');
      expect(outputContent.innerHTML).toContain('generated-content');
    });

    it('output contains error styling when displaying error', () => {
      const generator = new DocumentationGenerator();
      const outputContent = document.getElementById('outputContent');

      generator.displayError('Test error');

      expect(outputContent.innerHTML).toContain('error-message');
      expect(outputContent.innerHTML).toContain('var(--error)');
    });
  });

  describe('Style Injection', () => {
    it('injects CSS animations into document head', () => {
      // The script.js file adds animations to the head
      // This happens when the module is loaded
      const styles = document.querySelectorAll('style');

      // Should have at least one style tag (from script.js)
      expect(styles.length).toBeGreaterThan(0);
    });
  });

  describe('Scrolling Behavior', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <input id="promptInput" />
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
        <div id="outputContent"></div>
      `;
    });

    it('scrolls output into view when displaying result', () => {
      const generator = new DocumentationGenerator();
      const outputContent = document.getElementById('outputContent');
      const scrollSpy = vi.fn();
      outputContent.scrollIntoView = scrollSpy;

      generator.displayResult('# Test');

      expect(scrollSpy).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'start'
      });
    });

    it('scrolls prompt input into view when using template', () => {
      const generator = new DocumentationGenerator();
      const promptInput = document.getElementById('promptInput');
      const scrollSpy = vi.fn();
      promptInput.scrollIntoView = scrollSpy;

      document.body.innerHTML += '<select id="docType"><option value="api">API</option></select>';

      generator.useTemplate('api');

      expect(scrollSpy).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'center'
      });
    });
  });

  describe('Focus Management', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <input id="promptInput" />
        <select id="docType">
          <option value="api">API</option>
        </select>
        <button id="generateBtn"></button>
        <button id="copyBtn"></button>
        <button id="downloadBtn"></button>
      `;
    });

    it('focuses prompt input when using template', () => {
      const generator = new DocumentationGenerator();
      const promptInput = document.getElementById('promptInput');
      const focusSpy = vi.fn();
      promptInput.focus = focusSpy;

      generator.useTemplate('api');

      expect(focusSpy).toHaveBeenCalled();
    });
  });
});
