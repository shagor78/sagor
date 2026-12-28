import type { BlogPost, ProjectItem } from '../types/portfolio.ts';

export function getAllProjectCategories(projects: ProjectItem[]): string[] {
  const set = new Set<string>();
  for (const project of projects) {
    if (project.category.trim()) set.add(project.category.trim());
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getAllProjectTags(projects: ProjectItem[]): string[] {
  const set = new Set<string>();
  for (const project of projects) {
    for (const tag of project.tags) {
      if (tag.trim()) set.add(tag.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function filterProjects(
  projects: ProjectItem[],
  query: string,
  category: string,
  selectedTags: string[],
): ProjectItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedCategory = category.trim().toLowerCase();

  return projects.filter((project) => {
    if (normalizedCategory && normalizedCategory !== 'all') {
      if (project.category.toLowerCase() !== normalizedCategory) return false;
    }

    if (selectedTags.length > 0) {
      const tagSet = new Set(project.tags.map((t) => t.toLowerCase()));
      const hasAll = selectedTags.every((tag) => tagSet.has(tag.toLowerCase()));
      if (!hasAll) return false;
    }

    if (normalizedQuery) {
      const haystack = [
        project.title,
        project.shortDescription,
        project.overview,
        project.category,
        project.organizationContext,
        ...project.technologies,
        ...project.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }

    return true;
  });
}

export function getAllBlogCategories(posts: BlogPost[]): string[] {
  const set = new Set<string>();
  for (const post of posts) {
    if (post.category.trim()) set.add(post.category.trim());
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function filterBlogPosts(
  posts: BlogPost[],
  query: string,
  category: string,
): BlogPost[] {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedCategory = category.trim().toLowerCase();

  return posts.filter((post) => {
    if (normalizedCategory && normalizedCategory !== 'all') {
      if (post.category.toLowerCase() !== normalizedCategory) return false;
    }
    if (normalizedQuery) {
      const haystack = [post.title, post.excerpt, post.category, post.content, ...post.tags]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
  });
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<'fullName' | 'email' | 'subject' | 'message', string>>;
}

export function validateContactForm(input: {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}): ContactValidationResult {
  const errors: ContactValidationResult['errors'] = {};
  const fullName = input.fullName.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  } else if (fullName.length > 120) {
    errors.fullName = 'Name must be 120 characters or fewer.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Please provide a valid email address.';
  } else if (email.length > 160) {
    errors.email = 'Email address is too long.';
  }

  if (subject.length < 3) {
    errors.subject = 'Please add a short subject (at least 3 characters).';
  } else if (subject.length > 160) {
    errors.subject = 'Subject must be 160 characters or fewer.';
  }

  if (message.length < 10) {
    errors.message = 'Please enter a message of at least 10 characters.';
  } else if (message.length > 4000) {
    errors.message = 'Message must be 4,000 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatReadableDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
