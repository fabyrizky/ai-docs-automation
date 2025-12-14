import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DocumentationGenerator } from '../../script.js';

describe('Documentation Generation Workflow', () => {
  let generator;

  beforeEach(() => {
    document.body.innerHTML = `
      <input id="promptInput" value="" />
      <select id="docType">
        <option value="api">API</option>
        <option value="readme">README</option>
        <option value="technical">Technical</option>
      </select>
      <select id="tone">
        <option value="professional">Professional</option>
        <option value="friendly">Friendly</option>
      </select>
      <select id="length">
        <option value="brief">Brief</option>
        <option value="detailed">Detailed</option>
      </select>
      <button id="generateBtn"></button>
      <button id="copyBtn" style="display: none;"></button>
      <button id="downloadBtn" style="display: none;"></button>
      <div id="progressContainer" style="display: none;"></div>
      <div id="loadingOverlay" style="display: none;"></div>
      <div id="outputContent"></div>
    `;
    generator = new DocumentationGenerator();
  });

  describe('generateDocumentation()', () => {
    it('alerts when prompt is empty', async () => {
      const alertSpy = vi.spyOn(window, 'alert');
      const promptInput = document.getElementById('promptInput');
      promptInput.value = '';

      await generator.generateDocumentation();

      expect(alertSpy).toHaveBeenCalledWith('Please enter a description of what you want to document.');
    });

    it('alerts when prompt is only whitespace', async () => {
      const alertSpy = vi.spyOn(window, 'alert');
      const promptInput = document.getElementById('promptInput');
      promptInput.value = '   ';

      await generator.generateDocumentation();

      expect(alertSpy).toHaveBeenCalledWith('Please enter a description of what you want to document.');
    });

    it('disables generate button during generation', async () => {
      const promptInput = document.getElementById('promptInput');
      const generateBtn = document.getElementById('generateBtn');
      promptInput.value = 'Test API';

      const generatePromise = generator.generateDocumentation();

      // Check immediately - button should be disabled
      expect(generateBtn.disabled).toBe(true);

      await generatePromise;
    });

    it('re-enables generate button after generation', async () => {
      const promptInput = document.getElementById('promptInput');
      const generateBtn = document.getElementById('generateBtn');
      promptInput.value = 'Test API';

      await generator.generateDocumentation();

      expect(generateBtn.disabled).toBe(false);
    });

    it('shows progress container during generation', async () => {
      const promptInput = document.getElementById('promptInput');
      const progressContainer = document.getElementById('progressContainer');
      promptInput.value = 'Test API';

      const generatePromise = generator.generateDocumentation();

      // Check immediately - progress should be visible
      expect(progressContainer.style.display).toBe('block');

      await generatePromise;
    });

    it('hides progress container after generation', async () => {
      const promptInput = document.getElementById('promptInput');
      const progressContainer = document.getElementById('progressContainer');
      promptInput.value = 'Test API';

      await generator.generateDocumentation();

      expect(progressContainer.style.display).toBe('none');
    });

    it('displays result after successful generation', async () => {
      const promptInput = document.getElementById('promptInput');
      const outputContent = document.getElementById('outputContent');
      promptInput.value = 'Test API';

      await generator.generateDocumentation();

      expect(outputContent.innerHTML).not.toBe('');
      expect(outputContent.innerHTML).toContain('generated-content');
    });

    it('shows copy and download buttons after generation', async () => {
      const promptInput = document.getElementById('promptInput');
      const copyBtn = document.getElementById('copyBtn');
      const downloadBtn = document.getElementById('downloadBtn');
      promptInput.value = 'Test API';

      await generator.generateDocumentation();

      expect(copyBtn.style.display).toBe('flex');
      expect(downloadBtn.style.display).toBe('flex');
    });

    it('uses selected document type', async () => {
      const promptInput = document.getElementById('promptInput');
      const docType = document.getElementById('docType');
      const outputContent = document.getElementById('outputContent');

      promptInput.value = 'My Documentation';
      docType.value = 'api';

      await generator.generateDocumentation();

      expect(outputContent.innerHTML).toContain('API Documentation');
    });

    it('uses selected tone', async () => {
      const promptInput = document.getElementById('promptInput');
      const tone = document.getElementById('tone');
      promptInput.value = 'Test System';
      tone.value = 'friendly';

      await generator.generateDocumentation();

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).not.toBe('');
    });

    it('uses selected length', async () => {
      const promptInput = document.getElementById('promptInput');
      const length = document.getElementById('length');
      promptInput.value = 'Test System';
      length.value = 'comprehensive';

      await generator.generateDocumentation();

      const outputContent = document.getElementById('outputContent');
      // Comprehensive should include code examples
      expect(outputContent.innerHTML).toContain('code');
    });

    it('initializes AI before generation', async () => {
      const promptInput = document.getElementById('promptInput');
      promptInput.value = 'Test API';

      expect(generator.isModelLoaded).toBe(false);

      await generator.generateDocumentation();

      expect(generator.isModelLoaded).toBe(true);
    });

    it('handles generation errors gracefully', async () => {
      const promptInput = document.getElementById('promptInput');
      promptInput.value = 'Test API';

      // Mock generateContent to throw error
      const originalGenerateContent = generator.generateContent;
      generator.generateContent = vi.fn().mockRejectedValue(new Error('Generation failed'));

      await generator.generateDocumentation();

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).toContain('Error');

      // Restore original method
      generator.generateContent = originalGenerateContent;
    });

    it('re-enables button even if generation fails', async () => {
      const promptInput = document.getElementById('promptInput');
      const generateBtn = document.getElementById('generateBtn');
      promptInput.value = 'Test API';

      // Mock generateContent to throw error
      generator.generateContent = vi.fn().mockRejectedValue(new Error('Generation failed'));

      await generator.generateDocumentation();

      expect(generateBtn.disabled).toBe(false);
    });

    it('hides progress even if generation fails', async () => {
      const promptInput = document.getElementById('promptInput');
      const progressContainer = document.getElementById('progressContainer');
      promptInput.value = 'Test API';

      // Mock generateContent to throw error
      generator.generateContent = vi.fn().mockRejectedValue(new Error('Generation failed'));

      await generator.generateDocumentation();

      expect(progressContainer.style.display).toBe('none');
    });
  });

  describe('displayResult()', () => {
    it('converts markdown to HTML for display', () => {
      const markdown = '# Test\n\n**Bold text**';
      generator.displayResult(markdown);

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.innerHTML).toContain('<h1>Test</h1>');
      expect(outputContent.innerHTML).toContain('<strong>Bold text</strong>');
    });

    it('stores raw markdown in data attribute', () => {
      const markdown = '# Test\n\n**Bold text**';
      generator.displayResult(markdown);

      const outputContent = document.getElementById('outputContent');
      expect(outputContent.dataset.markdown).toBe(markdown);
    });

    it('shows copy button', () => {
      const copyBtn = document.getElementById('copyBtn');
      generator.displayResult('# Test');

      expect(copyBtn.style.display).toBe('flex');
    });

    it('shows download button', () => {
      const downloadBtn = document.getElementById('downloadBtn');
      generator.displayResult('# Test');

      expect(downloadBtn.style.display).toBe('flex');
    });

    it('scrolls result into view', () => {
      const scrollSpy = vi.fn();
      const outputContent = document.getElementById('outputContent');
      outputContent.scrollIntoView = scrollSpy;

      generator.displayResult('# Test');

      expect(scrollSpy).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'start'
      });
    });
  });

  describe('Full Workflow Integration', () => {
    it('completes full workflow from input to display', async () => {
      const promptInput = document.getElementById('promptInput');
      const docType = document.getElementById('docType');
      const tone = document.getElementById('tone');
      const length = document.getElementById('length');
      const outputContent = document.getElementById('outputContent');

      promptInput.value = 'User Authentication System';
      docType.value = 'api';
      tone.value = 'professional';
      length.value = 'detailed';

      await generator.generateDocumentation();

      // Check output contains expected content
      expect(outputContent.innerHTML).toContain('API Documentation');
      expect(outputContent.innerHTML).toContain('User Authentication System');
      expect(outputContent.dataset.markdown).toBeDefined();

      // Check buttons are visible
      const copyBtn = document.getElementById('copyBtn');
      const downloadBtn = document.getElementById('downloadBtn');
      expect(copyBtn.style.display).toBe('flex');
      expect(downloadBtn.style.display).toBe('flex');
    });

    it('handles multiple consecutive generations', async () => {
      const promptInput = document.getElementById('promptInput');
      const outputContent = document.getElementById('outputContent');

      // First generation
      promptInput.value = 'First API';
      await generator.generateDocumentation();
      expect(outputContent.innerHTML).toContain('First API');

      // Second generation
      promptInput.value = 'Second API';
      await generator.generateDocumentation();
      expect(outputContent.innerHTML).toContain('Second API');

      // Third generation
      promptInput.value = 'Third API';
      await generator.generateDocumentation();
      expect(outputContent.innerHTML).toContain('Third API');
    });
  });
});
