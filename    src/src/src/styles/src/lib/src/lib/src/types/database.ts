export type CompanyRole = 'OWNER' | 'ADMIN' | 'EDITOR' | 'APPROVER' | 'VIEWER';

export type PostStatus =
  | 'IDEA' | 'DRAFT' | 'AI_GENERATED' | 'NEEDS_REVIEW' | 'APPROVED'
  | 'SCHEDULED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED' | 'REJECTED' | 'ARCHIVED';

export type Platform = 'instagram' | 'facebook' | 'tiktok' | 'linkedin' | 'x' | 'youtube';

export type QAStatus = 'PASS' | 'WARNING' | 'FAIL';

export interface QAReport {
  status: QAStatus;
  score: number;
  issues: string[];
  recommendations: string[];
}

export interface Company {
  id: string;
  name: string;
  slug: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface BrandSettings {
  id: string;
  company_id: string;
  description: string | null;
  industry: string | null;
  location: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  target_audience: string | null;
  brand_personality: string | null;
  brand_voice: string[];
  preferred_language: string;
  primary_market: string | null;
  usp: string | null;
  competitors: string[];
  forbidden_topics: string[];
  preferred_cta: string | null;
  preferred_hashtags: string[];
  auto_publish: boolean;
  demo_mode: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContentPillar {
  id: string;
  company_id: string;
  name: string;
  description: string | null;
  percentage_target: number;
  color: string | null;
  icon: string | null;
  active: boolean;
}

export interface Post {
  id: string;
  company_id: string;
  pillar_id: string | null;
  campaign_id: string | null;
  status: PostStatus;
  topic: string | null;
  hook: string | null;
  caption: string | null;
  cta: string | null;
  hashtags: string[];
  tone: string | null;
  objective: string | null;
  target_audience: string | null;
  creative_concept: string | null;
  visual_direction: string | null;
  video_idea: string | null;
  ai_reasoning: string | null;
  scheduled_at: string | null;
  qa_status: QAStatus | null;
  qa_score: number | null;
  qa_report: QAReport | null;
  is_auto_publish: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialAccountSafe {
  id: string;
  company_id: string;
  platform: Platform;
  status: 'not_connected' | 'connected' | 'error';
  account_label: string | null;
  external_id: string | null;
  scopes: string[];
  last_tested_at: string | null;
  token_expires_at: string | null;
}