export interface ProfileSettings {
  fullName: string;
  professionalTitle: string;
  typingRoles: string[];
  heroIntro: string;
  aboutSummary: string;
  aboutHighlights: string[];
  yearsExperience: string;
  retailShopsSupported: string;
  email: string;
  phone: string;
  location: string;
  photoUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  githubUsername: string;
  websiteUrl: string;
  updatedAt: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  companyNote?: string;
  period: string;
  location: string;
  summary: string;
  responsibilities: string[];
  isCurrent: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  gradeLabel: string;
  gradeValue: string;
  passingYear: string;
  details: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface TrainingItem {
  id: string;
  title: string;
  provider: string;
  location: string;
  duration: string;
  year: string;
  details: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
}

export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | '';

export interface SkillItem {
  id: string;
  categoryId: string;
  name: string;
  /** Optional proficiency label; empty string when not explicitly verified/configured by admin */
  proficiencyLabel: ProficiencyLevel;
  /** Optional numeric level (0-100); null when not explicitly configured by admin */
  proficiencyPercent: number | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  subtitle: string;
  organization: string;
  description: string;
  dateLabel: string; // Empty string if unverified
  certificateUrl: string; // Empty string until uploaded via Admin Dashboard
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  overview: string;
  responsibilities: string[];
  challenges: string;
  solutions: string;
  architectureNotes: string;
  technologies: string[];
  tags: string[];
  imageUrl: string; // Empty string falls back to clean typographic SVG visual
  galleryUrls: string[];
  visualVariant: 'autopilot' | 'sccm' | 'network' | 'ftth' | 'cctv' | 'biometric' | 'default';
  githubUrl: string; // Hidden in UI when empty
  liveUrl: string; // Hidden in UI when empty
  organizationContext: string;
  isFeatured: boolean;
  viewCount: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // Markdown
  category: string;
  tags: string[];
  coverImageUrl: string;
  status: 'draft' | 'published';
  readingTimeMinutes: number;
  viewCount: number;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  createdAt: string;
}

export interface PublicPortfolioData {
  profile: ProfileSettings;
  experiences: ExperienceItem[];
  education: EducationItem[];
  training: TrainingItem[];
  skillCategories: SkillCategory[];
  skills: SkillItem[];
  achievements: AchievementItem[];
  projects: ProjectItem[];
  blogPosts: BlogPost[];
  totalVisits: number;
}

export interface AnalyticsSummary {
  totalVisits: number;
  totalProjects: number;
  publishedPosts: number;
  draftPosts: number;
  unreadMessages: number;
  totalMessages: number;
  mostViewedProject: {
    id: string;
    title: string;
    viewCount: number;
  } | null;
  recentMessages: ContactMessage[];
}

export interface AdminOverviewData {
  analytics: AnalyticsSummary;
  profile: ProfileSettings;
  experiences: ExperienceItem[];
  education: EducationItem[];
  training: TrainingItem[];
  skillCategories: SkillCategory[];
  skills: SkillItem[];
  achievements: AchievementItem[];
  projects: ProjectItem[];
  blogPosts: BlogPost[];
  messages: ContactMessage[];
  media: MediaAsset[];
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
}

export interface GitHubProfileResponse {
  configured: boolean;
  username: string;
  profileUrl: string;
  avatarUrl?: string;
  name?: string | null;
  bio?: string | null;
  publicRepos?: number;
  followers?: number;
  repos: GitHubRepo[];
  error?: string;
}
