import { Timestamp } from 'firebase/firestore';

export type ModuleId =
  | 'dashboard'
  | 'notices'
  | 'routine'
  | 'class-updates'
  | 'exams'
  | 'assignments'
  | 'materials'
  | 'courses'
  | 'events'
  | 'links'
  | 'students'
  | 'gallery'
  | 'admin';

export const NOTICE_CATEGORIES = ['Academic', 'Exam', 'Event', 'Urgent', 'General'] as const;
export type NoticeCategory = (typeof NOTICE_CATEGORIES)[number];

export const ROUTINE_DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'] as const;
export type RoutineDay = (typeof ROUTINE_DAYS)[number];

export const CLASS_TYPES = ['Theory', 'Lab', 'Tutorial'] as const;
export type ClassType = (typeof CLASS_TYPES)[number];

export const CLASS_UPDATE_TYPES = ['Cancelled', 'Room Changed', 'Extra Class', 'Rescheduled'] as const;
export type ClassUpdateType = (typeof CLASS_UPDATE_TYPES)[number];

export const EXAM_TYPES = ['Quiz', 'Midterm', 'Final', 'Lab Test', 'Result Sheet'] as const;
export type ExamType = (typeof EXAM_TYPES)[number];

export const ASSIGNMENT_STATUSES = ['Open', 'Extended', 'Closed'] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

export const MATERIAL_TYPES = ['Slides', 'Notes', 'PDF Book', 'Lab Manual', 'Past Question'] as const;
export type MaterialType = (typeof MATERIAL_TYPES)[number];

export const EVENT_TYPES = ['Presentation', 'Holiday', 'Program', 'Workshop', 'Academic'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const LINK_CATEGORIES = [
  'Google Classroom',
  'Google Drive',
  'Google Meet',
  'University Portal',
  'Community',
] as const;
export type LinkCategory = (typeof LINK_CATEGORIES)[number];

export const STUDENT_ROLES = ['CR', 'Co-CR', 'Student'] as const;
export type StudentRole = (typeof STUDENT_ROLES)[number];

export const MAX_LENGTHS = {
  title: 200,
  shortTitle: 150,
  content: 5000,
  description: 3000,
  syllabus: 2000,
  note: 1000,
  shortNote: 300,
  courseCode: 30,
  room: 50,
  url: 500,
  dataUrl: 750000,
  fileName: 200,
  name: 120,
  studentId: 40,
} as const;

export interface BaseDoc {
  id: string;
  authorId: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface Notice extends BaseDoc {
  title: string;
  content: string;
  category: NoticeCategory;
  pinned: boolean;
  attachmentUrl?: string;
  attachmentName?: string;
  authorName: string;
}

export interface RoutineSlot extends BaseDoc {
  day: RoutineDay;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseTitle: string;
  room: string;
  instructor: string;
  classType: ClassType;
}

export interface RoutineSheet extends BaseDoc {
  title: string;
  semester: string;
  fileUrl: string;
  fileName: string;
  fileType: 'image' | 'pdf' | 'link';
}

export interface ClassUpdate extends BaseDoc {
  courseCode: string;
  courseTitle: string;
  updateType: ClassUpdateType;
  date: string;
  originalInfo?: string;
  newInfo: string;
  note?: string;
}

export interface ExamItem extends BaseDoc {
  courseCode: string;
  courseTitle: string;
  examType: ExamType;
  examDate: string;
  examTime?: string;
  room?: string;
  syllabus?: string;
  resultFileUrl?: string;
  resultFileName?: string;
  resultFileType: 'none' | 'image' | 'pdf' | 'link';
}

export interface AssignmentItem extends BaseDoc {
  courseCode: string;
  title: string;
  description: string;
  deadline: string;
  submissionLink?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  status: AssignmentStatus;
}

export interface StudyMaterial extends BaseDoc {
  courseCode: string;
  title: string;
  materialType: MaterialType;
  description?: string;
  fileUrl: string;
  fileName: string;
  fileFormat: 'pdf' | 'image' | 'link';
}

export interface CourseInfo extends BaseDoc {
  courseCode: string;
  courseTitle: string;
  credits: number;
  teacherName: string;
  teacherDesignation?: string;
  officeRoom?: string;
  syllabusSummary?: string;
}

export interface SectionEvent extends BaseDoc {
  title: string;
  eventType: EventType;
  eventDate: string;
  eventTime?: string;
  venue?: string;
  description?: string;
}

export interface ImportantLink extends BaseDoc {
  title: string;
  category: LinkCategory;
  url: string;
  courseCode?: string;
  description?: string;
}

export interface StudentRecord extends BaseDoc {
  studentId: string;
  name: string;
  role: StudentRole;
  batch: string;
  note?: string;
}

export interface GalleryPhoto extends BaseDoc {
  title: string;
  eventLabel: string;
  date: string;
  imageUrl: string;
  caption?: string;
}

export interface PortalData {
  notices: Notice[];
  routines: RoutineSlot[];
  routineSheets: RoutineSheet[];
  classUpdates: ClassUpdate[];
  exams: ExamItem[];
  assignments: AssignmentItem[];
  materials: StudyMaterial[];
  courses: CourseInfo[];
  events: SectionEvent[];
  links: ImportantLink[];
  students: StudentRecord[];
  gallery: GalleryPhoto[];
}
