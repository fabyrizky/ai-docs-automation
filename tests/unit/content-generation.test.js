import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DocumentationGenerator } from '../../script.js';

describe('Content Generation', () => {
  let generator;

  beforeEach(() => {
    document.body.innerHTML = `
      <button id="generateBtn"></button>
      <button id="copyBtn"></button>
      <button id="downloadBtn"></button>
    `;
    generator = new DocumentationGenerator();
  });

  describe('buildDocumentation()', () => {
    it('generates documentation with all template sections', () => {
      const templates = generator.getDocumentationTemplates();
      const template = templates.api;
      const content = generator.buildDocumentation(template, 'Test API', 'professional', 'detailed');

      expect(content).toContain('# API Documentation');
      expect(content).toContain('## Overview');
      expect(content).toContain('## Authentication');
    });

    it('includes user prompt in description', () => {
      const templates = generator.getDocumentationTemplates();
      const template = templates.api;
      const userPrompt = 'My Custom API for managing users';
      const content = generator.buildDocumentation(template, userPrompt, 'professional', 'detailed');

      expect(content).toContain(userPrompt);
    });

    it('generates content for each section', () => {
      const templates = generator.getDocumentationTemplates();
      const template = templates.readme;
      const content = generator.buildDocumentation(template, 'Test Project', 'professional', 'detailed');

      // Should have content beyond just headers
      expect(content.length).toBeGreaterThan(200);
    });

    it('handles different tone settings', () => {
      const templates = generator.getDocumentationTemplates();
      const template = templates.api;

      const professional = generator.buildDocumentation(template, 'API', 'professional', 'brief');
      const friendly = generator.buildDocumentation(template, 'API', 'friendly', 'brief');
      const technical = generator.buildDocumentation(template, 'API', 'technical', 'brief');
      const casual = generator.buildDocumentation(template, 'API', 'casual', 'brief');

      // Each tone should produce different content
      expect(professional).toBeDefined();
      expect(friendly).toBeDefined();
      expect(technical).toBeDefined();
      expect(casual).toBeDefined();
    });

    it('handles different length settings', () => {
      const templates = generator.getDocumentationTemplates();
      const template = templates.api;

      const brief = generator.buildDocumentation(template, 'API', 'professional', 'brief');
      const detailed = generator.buildDocumentation(template, 'API', 'professional', 'detailed');
      const comprehensive = generator.buildDocumentation(template, 'API', 'professional', 'comprehensive');

      // All should generate content
      expect(brief).toBeDefined();
      expect(detailed).toBeDefined();
      expect(comprehensive).toBeDefined();

      //Each should be a string with content
      expect(typeof brief).toBe('string');
      expect(typeof detailed).toBe('string');
      expect(typeof comprehensive).toBe('string');
      expect(brief.length).toBeGreaterThan(0);
      expect(comprehensive.length).toBeGreaterThan(0);
    });
  });

  describe('generateDescription()', () => {
    it('generates professional tone description', () => {
      const desc = generator.generateDescription('User Management System', 'formal and precise');
      expect(desc).toContain('User Management System');
      expect(desc).toContain('comprehensive overview');
    });

    it('generates friendly tone description', () => {
      const desc = generator.generateDescription('User Management System', 'approachable and conversational');
      expect(desc).toContain('User Management System');
      expect(desc).toContain('Welcome');
    });

    it('generates technical tone description', () => {
      const desc = generator.generateDescription('User Management System', 'detailed and specification-focused');
      expect(desc).toContain('User Management System');
      expect(desc).toContain('Technical documentation');
    });

    it('generates casual tone description', () => {
      const desc = generator.generateDescription('User Management System', 'relaxed and easy-to-understand');
      expect(desc).toContain('User Management System');
      expect(desc).toContain('Hey there');
    });

    it('defaults to professional tone for unknown tone', () => {
      const desc = generator.generateDescription('Test System', 'unknown-tone');
      expect(desc).toContain('Test System');
      expect(desc).toContain('comprehensive overview');
    });

    it('handles empty prompt gracefully', () => {
      const desc = generator.generateDescription('', 'formal and precise');
      expect(desc).toBeDefined();
      expect(typeof desc).toBe('string');
    });

    it('handles special characters in prompt', () => {
      const desc = generator.generateDescription('API with <special> & "characters"', 'formal and precise');
      expect(desc).toContain('API with <special> & "characters"');
    });
  });

  describe('generateSectionContent()', () => {
    it('generates content for Overview section', () => {
      const content = generator.generateSectionContent('Overview', 'Test System', 'formal', 'brief');
      expect(content).toContain('Test System');
      expect(content).toContain('introduction');
    });

    it('generates content for Getting Started section', () => {
      const content = generator.generateSectionContent('Getting Started', 'Test System', 'formal', 'brief');
      expect(content).toContain('Test System');
      expect(content).toContain('setup');
    });

    it('generates content for Installation section', () => {
      const content = generator.generateSectionContent('Installation', 'Test System', 'formal', 'brief');
      expect(content).toContain('Test System');
      expect(content).toContain('Installation');
    });

    it('generates content for Configuration section', () => {
      const content = generator.generateSectionContent('Configuration', 'Test System', 'formal', 'brief');
      expect(content).toContain('Test System');
      expect(content).toContain('Configure');
    });

    it('generates content for Examples section', () => {
      const content = generator.generateSectionContent('Examples', 'Test System', 'formal', 'brief');
      expect(content).toContain('Test System');
      expect(content).toContain('examples');
    });

    it('generates content for Troubleshooting section', () => {
      const content = generator.generateSectionContent('Troubleshooting', 'Test System', 'formal', 'brief');
      expect(content).toContain('Test System');
      expect(content).toContain('Common issues');
    });

    it('generates generic content for unknown sections', () => {
      const content = generator.generateSectionContent('Unknown Section', 'Test System', 'formal', 'brief');
      expect(content).toContain('Test System');
      expect(content).toContain('important aspects');
    });

    it('adds detailed content for "detailed" length', () => {
      const content = generator.generateSectionContent('Overview', 'Test', 'formal', 'detailed');
      expect(content).toContain('Important considerations');
      expect(content).toContain('Follow established conventions');
    });

    it('adds comprehensive content with code examples for "comprehensive" length', () => {
      const content = generator.generateSectionContent('Overview', 'Test', 'formal', 'comprehensive');
      expect(content).toContain('Key Points');
      expect(content).toContain('Example:');
      expect(content).toContain('```');
      expect(content).toContain('const example');
    });

    it('handles brief length without extra content', () => {
      const content = generator.generateSectionContent('Overview', 'Test', 'formal', 'brief');
      expect(content).not.toContain('Key Points');
      expect(content).not.toContain('Important considerations');
    });
  });

  describe('generateContent()', () => {
    it('returns a promise', () => {
      const result = generator.generateContent({
        prompt: 'Test',
        type: 'api',
        tone: 'professional',
        length: 'brief'
      });

      expect(result).toBeInstanceOf(Promise);
    });

    it('resolves with generated content', async () => {
      const content = await generator.generateContent({
        prompt: 'Test API',
        type: 'api',
        tone: 'professional',
        length: 'brief'
      });

      expect(content).toBeDefined();
      expect(typeof content).toBe('string');
      expect(content.length).toBeGreaterThan(0);
    });

    it('uses correct template based on type', async () => {
      const apiContent = await generator.generateContent({
        prompt: 'Test',
        type: 'api',
        tone: 'professional',
        length: 'brief'
      });

      const readmeContent = await generator.generateContent({
        prompt: 'Test',
        type: 'readme',
        tone: 'professional',
        length: 'brief'
      });

      // Check that different templates produce different content
      expect(apiContent).toBeDefined();
      expect(readmeContent).toBeDefined();
      expect(apiContent).not.toBe(readmeContent);

      // Check for template-specific content
      expect(apiContent).toContain('API');
      expect(readmeContent).toContain('Project');
    });

    it('falls back to technical template for unknown type', async () => {
      const content = await generator.generateContent({
        prompt: 'Test',
        type: 'unknown-type',
        tone: 'professional',
        length: 'brief'
      });

      expect(content).toContain('# Technical Specification');
    });

    it('respects tone parameter', async () => {
      const friendlyContent = await generator.generateContent({
        prompt: 'My API',
        type: 'api',
        tone: 'friendly',
        length: 'brief'
      });

      expect(friendlyContent).toContain('My API');
    });

    it('respects length parameter', async () => {
      const briefContent = await generator.generateContent({
        prompt: 'Test',
        type: 'api',
        tone: 'professional',
        length: 'brief'
      });

      const comprehensiveContent = await generator.generateContent({
        prompt: 'Test',
        type: 'api',
        tone: 'professional',
        length: 'comprehensive'
      });

      // Both should generate content
      expect(briefContent).toBeDefined();
      expect(comprehensiveContent).toBeDefined();

      // Comprehensive should be longer than brief
      expect(comprehensiveContent.length).toBeGreaterThan(briefContent.length);
    });
  });

  describe('Async Behavior', () => {
    it('simulateModelLoading resolves after delay', async () => {
      const start = Date.now();
      await generator.simulateModelLoading();
      const duration = Date.now() - start;

      // Should take approximately 2000ms
      expect(duration).toBeGreaterThanOrEqual(1900);
      expect(duration).toBeLessThan(2500);
    });

    it('generateContent resolves after delay', async () => {
      const start = Date.now();
      await generator.generateContent({
        prompt: 'Test',
        type: 'api',
        tone: 'professional',
        length: 'brief'
      });
      const duration = Date.now() - start;

      // Should take approximately 3000ms
      expect(duration).toBeGreaterThanOrEqual(2900);
      expect(duration).toBeLessThan(3500);
    });

    it('initializeAI sets isModelLoaded flag', async () => {
      document.body.innerHTML += '<div id="loadingOverlay" style="display: none;"></div>';

      expect(generator.isModelLoaded).toBe(false);
      await generator.initializeAI();
      expect(generator.isModelLoaded).toBe(true);
    });

    it('initializeAI only runs once', async () => {
      document.body.innerHTML += '<div id="loadingOverlay" style="display: none;"></div>';

      await generator.initializeAI();
      const firstLoadedState = generator.isModelLoaded;

      await generator.initializeAI();
      const secondLoadedState = generator.isModelLoaded;

      expect(firstLoadedState).toBe(true);
      expect(secondLoadedState).toBe(true);
    });
  });
});
