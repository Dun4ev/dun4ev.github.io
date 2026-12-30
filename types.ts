export interface Job {
  id: string;
  company: string;
  title: string;
  period: string;
  location: string;
  description: string[];
  technologies: string[];
}

export interface ExperienceStage {
  id: string;
  jobIds: string[];
}

export interface Project {
  imageWidth?: number;
  imageHeight?: number;
  id: string;
  title: string;
  description: string;
  tools: string[];
  link?: string;
  linkRu?: string;
  variants?: { label: string; href: string }[];
  caseStudy?: string;
  image?: string;
  video?: { preview: string; fullEn: string; fullRu: string };
  category?: string;
  usedAtWork?: boolean;
  role?: string;
  status?: string;
  impact?: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  description: string;
  category: string;
  format: string;
  href: string;
  tags: string[];
}

export interface ArticleItem {
  imageWidth?: number;
  imageHeight?: number;
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  readTime: string;
  href: string;
  tags: string[];
  highlight: string;
  image?: string;
}

export interface LabItem {
  imageWidth?: number;
  imageHeight?: number;
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  href: string;
  image?: string;
  tags: string[];
  status: string;
  highlight: string;
}

export interface SkillNode {
  id: string;
  group: number; // 1: Engineering, 2: Data/Tech, 3: Management
  radius: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface SkillLink {
  source: string | SkillNode;
  target: string | SkillNode;
  value: number;
}

export interface GraphData {
  nodes: SkillNode[];
  links: SkillLink[];
}
