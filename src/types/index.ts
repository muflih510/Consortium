import type { Timestamp } from 'firebase/firestore';

export type FirestoreDate = Timestamp | Date | string | null | undefined;

export interface CampaignSettings {
  campaignName: string;
  tagline: string;
  secondaryTagline: string;
  organizationName: string;
  heroEyebrow: string;
  heroHeading: string;
  heroDescription: string;
  heroImageUrl: string;
  campaignStartDate: string; // YYYY-MM-DD
  campaignEndDate: string; // YYYY-MM-DD
  conferenceDate: string; // ISO datetime or YYYY-MM-DDTHH:mm
  venue: string;
  aboutHeading: string;
  aboutIntro: string;
  aboutJourney: string;
  aboutObjectives: string[];
  aboutMessage: string;
  aboutImages: string[];
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  updatedAt?: FirestoreDate;
}

export type RegistrationFieldType =
  | 'text'
  | 'number'
  | 'email'
  | 'phone'
  | 'textarea'
  | 'dropdown'
  | 'radio';

export interface RegistrationField {
  id: string;
  name: string; // key stored in customFields or core
  label: string;
  type: RegistrationFieldType;
  placeholder?: string;
  required: boolean;
  options?: string[];
  isCore?: boolean; // true for default fields if preserved
}

export type ProjectStatus = 'draft' | 'published';

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  coverImage: string;
  eventDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  venue: string;
  registrationStartDate: string; // YYYY-MM-DD
  registrationDeadline: string; // YYYY-MM-DD
  maxParticipants: number; // 0 = unlimited
  registrationEnabled: boolean;
  registrationFields: RegistrationField[];
  instructions: string;
  status: ProjectStatus;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export type RegistrationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface Registration {
  id: string;
  projectId: string;
  projectTitle: string;
  projectSlug: string;
  registrationNumber: string;
  name: string;
  sectionOrDepartment: string;
  mobile: string;
  email: string;
  customFields: Record<string, string | number>;
  status: RegistrationStatus;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export interface ProjectCounter {
  projectId: string;
  count: number;
  updatedAt?: FirestoreDate;
}

export interface ScheduleSpeaker {
  name: string;
  role?: string;
  photoUrl?: string;
}

export interface ScheduleItem {
  id: string;
  title: string;
  projectId: string;
  projectTitle?: string;
  category: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  venue: string;
  description: string;
  speakers?: ScheduleSpeaker[];
  published: boolean;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export interface GalleryPhoto {
  id: string;
  imageUrl: string;
  publicId?: string;
  caption: string;
  projectId: string;
  projectTitle?: string;
  category: string;
  published: boolean;
  createdAt?: FirestoreDate;
}

export type UpdateCategory =
  | 'Announcement'
  | 'Important Notice'
  | 'Event Update'
  | 'News';

export interface LiveUpdate {
  id: string;
  title: string;
  content: string;
  category: UpdateCategory;
  coverImage?: string;
  published: boolean;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export interface Poster {
  id: string;
  title: string;
  imageUrl: string;
  description: string;
  displayOrder: number;
  published: boolean;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export interface Brochure {
  id: string;
  title: string;
  description: string;
  fileUrl: string;
  fileName?: string;
  published: boolean;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export interface Sponsor {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string;
  category: string;
  displayOrder: number;
  published: boolean;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export interface AdminUser {
  uid: string;
  email: string;
  name?: string;
  role: 'admin';
  active: boolean;
}
