import type { CampaignSettings, RegistrationField } from '../types';

export const DEFAULT_REGISTRATION_FIELDS: RegistrationField[] = [
  {
    id: 'field-full-name',
    name: 'fullName',
    label: 'Full Name',
    type: 'text',
    placeholder: 'Enter your full name',
    required: true,
    isCore: true,
  },
  {
    id: 'field-section',
    name: 'sectionOrDepartment',
    label: 'Section / Class / Department',
    type: 'text',
    placeholder: 'e.g., Senior Wing / Humanities / Batch 2024',
    required: true,
    isCore: true,
  },
  {
    id: 'field-mobile',
    name: 'mobile',
    label: 'Mobile Number',
    type: 'phone',
    placeholder: 'e.g., +91 98765 43210',
    required: true,
    isCore: true,
  },
  {
    id: 'field-email',
    name: 'email',
    label: 'Email Address',
    type: 'email',
    placeholder: 'name@example.com',
    required: true,
    isCore: true,
  },
];

export const OPTIONAL_FIELD_PRESETS: Array<Omit<RegistrationField, 'id'>> = [
  {
    name: 'gender',
    label: 'Gender',
    type: 'dropdown',
    required: false,
    options: ['Male', 'Female', 'Prefer not to say'],
  },
  {
    name: 'institution',
    label: 'Institution / Organization',
    type: 'text',
    placeholder: 'School, college, or organization name',
    required: false,
  },
  {
    name: 'age',
    label: 'Age',
    type: 'number',
    placeholder: 'Enter age',
    required: false,
  },
  {
    name: 'address',
    label: 'Address',
    type: 'textarea',
    placeholder: 'City, State, or full residential address',
    required: false,
  },
];

export const DEFAULT_CAMPAIGN_SETTINGS: CampaignSettings = {
  campaignName: 'CONSORTIUM 30',
  tagline: '30 Years of Legacy. A Future of Possibilities.',
  secondaryTagline: 'One Legacy. Endless Possibilities.',
  organizationName: 'Consortium',
  heroEyebrow: 'THIRTIETH ANNIVERSARY CAMPAIGN',
  heroHeading: 'Thirty Years of Scholarship, Character & Vision.',
  heroDescription:
    'A month-long festival of intellectual summits, cultural showcases, civic initiatives, and creative forums leading up to the 30th Anniversary Conference of Consortium.',
  heroImageUrl: '',
  campaignStartDate: '2027-01-10',
  campaignEndDate: '2027-02-10',
  conferenceDate: '2027-02-10T09:30',
  venue: 'Consortium Main Campus & Grand Auditorium',
  aboutHeading: 'Three Decades of Shaping Thoughtful Leaders',
  aboutIntro:
    'Founded thirty years ago with a commitment to academic rigor, ethical leadership, and community upliftment, Consortium marks its Pearl Jubilee with a landmark month-long campaign.',
  aboutJourney:
    'From a modest founding cohort to a vibrant center of learning across disciplines, Consortium has nurtured generations of scholars, writers, innovators, and community builders. CONSORTIUM 30 brings together alumni, students, educators, and thought leaders in celebration and forward inquiry.',
  aboutObjectives: [
    'Celebrate 30 years of educational excellence, alumni impact, and institutional heritage.',
    'Host interdisciplinary academic forums, literary dialogues, and student innovation summits.',
    'Engage the wider community through cultural exhibitions, workshops, and service initiatives.',
    'Articulate a bold 2030+ vision for future-ready scholarship and ethical leadership.',
  ],
  aboutMessage:
    'CONSORTIUM 30 is more than a milestone—it is an open invitation to reflect on where we began, showcase what our community creates today, and co-author the possibilities of the next thirty years.',
  aboutImages: [],
  logoUrl: '',
  contactEmail: 'contact@consortium30.org',
  contactPhone: '+91 495 000 3030',
  address: 'Consortium Campus, Academic Heritage Park',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  youtubeUrl: 'https://youtube.com',
};

export const PROJECT_CATEGORY_SUGGESTIONS = [
  'Academic',
  'Cultural',
  'Literary',
  'Competitions',
  'Workshops',
  'Community',
  'Special Events',
];

export const GALLERY_CATEGORY_SUGGESTIONS = [
  'Inauguration',
  'Academic Forums',
  'Competitions',
  'Cultural Nights',
  'Workshops',
  'Campus Life',
  'Behind the Scenes',
];
