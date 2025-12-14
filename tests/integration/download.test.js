import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { DocumentationGenerator } from '../../script.js';

describe('Download Functionality', () => {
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

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('downloadMarkdown()', () => {
    it('creates blob with markdown content', () => {
      const outputContent = document.getElementById('outputContent');
      const markdown = '# Test Document\n\nContent here.';
      outputContent.dataset.markdown = markdown;

      // Mock Blob constructor
      const originalBlob = global.Blob;
      const blobSpy = vi.fn(function(content, options) {
        return new originalBlob(content, options);
      });
      global.Blob = blobSpy;

      generator.downloadMarkdown();

      expect(blobSpy).toHaveBeenCalledWith(
        [markdown],
        { type: 'text/markdown' }
      );

      // Restore original Blob
      global.Blob = originalBlob;
    });

    it('creates download link with correct filename format', () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '# Test';

      // Mock createElement to intercept anchor creation
      const originalCreateElement = document.createElement.bind(document);
      let capturedAnchor;
      document.createElement = vi.fn((tagName) => {
        const element = originalCreateElement(tagName);
        if (tagName === 'a') {
          capturedAnchor = element;
        }
        return element;
      });

      generator.downloadMarkdown();

      expect(capturedAnchor).toBeDefined();
      expect(capturedAnchor.download).toMatch(/^documentation-.*\.md$/);

      // Restore original
      document.createElement = originalCreateElement;
    });

    it('filename includes date in ISO format', () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '# Test';

      const today = new Date().toISOString().split('T')[0];

      // Mock createElement to capture the anchor
      const originalCreateElement = document.createElement.bind(document);
      let capturedAnchor;
      document.createElement = vi.fn((tagName) => {
        const element = originalCreateElement(tagName);
        if (tagName === 'a') {
          capturedAnchor = element;
        }
        return element;
      });

      generator.downloadMarkdown();

      expect(capturedAnchor).toBeDefined();
      expect(capturedAnchor.download).toBe(`documentation-${today}.md`);

      // Restore original
      document.createElement = originalCreateElement;
    });

    it('does not download when markdown is missing', () => {
      const outputContent = document.getElementById('outputContent');
      delete outputContent.dataset.markdown;

      const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');

      generator.downloadMarkdown();

      expect(createObjectURLSpy).not.toHaveBeenCalled();
    });

    it('creates object URL from blob', () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '# Test';

      const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');

      generator.downloadMarkdown();

      expect(createObjectURLSpy).toHaveBeenCalled();
    });

    it('revokes object URL after download', () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '# Test';

      const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL');

      generator.downloadMarkdown();

      expect(revokeObjectURLSpy).toHaveBeenCalled();
    });

    it('shows success notification', () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '# Test';

      const notificationSpy = vi.spyOn(generator, 'showNotification');

      generator.downloadMarkdown();

      expect(notificationSpy).toHaveBeenCalledWith('Documentation downloaded successfully!');
    });

    it('handles empty markdown', () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '';

      const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');

      generator.downloadMarkdown();

      // Should not create URL for empty markdown
      expect(createObjectURLSpy).not.toHaveBeenCalled();
    });

    it('downloads raw markdown, not HTML', () => {
      const outputContent = document.getElementById('outputContent');
      const markdown = '**Bold** and *italic*';
      outputContent.dataset.markdown = markdown;
      outputContent.innerHTML = '<strong>Bold</strong> and <em>italic</em>';

      const originalBlob = global.Blob;
      const blobSpy = vi.fn(function(content, options) {
        return new originalBlob(content, options);
      });
      global.Blob = blobSpy;

      generator.downloadMarkdown();

      expect(blobSpy).toHaveBeenCalledWith(
        [markdown],
        { type: 'text/markdown' }
      );
      expect(blobSpy).not.toHaveBeenCalledWith(
        expect.arrayContaining([expect.stringContaining('<strong>')]),
        expect.anything()
      );

      global.Blob = originalBlob;
    });

    it('handles very long content', () => {
      const outputContent = document.getElementById('outputContent');
      const longMarkdown = '# Title\n\n' + 'Content paragraph. '.repeat(1000);
      outputContent.dataset.markdown = longMarkdown;

      const originalBlob = global.Blob;
      const blobSpy = vi.fn(function(content, options) {
        return new originalBlob(content, options);
      });
      global.Blob = blobSpy;

      generator.downloadMarkdown();

      expect(blobSpy).toHaveBeenCalledWith(
        [longMarkdown],
        { type: 'text/markdown' }
      );

      global.Blob = originalBlob;
    });

    it('handles special characters in markdown', () => {
      const outputContent = document.getElementById('outputContent');
      const markdown = '# Title with <special> & "characters"';
      outputContent.dataset.markdown = markdown;

      const originalBlob = global.Blob;
      const blobSpy = vi.fn(function(content, options) {
        return new originalBlob(content, options);
      });
      global.Blob = blobSpy;

      generator.downloadMarkdown();

      expect(blobSpy).toHaveBeenCalledWith(
        [markdown],
        { type: 'text/markdown' }
      );

      global.Blob = originalBlob;
    });

    it('creates anchor element and triggers download', () => {
      const outputContent = document.getElementById('outputContent');
      outputContent.dataset.markdown = '# Test';

      const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');
      const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL');

      generator.downloadMarkdown();

      // Should have created and revoked URL (full download flow)
      expect(createObjectURLSpy).toHaveBeenCalled();
      expect(revokeObjectURLSpy).toHaveBeenCalled();
    });
  });

  describe('Download Button Interaction', () => {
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

    it('clicking download button triggers downloadMarkdown', () => {
      const downloadBtn = document.getElementById('downloadBtn');
      const downloadSpy = vi.spyOn(generator, 'downloadMarkdown');

      downloadBtn.click();

      expect(downloadSpy).toHaveBeenCalled();
    });

    it('download button is hidden initially', () => {
      const downloadBtn = document.getElementById('downloadBtn');
      expect(downloadBtn.style.display).toBe('none');
    });

    it('download button is shown after generation', async () => {
      const downloadBtn = document.getElementById('downloadBtn');

      await generator.generateDocumentation();

      expect(downloadBtn.style.display).toBe('flex');
    });
  });

  describe('Full Download Workflow', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <input id="promptInput" value="Payment Processing API" />
        <select id="docType">
          <option value="api">API</option>
        </select>
        <select id="tone">
          <option value="professional">Professional</option>
        </select>
        <select id="length">
          <option value="comprehensive">Comprehensive</option>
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

    it('can generate and download documentation', async () => {
      const originalBlob = global.Blob;
      const blobSpy = vi.fn(function(content, options) {
        return new originalBlob(content, options);
      });
      global.Blob = blobSpy;

      // Generate documentation
      await generator.generateDocumentation();

      // Download markdown
      generator.downloadMarkdown();

      // Should have created blob with generated content
      expect(blobSpy).toHaveBeenCalled();
      const downloadedContent = blobSpy.mock.calls[0][0][0];
      expect(downloadedContent).toContain('# API Documentation');
      expect(downloadedContent).toContain('Payment Processing API');

      global.Blob = originalBlob;
    });

    it('downloaded file has .md extension', async () => {
      await generator.generateDocumentation();

      generator.downloadMarkdown();

      const links = document.querySelectorAll('a');
      const downloadLink = Array.from(links).find(link =>
        link.download && link.download.endsWith('.md')
      );

      expect(downloadLink).toBeDefined();
    });

    it('shows notification after successful download', async () => {
      const notificationSpy = vi.spyOn(generator, 'showNotification');

      // Generate documentation
      await generator.generateDocumentation();

      // Download markdown
      generator.downloadMarkdown();

      // Should show success notification
      expect(notificationSpy).toHaveBeenCalledWith('Documentation downloaded successfully!');
    });

    it('can generate multiple times and download latest', async () => {
      const originalBlob = global.Blob;
      const blobSpy = vi.fn(function(content, options) {
        return new originalBlob(content, options);
      });
      global.Blob = blobSpy;

      // First generation
      await generator.generateDocumentation();

      // Second generation with different prompt
      const promptInput = document.getElementById('promptInput');
      promptInput.value = 'Updated API';
      await generator.generateDocumentation();

      // Download - should get the latest
      generator.downloadMarkdown();

      const downloadedContent = blobSpy.mock.calls[0][0][0];
      expect(downloadedContent).toContain('Updated API');

      global.Blob = originalBlob;
    });
  });
});
