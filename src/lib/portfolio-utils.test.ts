import test from 'node:test';
import assert from 'node:assert/strict';
import { filterProjects, validateContactForm } from './portfolio-utils';
import type { ProjectItem } from '../types/portfolio';

const sampleProjects: ProjectItem[] = [
  {
    id: 'p1',
    title: 'Singer Intune Autopilot Migration',
    slug: 'autopilot',
    category: 'Systems Deployment',
    shortDescription: 'Countrywide Autopilot rollout',
    overview: 'Windows Autopilot setup',
    responsibilities: [],
    challenges: '',
    solutions: '',
    architectureNotes: '',
    technologies: ['Intune', 'Windows Autopilot'],
    tags: ['Autopilot', 'Enterprise'],
    imageUrl: '',
    galleryUrls: [],
    visualVariant: 'autopilot',
    githubUrl: '',
    liveUrl: '',
    organizationContext: 'Singer Bangladesh Limited',
    isFeatured: true,
    viewCount: 0,
    sortOrder: 1,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'p2',
    title: 'FTTH & Wireless Network Deployment',
    slug: 'ftth',
    category: 'Hardware & Networking',
    shortDescription: 'Fiber network rollout',
    overview: 'FTTH and wireless support',
    responsibilities: [],
    challenges: '',
    solutions: '',
    architectureNotes: '',
    technologies: ['FTTH', 'Router'],
    tags: ['FTTH', 'Networking'],
    imageUrl: '',
    galleryUrls: [],
    visualVariant: 'ftth',
    githubUrl: '',
    liveUrl: '',
    organizationContext: 'Discovery Internet',
    isFeatured: false,
    viewCount: 0,
    sortOrder: 2,
    createdAt: '',
    updatedAt: '',
  },
];

test('filterProjects filters by search, category, and multi-tag intersection', () => {
  assert.equal(filterProjects(sampleProjects, '', 'all', []).length, 2);
  assert.equal(filterProjects(sampleProjects, 'autopilot', 'all', []).length, 1);
  assert.equal(filterProjects(sampleProjects, '', 'Hardware & Networking', []).length, 1);
  assert.equal(filterProjects(sampleProjects, '', 'all', ['FTTH', 'Networking']).length, 1);
  assert.equal(filterProjects(sampleProjects, '', 'all', ['FTTH', 'Autopilot']).length, 0);
});

test('validateContactForm rejects invalid inputs and accepts valid submissions', () => {
  const bad = validateContactForm({ fullName: 'A', email: 'not-email', subject: 'Hi', message: 'short' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.fullName);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.subject);
  assert.ok(bad.errors.message);

  const ok = validateContactForm({
    fullName: 'Sagor Roy',
    email: 'test@example.com',
    subject: 'IT Support Inquiry',
    message: 'Hello, I would like to discuss an IT infrastructure support role.',
  });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});
