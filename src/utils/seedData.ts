import { batchSeedCollection } from '../services/portalService';

export async function seedStarterSectionData() {
  const items: { collectionName: string; data: Record<string, unknown> }[] = [
    // Notices
    {
      collectionName: 'notices',
      data: {
        title: 'Final Exam Seat Plan & Admit Card Collection',
        content:
          'All students of Fall-2023 Section A are requested to collect their signed exam clearance slip from the Department Office before Thursday 3:00 PM. Carry your valid student ID card.',
        category: 'Exam',
        pinned: true,
        attachmentUrl: '',
        attachmentName: '',
        authorName: 'CR · Fall-2023 Sec A',
      },
    },
    {
      collectionName: 'notices',
      data: {
        title: 'CSE-305 Software Engineering Project Proposal Submission',
        content:
          'Form teams of 3-4 members and upload your one-page project abstract on Google Classroom by Sunday midnight. Keep your GitHub repository link included in the PDF.',
        category: 'Academic',
        pinned: false,
        attachmentUrl: '',
        attachmentName: '',
        authorName: 'CR · Fall-2023 Sec A',
      },
    },
    // Routine Slots
    {
      collectionName: 'routines',
      data: {
        day: 'Sunday',
        startTime: '08:30 AM',
        endTime: '10:00 AM',
        courseCode: 'CSE-301',
        courseTitle: 'Database Management Systems',
        room: 'AB-402',
        instructor: 'Dr. Mahmudul Hasan',
        classType: 'Theory',
      },
    },
    {
      collectionName: 'routines',
      data: {
        day: 'Sunday',
        startTime: '10:15 AM',
        endTime: '11:45 AM',
        courseCode: 'CSE-305',
        courseTitle: 'Software Engineering',
        room: 'AB-402',
        instructor: 'Farhana Rahman',
        classType: 'Theory',
      },
    },
    {
      collectionName: 'routines',
      data: {
        day: 'Monday',
        startTime: '09:00 AM',
        endTime: '11:30 AM',
        courseCode: 'CSE-302',
        courseTitle: 'DBMS Sessional Lab',
        room: 'Lab-204',
        instructor: 'Dr. Mahmudul Hasan',
        classType: 'Lab',
      },
    },
    {
      collectionName: 'routines',
      data: {
        day: 'Tuesday',
        startTime: '10:15 AM',
        endTime: '11:45 AM',
        courseCode: 'CSE-307',
        courseTitle: 'Computer Networks',
        room: 'AB-309',
        instructor: 'Tariqul Islam',
        classType: 'Theory',
      },
    },
    {
      collectionName: 'routines',
      data: {
        day: 'Wednesday',
        startTime: '01:30 PM',
        endTime: '03:00 PM',
        courseCode: 'MAT-303',
        courseTitle: 'Numerical Methods',
        room: 'AB-211',
        instructor: 'Nusrat Jahan',
        classType: 'Theory',
      },
    },
    // Class Updates
    {
      collectionName: 'classUpdates',
      data: {
        courseCode: 'CSE-307',
        courseTitle: 'Computer Networks',
        updateType: 'Room Changed',
        date: '2026-12-06',
        originalInfo: 'Room AB-309 · 10:15 AM',
        newInfo: 'Room AB-501 (Seminar Hall) · 10:15 AM',
        note: 'Projector maintenance in AB-309; sir requested shifting to AB-501.',
      },
    },
    {
      collectionName: 'classUpdates',
      data: {
        courseCode: 'MAT-303',
        courseTitle: 'Numerical Methods',
        updateType: 'Extra Class',
        date: '2026-12-08',
        originalInfo: 'Regular schedule',
        newInfo: 'Room AB-211 · 03:15 PM - 04:30 PM',
        note: 'Revision session covering Newton-Raphson & Runge-Kutta problem sets before Quiz 3.',
      },
    },
    // Exams & Results
    {
      collectionName: 'exams',
      data: {
        courseCode: 'CSE-301',
        courseTitle: 'Database Management Systems',
        examType: 'Quiz',
        examDate: '2026-12-10',
        examTime: '09:00 AM',
        room: 'AB-402',
        syllabus: 'Normalization (1NF to BCNF), Functional Dependencies, and Indexing basics.',
        resultFileUrl: '',
        resultFileName: '',
        resultFileType: 'none',
      },
    },
    {
      collectionName: 'exams',
      data: {
        courseCode: 'CSE-305',
        courseTitle: 'Software Engineering',
        examType: 'Midterm',
        examDate: '2026-11-18',
        examTime: 'Published',
        room: 'AB-402',
        syllabus: 'SDLC, Agile Scrum, Requirement Engineering, UML Diagrams.',
        resultFileUrl: '/src/assets/images/gallery_project_showcase_1796203458942.jpg',
        resultFileName: 'CSE305-Midterm-Summary-Preview.jpg',
        resultFileType: 'image',
      },
    },
    // Assignments
    {
      collectionName: 'assignments',
      data: {
        courseCode: 'CSE-301',
        title: 'University Library ER Diagram & SQL Schema',
        description:
          'Design a normalized relational schema (minimum 8 tables) with primary/foreign keys, sample insert queries, and 5 analytical JOIN queries.',
        deadline: '2026-12-12',
        submissionLink: 'https://classroom.google.com',
        attachmentUrl: '',
        attachmentName: '',
        status: 'Open',
      },
    },
    {
      collectionName: 'assignments',
      data: {
        courseCode: 'CSE-307',
        title: 'Subnetting & VLSM Network Topology Report',
        description:
          'Calculate subnet masks for a 4-department campus network and attach Cisco Packet Tracer screenshots.',
        deadline: '2026-12-15',
        submissionLink: 'https://classroom.google.com',
        attachmentUrl: '',
        attachmentName: '',
        status: 'Extended',
      },
    },
    // Study Materials
    {
      collectionName: 'materials',
      data: {
        courseCode: 'CSE-301',
        title: 'Lecture 01–06: Relational Algebra & SQL Complete Slides',
        materialType: 'Slides',
        description: 'Official instructor lecture slide deck covering Chapter 2 & 3.',
        fileUrl: 'https://drive.google.com',
        fileName: 'CSE301-Lecture-Slides-Bundle',
        fileFormat: 'link',
      },
    },
    {
      collectionName: 'materials',
      data: {
        courseCode: 'MAT-303',
        title: 'Numerical Methods Handwritten Formula Sheet',
        materialType: 'Notes',
        description: 'Quick-reference derivation notes compiled by Section A study group.',
        fileUrl: 'https://drive.google.com',
        fileName: 'MAT303-Formula-Notes',
        fileFormat: 'link',
      },
    },
    // Courses
    {
      collectionName: 'courses',
      data: {
        courseCode: 'CSE-301',
        courseTitle: 'Database Management Systems',
        credits: 3,
        teacherName: 'Dr. Mahmudul Hasan',
        teacherDesignation: 'Associate Professor, CSE',
        officeRoom: 'Faculty Room 312',
        syllabusSummary: 'ER modeling, relational algebra, SQL, normalization, query optimization, transactions.',
      },
    },
    {
      collectionName: 'courses',
      data: {
        courseCode: 'CSE-305',
        courseTitle: 'Software Engineering',
        credits: 3,
        teacherName: 'Farhana Rahman',
        teacherDesignation: 'Assistant Professor, CSE',
        officeRoom: 'Faculty Room 208',
        syllabusSummary: 'Agile workflows, SRS documentation, software architecture, testing & QA.',
      },
    },
    {
      collectionName: 'courses',
      data: {
        courseCode: 'CSE-307',
        courseTitle: 'Computer Networks',
        credits: 3,
        teacherName: 'Tariqul Islam',
        teacherDesignation: 'Lecturer, CSE',
        officeRoom: 'Faculty Room 405',
        syllabusSummary: 'OSI & TCP/IP stack, IPv4/IPv6 addressing, routing protocols, socket programming.',
      },
    },
    {
      collectionName: 'courses',
      data: {
        courseCode: 'MAT-303',
        courseTitle: 'Numerical Methods',
        credits: 3,
        teacherName: 'Nusrat Jahan',
        teacherDesignation: 'Assistant Professor, Mathematics',
        officeRoom: 'Science Block 114',
        syllabusSummary: 'Root finding, interpolation, numerical differentiation, ODE solvers.',
      },
    },
    // Events
    {
      collectionName: 'events',
      data: {
        title: 'CSE-305 Mid-Semester Project Pitch Day',
        eventType: 'Presentation',
        eventDate: '2026-12-14',
        eventTime: '11:00 AM',
        venue: 'Main Auditorium (3rd Floor)',
        description: 'Each group gets 6 minutes to present problem statement, architecture, and live UI wireframe.',
      },
    },
    {
      collectionName: 'events',
      data: {
        title: 'Victory Day Campus Holiday',
        eventType: 'Holiday',
        eventDate: '2026-12-16',
        eventTime: 'All Day',
        venue: 'University Campus',
        description: 'All classes and labs remain suspended. Morning cultural program at Central Courtyard.',
      },
    },
    // Important Links
    {
      collectionName: 'links',
      data: {
        title: 'Section A Master Google Drive',
        category: 'Google Drive',
        url: 'https://drive.google.com',
        courseCode: 'ALL',
        description: 'Central folder with all lecture slides, past papers, and lab manuals.',
      },
    },
    {
      collectionName: 'links',
      data: {
        title: 'CSE-301 & 305 Google Classroom',
        category: 'Google Classroom',
        url: 'https://classroom.google.com',
        courseCode: 'CSE-301',
        description: 'Official classroom portal for assignment submissions and instructor announcements.',
      },
    },
    {
      collectionName: 'links',
      data: {
        title: 'Extra Class Google Meet Room',
        category: 'Google Meet',
        url: 'https://meet.google.com',
        courseCode: 'ALL',
        description: 'Standard online makeup class link for Fall-2023 Section A.',
      },
    },
    // Students & CR Info
    {
      collectionName: 'students',
      data: {
        studentId: '232-115-001',
        name: 'Masum Ahmed',
        role: 'CR',
        batch: 'Fall-2023 · Sec A',
        note: 'Class Representative · Routine & Exam Coordination',
      },
    },
    {
      collectionName: 'students',
      data: {
        studentId: '232-115-014',
        name: 'Sadia Afrin',
        role: 'Co-CR',
        batch: 'Fall-2023 · Sec A',
        note: 'Assistant Class Representative · Notes & Lab Support',
      },
    },
    {
      collectionName: 'students',
      data: {
        studentId: '232-115-022',
        name: 'Rafiqul Hasan',
        role: 'Student',
        batch: 'Fall-2023 · Sec A',
        note: 'Section A Regular Student',
      },
    },
    // Gallery
    {
      collectionName: 'gallery',
      data: {
        title: 'Section A Orientation & Study Circle',
        eventLabel: 'Orientation Day',
        date: '2026-10-12',
        imageUrl: '/src/assets/images/gallery_orientation_day_1796203459138.jpg',
        caption: 'Group brainstorming session during our semester kickoff workshop.',
      },
    },
    {
      collectionName: 'gallery',
      data: {
        title: 'Engineering Project Showcase',
        eventLabel: 'Project Demo',
        date: '2026-11-04',
        imageUrl: '/src/assets/images/gallery_project_showcase_1796203458942.jpg',
        caption: 'Section A team presenting system architecture in the department auditorium.',
      },
    },
    {
      collectionName: 'gallery',
      data: {
        title: 'Pre-Midterm Library Prep Session',
        eventLabel: 'Campus Life',
        date: '2026-11-15',
        imageUrl: '/src/assets/images/gallery_campus_library_1796203460701.jpg',
        caption: 'Afternoon preparation at the central university library.',
      },
    },
  ];

  await batchSeedCollection(items);
}
