import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DocumentationGenerator } from '../../script.js';

describe('Clipboard Functionality', () => {
  let generator;

  beforeEach(() => {
    document.body.innerHTML = `
      <button id="generateBtn"></button>
      <button id="copyBtn"></button>
      <button id="downloadBtn"></button>
      <div id="outputContent"></div>
    `;
    generator = new DocumentationGenerator();
  });

  describe('copyToClipboard()', () => {
    it('copies markdown content to clipboard', async () => {
      const outputContent = document.getElementById('outputContent');
      const markdown = '# Test Document\n\nThis is test content.';
      outputContent.dataset.markdown = markdown;

      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      await generator.copyToClipboard();

      expect(clipboardSpy).toHaveBeenCalledWith(markdown);
    });

    it('does not copy when markdown is missing', async () => {
      const outputContent = document.getElementById('outputContent');
      delete outputContent.dataset.markdown;

      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      await generator.copyToClipboard();

      expect(clipboardSpy).not.toHaveBeenCalled();
    });

    it('shows success notification on successful copy', async () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '# Test';

      const notificationSpy = vi.spyOn(generator, 'showNotification');

      await generator.copyToClipboard();

      expect(notificationSpy).toHaveBeenCalledWith('Documentation copied to clipboard!');
    });

    it('shows error notification on copy failure', async () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '# Test';

      // Mock clipboard to fail
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Copy failed'));

      const notificationSpy = vi.spyOn(generator, 'showNotification');

      await generator.copyToClipboard();

      expect(notificationSpy).toHaveBeenCalledWith(
        'Failed to copy. Please try again.',
        'error'
      );
    });

    it('copies raw markdown, not HTML', async () => {
      const outputContent = document.getElementById('outputContent');
      const markdown = '**Bold** and *italic*';
      outputContent.dataset.markdown = markdown;
      outputContent.innerHTML = '<strong>Bold</strong> and <em>italic</em>';

      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      await generator.copyToClipboard();

      expect(clipboardSpy).toHaveBeenCalledWith(markdown);
      expect(clipboardSpy).not.toHaveBeenCalledWith(expect.stringContaining('<strong>'));
    });

    it('handles empty markdown', async () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '';

      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      await generator.copyToClipboard();

      // Should not copy empty string
      expect(clipboardSpy).not.toHaveBeenCalled();
    });

    it('handles very long content', async () => {
      const outputContent = document.getElementById('outputContent');
      const longMarkdown = '# Title\n\n' + 'Content paragraph. '.repeat(1000);
      outputContent.dataset.markdown = longMarkdown;

      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      await generator.copyToClipboard();

      expect(clipboardSpy).toHaveBeenCalledWith(longMarkdown);
    });

    it('handles special characters in markdown', async () => {
      const outputContent = document.getElementById('outputContent');
      const markdown = '# Title with <special> & "characters"\n\n```code```';
      outputContent.dataset.markdown = markdown;

      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      await generator.copyToClipboard();

      expect(clipboardSpy).toHaveBeenCalledWith(markdown);
    });

    it('preserves markdown formatting', async () => {
      const outputContent = document.getElementById('outputContent');
      const markdown = `# Main Title

## Section 1

- List item 1
- List item 2

\`\`\`javascript
const code = "example";
\`\`\`

**Bold** and *italic* text.`;

      outputContent.dataset.markdown = markdown;

      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      await generator.copyToClipboard();

      expect(clipboardSpy).toHaveBeenCalledWith(markdown);
    });
  });

  describe('Copy Button Interaction', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <input id="promptInput" value="Test API" />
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
      generator = new DocumentationGenerator();
    });

    it('clicking copy button triggers copyToClipboard', async () => {
      const copyBtn = document.getElementById('copyBtn');
      const copySpy = vi.spyOn(generator, 'copyToClipboard');

      copyBtn.click();

      expect(copySpy).toHaveBeenCalled();
    });

    it('copy button is hidden initially', () => {
      const copyBtn = document.getElementById('copyBtn');
      expect(copyBtn.style.display).toBe('none');
    });

    it('copy button is shown after generation', async () => {
      const copyBtn = document.getElementById('copyBtn');

      await generator.generateDocumentation();

      expect(copyBtn.style.display).toBe('flex');
    });
  });

  describe('Full Copy Workflow', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <input id="promptInput" value="User Authentication API" />
        <select id="docType">
          <option value="api">API</option>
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
      `;
      generator = new DocumentationGenerator();
    });

    it('can generate and copy documentation', async () => {
      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      // Generate documentation
      await generator.generateDocumentation();

      // Copy to clipboard
      await generator.copyToClipboard();

      // Should have copied the generated content
      expect(clipboardSpy).toHaveBeenCalled();
      const copiedContent = clipboardSpy.mock.calls[0][0];
      expect(copiedContent).toContain('# API Documentation');
      expect(copiedContent).toContain('User Authentication API');
    });

    it('can generate, modify, and copy', async () => {
      const clipboardSpy = vi.spyOn(navigator.clipboard, 'writeText');

      // Generate first documentation
      await generator.generateDocumentation();

      // Generate second documentation
      const promptInput = document.getElementById('promptInput');
      promptInput.value = 'Different API';
      await generator.generateDocumentation();

      // Copy to clipboard
      await generator.copyToClipboard();

      // Should copy the latest generation
      const copiedContent = clipboardSpy.mock.calls[0][0];
      expect(copiedContent).toContain('Different API');
    });

    it('shows notification after successful copy', async () => {
      const notificationSpy = vi.spyOn(generator, 'showNotification');

      // Generate documentation
      await generator.generateDocumentation();

      // Copy to clipboard
      await generator.copyToClipboard();

      // Should show success notification
      expect(notificationSpy).toHaveBeenCalledWith('Documentation copied to clipboard!');
    });
  });
});
