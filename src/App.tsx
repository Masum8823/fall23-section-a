import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  Bell,
  BookOpen,
  Calendar,
  Clock,
  FileCheck2,
  FolderOpen,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  Menu,
  Megaphone,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { auth } from './firebase';
import { checkIsAdminUser, subscribeCollection } from './services/portalService';
import {
  AssignmentItem,
  ClassUpdate,
  CourseInfo,
  ExamItem,
  GalleryPhoto,
  ImportantLink,
  ModuleId,
  Notice,
  PortalData,
  RoutineSheet,
  RoutineSlot,
  SectionEvent,
  StudentRecord,
  StudyMaterial,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  ClassRoutineModule,
  ClassUpdatesModule,
  DashboardOverview,
  NoticeBoardModule,
} from './components/modules/DashboardOverview';
import {
  AssignmentsModule,
  CoursesModule,
  ExamResultsModule,
  StudyMaterialsModule,
} from './components/modules/AcademicModules';
import {
  EventsCalendarModule,
  GalleryModule,
  ImportantLinksModule,
  StudentDirectoryModule,
} from './components/modules/CampusModules';
import { AdminPanel } from './components/admin/AdminPanel';

const NAV_ITEMS: { id: ModuleId; num: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', num: '01', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'notices', num: '02', label: 'Notice Board', icon: Megaphone },
  { id: 'routine', num: '03', label: 'Class Routine', icon: Clock },
  { id: 'class-updates', num: '04', label: 'Class Updates', icon: Bell },
  { id: 'exams', num: '05', label: 'Exam & Results', icon: FileCheck2 },
  { id: 'assignments', num: '06', label: 'Assignments', icon: GraduationCap },
  { id: 'materials', num: '07', label: 'Study Materials', icon: FolderOpen },
  { id: 'courses', num: '08', label: 'Courses', icon: BookOpen },
  { id: 'events', num: '09', label: 'Events & Calendar', icon: Calendar },
  { id: 'links', num: '10', label: 'Important Links', icon: Link2 },
  { id: 'students', num: '11', label: 'Student Directory', icon: Users },
  { id: 'gallery', num: '12', label: 'Gallery', icon: ImageIcon },
];

const EMPTY_DATA: PortalData = {
  notices: [],
  routines: [],
  routineSheets: [],
  classUpdates: [],
  exams: [],
  assignments: [],
  materials: [],
  courses: [],
  events: [],
  links: [],
  students: [],
  gallery: [],
};

function PortalApp() {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [data, setData] = useState<PortalData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminStatus = await checkIsAdminUser(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    let mounted = true;
    const handleErr = (err: Error) => {
      if (mounted) setSyncError(err.message);
    };

    const unsubs = [
      subscribeCollection<Notice>('notices', 'createdAt', 'desc', (items) => {
        if (mounted) {
          setData((prev) => ({ ...prev, notices: items }));
          setLoading(false);
        }
      }, handleErr),
      subscribeCollection<RoutineSlot>('routines', 'startTime', 'asc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, routines: items }));
      }, handleErr),
      subscribeCollection<RoutineSheet>('routineSheets', 'createdAt', 'desc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, routineSheets: items }));
      }, handleErr),
      subscribeCollection<ClassUpdate>('classUpdates', 'createdAt', 'desc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, classUpdates: items }));
      }, handleErr),
      subscribeCollection<ExamItem>('exams', 'examDate', 'asc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, exams: items }));
      }, handleErr),
      subscribeCollection<AssignmentItem>('assignments', 'deadline', 'asc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, assignments: items }));
      }, handleErr),
      subscribeCollection<StudyMaterial>('materials', 'createdAt', 'desc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, materials: items }));
      }, handleErr),
      subscribeCollection<CourseInfo>('courses', 'courseCode', 'asc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, courses: items }));
      }, handleErr),
      subscribeCollection<SectionEvent>('events', 'eventDate', 'asc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, events: items }));
      }, handleErr),
      subscribeCollection<ImportantLink>('links', 'createdAt', 'desc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, links: items }));
      }, handleErr),
      subscribeCollection<StudentRecord>('students', 'studentId', 'asc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, students: items }));
      }, handleErr),
      subscribeCollection<GalleryPhoto>('gallery', 'date', 'desc', (items) => {
        if (mounted) setData((prev) => ({ ...prev, gallery: items }));
      }, handleErr),
    ];

    const fallbackTimer = setTimeout(() => {
      if (mounted) setLoading(false);
    }, 2500);

    return () => {
      mounted = false;
      clearTimeout(fallbackTimer);
      unsubs.forEach((u) => u());
    };
  }, []);

  const navigate = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentNavLabel =
    activeModule === 'admin'
      ? 'Admin Dashboard'
      : NAV_ITEMS.find((n) => n.id === activeModule)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-5 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="text-left cursor-pointer"
          >
            <span className="block text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Fall-2023 · Sec A
            </span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5" aria-label="Portal modules">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-blue-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`} />
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">{item.num}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200">
          <button
            type="button"
            onClick={() => navigate('admin')}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeModule === 'admin'
                ? 'bg-slate-900 text-white'
                : 'bg-blue-700 text-white hover:bg-blue-800'
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span>{isAdmin ? 'Admin Console' : 'CR Admin Panel'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] h-full bg-white border-r border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
              <span className="text-sm font-bold text-slate-900">Fall-2023 · Sec A</span>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50 text-blue-800 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                <Shield className="w-4 h-4" />
                <span>{isAdmin ? 'Admin Console' : 'CR Admin Panel'}</span>
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-14 sm:h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0 truncate">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                Fall-2023 Section A
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{currentNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate(activeModule === 'admin' ? 'dashboard' : 'admin')}
              className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeModule === 'admin' ? 'Back to Portal' : isAdmin ? 'Manage Portal' : 'Admin Login'}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          {syncError ? (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
              Connection notice: Unable to synchronize some records right now. Please refresh or check Firestore rules.
            </div>
          ) : null}

          {activeModule === 'dashboard' && (
            <DashboardOverview
              data={data}
              loading={loading}
              onNavigate={navigate}
              isAdmin={isAdmin}
            />
          )}
          {activeModule === 'notices' && (
            <NoticeBoardModule notices={data.notices} loading={loading} />
          )}
          {activeModule === 'routine' && (
            <ClassRoutineModule
              routines={data.routines}
              sheets={data.routineSheets}
              loading={loading}
            />
          )}
          {activeModule === 'class-updates' && (
            <ClassUpdatesModule updates={data.classUpdates} loading={loading} />
          )}
          {activeModule === 'exams' && (
            <ExamResultsModule exams={data.exams} loading={loading} />
          )}
          {activeModule === 'assignments' && (
            <AssignmentsModule assignments={data.assignments} loading={loading} />
          )}
          {activeModule === 'materials' && (
            <StudyMaterialsModule materials={data.materials} loading={loading} />
          )}
          {activeModule === 'courses' && (
            <CoursesModule courses={data.courses} loading={loading} />
          )}
          {activeModule === 'events' && (
            <EventsCalendarModule events={data.events} loading={loading} />
          )}
          {activeModule === 'links' && (
            <ImportantLinksModule links={data.links} loading={loading} />
          )}
          {activeModule === 'students' && (
            <StudentDirectoryModule students={data.students} loading={loading} />
          )}
          {activeModule === 'gallery' && (
            <GalleryModule photos={data.gallery} loading={loading} />
          )}
          {activeModule === 'admin' && (
            <AdminPanel
              user={user}
              isAdmin={isAdmin}
              authLoading={authLoading}
              data={data}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 sm:px-8 py-4 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Fall-2023 Section A · Academic Student Portal</span>
          <span>Public read-only access for students · CR-managed updates</span>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalApp />
    </ErrorBoundary>
  );
}
