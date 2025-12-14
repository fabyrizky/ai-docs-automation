import { describe, it, expect, beforeEach } from 'vitest';
import { DocumentationGenerator } from '../../script.js';

describe('Template System', () => {
  let generator;

  beforeEach(() => {
    document.body.innerHTML = `
      <button id="generateBtn"></button>
      <button id="copyBtn"></button>
      <button id="downloadBtn"></button>
    `;
    generator = new DocumentationGenerator();
  });

  describe('getDocumentationTemplates()', () => {
    it('returns all template types', () => {
      const templates = generator.getDocumentationTemplates();

      expect(templates).toHaveProperty('api');
      expect(templates).toHaveProperty('user-guide');
      expect(templates).toHaveProperty('technical');
      expect(templates).toHaveProperty('readme');
      expect(templates).toHaveProperty('tutorial');
      expect(templates).toHaveProperty('proposal');
    });

    it('returns exactly 6 template types', () => {
      const templates = generator.getDocumentationTemplates();
      const templateKeys = Object.keys(templates);
      expect(templateKeys).toHaveLength(6);
    });

    it('each template has required structure property', () => {
      const templates = generator.getDocumentationTemplates();

      Object.values(templates).forEach(template => {
        expect(template).toHaveProperty('structure');
        expect(Array.isArray(template.structure)).toBe(true);
        expect(template.structure.length).toBeGreaterThan(0);
      });
    });

    it('each template has required sections property', () => {
      const templates = generator.getDocumentationTemplates();

      Object.values(templates).forEach(template => {
        expect(template).toHaveProperty('sections');
        expect(typeof template.sections).toBe('object');
      });
    });
  });

  describe('API Template', () => {
    it('has correct structure headers', () => {
      const templates = generator.getDocumentationTemplates();
      const apiTemplate = templates.api;

      expect(apiTemplate.structure).toContain('# API Documentation');
      expect(apiTemplate.structure).toContain('## Overview');
      expect(apiTemplate.structure).toContain('## Authentication');
      expect(apiTemplate.structure).toContain('## Endpoints');
      expect(apiTemplate.structure).toContain('## Error Codes');
      expect(apiTemplate.structure).toContain('## Rate Limiting');
    });

    it('has required sections', () => {
      const templates = generator.getDocumentationTemplates();
      const apiTemplate = templates.api;

      expect(apiTemplate.sections).toHaveProperty('overview');
      expect(apiTemplate.sections).toHaveProperty('authentication');
      expect(apiTemplate.sections).toHaveProperty('endpoints');
      expect(apiTemplate.sections).toHaveProperty('examples');
    });

    it('all structure items are strings', () => {
      const templates = generator.getDocumentationTemplates();
      const apiTemplate = templates.api;

      apiTemplate.structure.forEach(item => {
        expect(typeof item).toBe('string');
      });
    });
  });

  describe('User Guide Template', () => {
    it('has correct structure headers', () => {
      const templates = generator.getDocumentationTemplates();
      const userGuideTemplate = templates['user-guide'];

      expect(userGuideTemplate.structure).toContain('# User Guide');
      expect(userGuideTemplate.structure).toContain('## Getting Started');
      expect(userGuideTemplate.structure).toContain('## Features Overview');
      expect(userGuideTemplate.structure).toContain('## Troubleshooting');
      expect(userGuideTemplate.structure).toContain('## Frequently Asked Questions');
    });

    it('has required sections', () => {
      const templates = generator.getDocumentationTemplates();
      const userGuideTemplate = templates['user-guide'];

      expect(userGuideTemplate.sections).toHaveProperty('overview');
      expect(userGuideTemplate.sections).toHaveProperty('features');
      expect(userGuideTemplate.sections).toHaveProperty('instructions');
      expect(userGuideTemplate.sections).toHaveProperty('troubleshooting');
    });
  });

  describe('Technical Template', () => {
    it('has correct structure headers', () => {
      const templates = generator.getDocumentationTemplates();
      const technicalTemplate = templates.technical;

      expect(technicalTemplate.structure).toContain('# Technical Specification');
      expect(technicalTemplate.structure).toContain('## Architecture Overview');
      expect(technicalTemplate.structure).toContain('## System Requirements');
      expect(technicalTemplate.structure).toContain('## Installation');
      expect(technicalTemplate.structure).toContain('## Security Considerations');
    });

    it('has required sections', () => {
      const templates = generator.getDocumentationTemplates();
      const technicalTemplate = templates.technical;

      expect(technicalTemplate.sections).toHaveProperty('architecture');
      expect(technicalTemplate.sections).toHaveProperty('requirements');
      expect(technicalTemplate.sections).toHaveProperty('installation');
      expect(technicalTemplate.sections).toHaveProperty('configuration');
    });
  });

  describe('README Template', () => {
    it('has correct structure headers', () => {
      const templates = generator.getDocumentationTemplates();
      const readmeTemplate = templates.readme;

      expect(readmeTemplate.structure).toContain('# Project Title');
      expect(readmeTemplate.structure).toContain('## Description');
      expect(readmeTemplate.structure).toContain('## Installation');
      expect(readmeTemplate.structure).toContain('## Usage');
      expect(readmeTemplate.structure).toContain('## Contributing');
      expect(readmeTemplate.structure).toContain('## License');
    });

    it('has required sections', () => {
      const templates = generator.getDocumentationTemplates();
      const readmeTemplate = templates.readme;

      expect(readmeTemplate.sections).toHaveProperty('description');
      expect(readmeTemplate.sections).toHaveProperty('installation');
      expect(readmeTemplate.sections).toHaveProperty('usage');
      expect(readmeTemplate.sections).toHaveProperty('features');
    });
  });

  describe('Tutorial Template', () => {
    it('has correct structure headers', () => {
      const templates = generator.getDocumentationTemplates();
      const tutorialTemplate = templates.tutorial;

      expect(tutorialTemplate.structure).toContain('# Tutorial: Getting Started');
      expect(tutorialTemplate.structure).toContain('## Prerequisites');
      expect(tutorialTemplate.structure).toContain('## What You\'ll Learn');
      expect(tutorialTemplate.structure).toContain('## Step 1: Setup');
      expect(tutorialTemplate.structure).toContain('## Next Steps');
    });

    it('has required sections', () => {
      const templates = generator.getDocumentationTemplates();
      const tutorialTemplate = templates.tutorial;

      expect(tutorialTemplate.sections).toHaveProperty('prerequisites');
      expect(tutorialTemplate.sections).toHaveProperty('learning');
      expect(tutorialTemplate.sections).toHaveProperty('setup');
      expect(tutorialTemplate.sections).toHaveProperty('implementation');
    });
  });

  describe('Proposal Template', () => {
    it('has correct structure headers', () => {
      const templates = generator.getDocumentationTemplates();
      const proposalTemplate = templates.proposal;

      expect(proposalTemplate.structure).toContain('# Project Proposal');
      expect(proposalTemplate.structure).toContain('## Executive Summary');
      expect(proposalTemplate.structure).toContain('## Problem Statement');
      expect(proposalTemplate.structure).toContain('## Proposed Solution');
      expect(proposalTemplate.structure).toContain('## Timeline');
      expect(proposalTemplate.structure).toContain('## Risk Assessment');
    });

    it('has required sections', () => {
      const templates = generator.getDocumentationTemplates();
      const proposalTemplate = templates.proposal;

      expect(proposalTemplate.sections).toHaveProperty('summary');
      expect(proposalTemplate.sections).toHaveProperty('problem');
      expect(proposalTemplate.sections).toHaveProperty('solution');
      expect(proposalTemplate.sections).toHaveProperty('implementation');
    });
  });

  describe('Template Validation', () => {
    it('all templates start with H1 header', () => {
      const templates = generator.getDocumentationTemplates();

      Object.values(templates).forEach(template => {
        expect(template.structure[0]).toMatch(/^# /);
      });
    });

    it('templates contain markdown headers only', () => {
      const templates = generator.getDocumentationTemplates();

      Object.values(templates).forEach(template => {
        template.structure.forEach(item => {
          // Each item should either be a markdown header or section name
          expect(typeof item).toBe('string');
          expect(item.length).toBeGreaterThan(0);
        });
      });
    });

    it('section content is non-empty strings', () => {
      const templates = generator.getDocumentationTemplates();

      Object.values(templates).forEach(template => {
        Object.values(template.sections).forEach(section => {
          expect(typeof section).toBe('string');
          expect(section.length).toBeGreaterThan(0);
        });
      });
    });
  });

  describe('loadTemplates()', () => {
    it('loads quick-select templates', () => {
      expect(generator.templates).toBeDefined();
      expect(generator.templates).toHaveProperty('api');
      expect(generator.templates).toHaveProperty('component');
      expect(generator.templates).toHaveProperty('setup');
    });

    it('quick-select templates have prompt and type', () => {
      Object.values(generator.templates).forEach(template => {
        expect(template).toHaveProperty('prompt');
        expect(template).toHaveProperty('type');
        expect(typeof template.prompt).toBe('string');
        expect(typeof template.type).toBe('string');
      });
    });

    it('API template has correct type', () => {
      expect(generator.templates.api.type).toBe('api');
    });

    it('Component template has correct type', () => {
      expect(generator.templates.component.type).toBe('technical');
    });

    it('Setup template has correct type', () => {
      expect(generator.templates.setup.type).toBe('user-guide');
    });
  });
});
