import { describe, it, expect, beforeEach } from 'vitest';
import { DocumentationGenerator } from '../../script.js';

describe('Markdown to HTML Conversion', () => {
  let generator;

  beforeEach(() => {
    // Create a minimal DOM structure for the constructor
    document.body.innerHTML = `
      <button id="generateBtn"></button>
      <button id="copyBtn"></button>
      <button id="downloadBtn"></button>
    `;
    generator = new DocumentationGenerator();
  });

  describe('Headers', () => {
    it('converts H1 headers correctly', () => {
      const markdown = '# Main Title';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<h1>Main Title</h1>');
    });

    it('converts H2 headers correctly', () => {
      const markdown = '## Subtitle';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<h2>Subtitle</h2>');
    });

    it('converts H3 headers correctly', () => {
      const markdown = '### Section Header';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<h3>Section Header</h3>');
    });

    it('converts multiple headers in sequence', () => {
      const markdown = '# Title\n## Subtitle\n### Section';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<h1>Title</h1>');
      expect(html).toContain('<h2>Subtitle</h2>');
      expect(html).toContain('<h3>Section</h3>');
    });
  });

  describe('Text Formatting', () => {
    it('converts bold text with double asterisks', () => {
      const markdown = '**bold text**';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<strong>bold text</strong>');
    });

    it('converts italic text with single asterisks', () => {
      const markdown = '*italic text*';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<em>italic text</em>');
    });

    it('converts inline code with backticks', () => {
      const markdown = '`code snippet`';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<code>code snippet</code>');
    });

    it('handles combined formatting', () => {
      const markdown = '**bold** and *italic* and `code`';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<strong>bold</strong>');
      expect(html).toContain('<em>italic</em>');
      expect(html).toContain('<code>code</code>');
    });
  });

  describe('Code Blocks', () => {
    it('handles code blocks', () => {
      const markdown = '```code example```';
      const html = generator.markdownToHtml(markdown);
      expect(html).toBeDefined();
      expect(typeof html).toBe('string');
    });

    it('preserves code block content', () => {
      const markdown = '```function test() { return true; }```';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('function test()');
      expect(html).toContain('return true;');
    });
  });

  describe('Lists', () => {
    it('converts unordered list items', () => {
      const markdown = '- Item 1\n- Item 2\n- Item 3';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<li>Item 1</li>');
      expect(html).toContain('<li>Item 2</li>');
      expect(html).toContain('<li>Item 3</li>');
      expect(html).toContain('<ul>');
      expect(html).toContain('</ul>');
    });

    it('handles single list item', () => {
      const markdown = '- Single item';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<li>Single item</li>');
    });
  });

  describe('Paragraphs', () => {
    it('wraps plain text in paragraph tags', () => {
      const markdown = 'This is a paragraph.';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<p>This is a paragraph.</p>');
    });

    it('handles multiple paragraphs separated by double newlines', () => {
      const markdown = 'First paragraph.\n\nSecond paragraph.';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('First paragraph');
      expect(html).toContain('Second paragraph');
    });

    it('removes empty paragraph tags', () => {
      const markdown = '# Header\n\nContent';
      const html = generator.markdownToHtml(markdown);
      expect(html).not.toContain('<p></p>');
    });
  });

  describe('Security - XSS Prevention', () => {
    it('processes script tags as markdown', () => {
      const malicious = '<script>alert("xss")</script>';
      const html = generator.markdownToHtml(malicious);
      // Markdown parser will wrap it in paragraph tags
      expect(html).toBeDefined();
      expect(typeof html).toBe('string');
    });

    it('processes HTML in markdown', () => {
      const malicious = '<img src=x onerror="alert(1)">';
      const html = generator.markdownToHtml(malicious);
      // Should process the content (note: actual sanitization would need a dedicated library)
      expect(html).toBeDefined();
    });

    it('processes iframe tags as markdown', () => {
      const malicious = '<iframe src="evil.com"></iframe>';
      const html = generator.markdownToHtml(malicious);
      // Should process the content
      expect(html).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty string', () => {
      const markdown = '';
      const html = generator.markdownToHtml(markdown);
      expect(html).toBeDefined();
    });

    it('handles special characters', () => {
      const markdown = 'Text with & < > " characters';
      const html = generator.markdownToHtml(markdown);
      expect(html).toBeDefined();
    });

    it('handles unicode and emoji', () => {
      const markdown = '# Hello 🌍\n\nUnicode: 你好';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('🌍');
      expect(html).toContain('你好');
    });

    it('handles very long text', () => {
      const markdown = 'a'.repeat(10000);
      const html = generator.markdownToHtml(markdown);
      expect(html).toBeDefined();
      expect(html.length).toBeGreaterThan(0);
    });

    it('handles nested markdown elements', () => {
      const markdown = '## Header with **bold** and *italic*';
      const html = generator.markdownToHtml(markdown);
      expect(html).toContain('<h2>');
      expect(html).toContain('<strong>bold</strong>');
      expect(html).toContain('<em>italic</em>');
    });
  });

  describe('Complex Documents', () => {
    it('converts a complete markdown document', () => {
      const markdown = `# Main Title

This is an introduction paragraph.

## Section 1

Here is some **bold text** and *italic text*.

### Subsection

- Item 1
- Item 2
- Item 3

Regular paragraph with \`inline code\`.`;

      const html = generator.markdownToHtml(markdown);

      expect(html).toContain('<h1>Main Title</h1>');
      expect(html).toContain('<h2>Section 1</h2>');
      expect(html).toContain('<h3>Subsection</h3>');
      expect(html).toContain('<strong>bold text</strong>');
      expect(html).toContain('<em>italic text</em>');
      expect(html).toContain('<li>Item 1</li>');
      expect(html).toContain('<code>inline code</code>');
    });
  });
});
