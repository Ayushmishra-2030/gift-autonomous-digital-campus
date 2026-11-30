import { ResourceLink } from '../types/campus';

export const GIFT_INSTITUTION_INFO = {
  name: 'Gandhi Institute for Technology (GIFT) Autonomous',
  shortName: 'GIFT Autonomous',
  location: 'Bhubaneswar, Odisha',
  affiliation: 'Autonomous Institution affiliated with BPUT, Odisha',
  campusAddress:
    'At: Gramadiha, P.O.: Gangapada, Bhubaneswar, Dist: Khurda, Odisha – 752054, India',
  campusPhone: '+91 7873008163',
  cityOfficeAddress:
    'B-004, Krishna Tower, P.O.: Nayapalli, Bhubaneswar, Odisha – 751012, India',
  cityOfficePhone: '+91 7873008182',
  vision: 'One College. One Platform. Everything Connected.',
};

export const VERIFIED_PROGRAMMES = [
  'B.Tech',
  'M.Tech',
  'MBA',
  'MCA',
  'BBA',
  'BCA',
  'Diploma (Polytechnic)',
  'Ph.D.',
];

export const VERIFIED_BTECH_DEPARTMENTS = [
  'Computer Science and Engineering (CSE)',
  'Computer Science and Engineering (AI)',
  'Computer Engineering',
  'Electronics and Communication Engineering (ECE)',
  'Electrical and Electronics Engineering (EEE)',
  'Mechanical Engineering',
  'Civil Engineering (CE)',
  'Agriculture Engineering',
];

export const VERIFIED_SEMESTERS = [
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester',
];

/**
 * Verified 1st Semester B.Tech sections and upper-semester CSE groups
 * observed in public search results from timetable.gift.edu.in.
 */
export const VERIFIED_SECTIONS_BY_SEMESTER: Record<string, string[]> = {
  '1st Semester': [
    'Anand',
    'Behera',
    'Bhaba',
    'Bose',
    'Kalam',
    'Khosla',
    'Raman',
    'Sarabhai',
    'Visvesvaraya',
  ],
  '3rd Semester': ['CSE - Smart', 'CSE - Genius', 'CSE (AI)'],
  '5th Semester': ['CSE - Smart', 'CSE - Genius', 'CSE (AI)'],
  '7th Semester': ['CSE - Smart', 'CSE - Genius', 'CSE (AI)'],
};

/**
 * Verified CSE Faculty Directory entries from gift.edu.in
 */
export const VERIFIED_CSE_FACULTY_DIRECTORY = [
  { name: 'Dr. Aswini Kumar Mohanty', designation: 'Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Dr. Bijaya Kumar Nanda', designation: 'Professor', specialization: 'AIML' },
  { name: 'Dr. D B K Kamesh', designation: 'Professor', specialization: 'AIML' },
  { name: 'Dr. Sasanko Sekhar Gantayat', designation: 'Professor', specialization: 'Data Science with Machine Learning' },
  { name: 'Dr. Satya Ranjan Pattanaik', designation: 'Professor', specialization: 'AIML' },
  { name: 'Dr. Sujit Kumar Panda', designation: 'Professor', specialization: 'AIML' },
  { name: 'Dr. Arbind Panda', designation: 'Associate Professor', specialization: 'Cloud Computing' },
  { name: 'Dr. Bata Krishna Tripathy', designation: 'Associate Professor', specialization: 'Machine Learning' },
  { name: 'Dr. Neelam Rout', designation: 'Associate Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Dr. Pratyush Ranjan Mohapatra', designation: 'Associate Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Dr. Sasmita Lenka', designation: 'Associate Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Dr. Satya Ranjan Biswal', designation: 'Associate Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Dr. Satya Sobhan Panigrahi', designation: 'Associate Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Dr. Sitanath Biswas', designation: 'Associate Professor', specialization: 'AIML' },
  { name: 'Dr. Suvendu Sekhar Sahoo', designation: 'Associate Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Akshay Prasad Satapathy', designation: 'Assistant Professor', specialization: 'Networking' },
  { name: 'Akshaya Kumar Behera', designation: 'Assistant Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Aliva Pattanaik', designation: 'Assistant Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Allupati Chakradhar Patro', designation: 'Assistant Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Anshuman Mishra', designation: 'Assistant Professor', specialization: 'Cloud Computing' },
  { name: 'Antaryami Muduli', designation: 'Assistant Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Apurba Ranjan Biswal', designation: 'Assistant Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Biswadarsi Biswal', designation: 'Assistant Professor', specialization: 'IoT' },
  { name: 'Biswajit Sahoo', designation: 'Assistant Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Fernadis Mishra', designation: 'Assistant Professor', specialization: 'Data Science & Machine Learning' },
  { name: 'Gati Krushna Nayak', designation: 'Assistant Professor', specialization: 'IoT' },
  { name: 'Girija Prasan Das', designation: 'Assistant Professor', specialization: 'Computer Science and Engineering' },
  { name: 'Gyanendra Singha', designation: 'Assistant Professor', specialization: 'AIML' },
];

export const OFFICIAL_GIFT_RESOURCES: ResourceLink[] = [
  {
    id: 'res-main',
    title: 'GIFT Autonomous Official Website',
    url: 'https://www.gift.edu.in/',
    category: 'Official Portals',
    description:
      'Main institutional portal for admissions, departments, faculty directory, circulars, and campus updates.',
    verified: true,
  },
  {
    id: 'res-student-tt',
    title: 'Official Student Timetable Portal',
    url: 'https://timetable.gift.edu.in/',
    category: 'Timetables',
    description:
      'Live class-wise timetables for B.Tech (1st–8th Sem), Diploma, BBA, BCA, and MCA sections.',
    verified: true,
  },
  {
    id: 'res-faculty-tt',
    title: 'Official Faculty-Wise Timetable',
    url: 'https://www.mytimetable.gift.edu.in/',
    category: 'Timetables',
    description:
      'Individual teaching schedules and theory/lab lecture loads across all academic departments.',
    verified: true,
  },
  {
    id: 'res-room-tt',
    title: 'Official Room & Lab Timetable',
    url: 'https://rooms.gift.edu.in/',
    category: 'Timetables',
    description:
      'Room-wise and laboratory-wise academic engagement schedules (lecture halls, drawing halls, labs).',
    verified: true,
  },
  {
    id: 'res-cms',
    title: 'Official College Management System (CMS / ERP)',
    url: 'https://www.college.gift.edu.in/index.php?r=site/login',
    category: 'CMS & ERP',
    description:
      'Official RB Soft-supported ERP login for official attendance, internal marks, and student records.',
    verified: true,
  },
  {
    id: 'res-cal',
    title: 'Official Academic Calendar',
    url: 'https://top-autonomous-college-in-odisha.gift.edu.in/academic-calendar/',
    category: 'Academic',
    description:
      'Official UG/PG academic calendars, semester start/end dates, and holiday circulars.',
    verified: true,
  },
  {
    id: 'res-reg',
    title: 'GIFT Autonomous Academic Regulations (PDF)',
    url: 'https://top-autonomous-college-in-odisha.gift.edu.in/wp-content/uploads/2024/ACADEMIC-REGULATIONS.pdf',
    category: 'Academic',
    description:
      'Official Academic Council regulations governing semester structure, credits, and evaluation.',
    verified: true,
  },
  {
    id: 'res-exam',
    title: 'Examination Notices & Schedules',
    url: 'https://www.gift.edu.in/',
    category: 'Examinations',
    description:
      'Semester examination schedules, modular test circulars, and autonomous exam cell notices.',
    verified: true,
  },
];

export const ACADEMIC_STRUCTURE_NOTES = [
  'Autumn (Odd) Semester: Typically July to December (1st, 3rd, 5th, 7th Semesters).',
  'Spring (Even) Semester: Typically January to June (2nd, 4th, 6th, 8th Semesters).',
  'Minimum Requirement: 12 teaching weeks (~72 teaching days) per semester excluding exams & holidays.',
  'Minimum Attendance Requirement: 75% subject-wise attendance is standard for semester eligibility.',
];
