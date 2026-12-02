import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Eye,
  FileText,
  MapPin,
  Pin,
} from 'lucide-react';
import {
  CLASS_UPDATE_TYPES,
  ClassUpdate,
  ModuleId,
  NOTICE_CATEGORIES,
  Notice,
  PortalData,
  ROUTINE_DAYS,
  RoutineDay,
} from '../../types';
import { formatTimestamp } from '../../utils/fileHelpers';
import {
  EmptyState,
  FileActionButton,
  ImageWithFallback,
  LoadingRows,
  MediaPreviewModal,
  SearchInput,
  SectionHeader,
} from '../SharedUI';

const HERO_BANNER_SRC = '/src/assets/images/campus_hero_banner_1796203460080.jpg';

export function DashboardOverview({
  data,
  loading,
  onNavigate,
  isAdmin,
}: {
  data: PortalData;
  loading: boolean;
  onNavigate: (id: ModuleId) => void;
  isAdmin: boolean;
}) {
  const openAssignments = data.assignments.filter((a) => a.status !== 'Closed');
  const pinnedNotices = [...data.notices].sort((a, b) => Number(b.pinned) - Number(a.pinned)).slice(0, 4);
  const recentUpdates = data.classUpdates.slice(0, 4);
  const upcomingEvents = data.events.slice(0, 4);
  const quickLinks = data.links.slice(0, 4);

  const todayName = useMemo(() => {
    const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const name = names[new Date().getDay()];
    return name === 'Friday' ? 'Sunday' : (name as RoutineDay);
  }, []);

  const todayClasses = useMemo(
    () =>
      data.routines
        .filter((r) => r.day === todayName)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [data.routines, todayName]
  );

  const isPortalEmpty =
    !loading &&
    data.notices.length === 0 &&
    data.routines.length === 0 &&
    data.courses.length === 0;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[220px] flex items-end">
        <ImageWithFallback
          src={HERO_BANNER_SRC}
          alt="University campus academic courtyard"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20"
          aria-hidden="true"
        />
        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-blue-200 tracking-wide">
              Fall-2023 Batch · Section A Academic Hub
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Section A Live Portal
            </h1>
            <p className="mt-2 text-sm text-slate-200 max-w-2xl">
              Centralized notices, weekly schedule, room updates, exam results, assignments, and study resources maintained by your Class Representative.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="px-4 py-2 text-xs font-medium text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Weekly Routine
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAdmin ? 'Open Admin Console' : 'CR Admin Login'}
            </button>
          </div>
        </div>
      </div>

      {/* 4-Column Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Active Notices',
            value: data.notices.length,
            sub: `${data.notices.filter((n) => n.pinned).length} pinned`,
            target: 'notices' as ModuleId,
          },
          {
            label: 'Open Assignments',
            value: openAssignments.length,
            sub: `${data.assignments.length} total tasks`,
            target: 'assignments' as ModuleId,
          },
          {
            label: 'Exams & Results',
            value: data.exams.length,
            sub: `${data.exams.filter((e) => e.resultFileType !== 'none').length} sheets uploaded`,
            target: 'exams' as ModuleId,
          },
          {
            label: 'Study Materials',
            value: data.materials.length,
            sub: `${data.courses.length} active courses`,
            target: 'materials' as ModuleId,
          },
        ].map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => onNavigate(stat.target)}
            className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 transition-colors cursor-pointer group"
          >
            <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
              {loading ? '—' : stat.value}
            </p>
            <p className="mt-1 text-xs text-slate-500 flex items-center justify-between">
              <span>{stat.sub}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 transition-colors" />
            </p>
          </button>
        ))}
      </div>

      {isPortalEmpty ? (
        <EmptyState
          title="Welcome to Fall-2023 Section A Portal"
          description="Your live database is connected and ready. Sign in as the Section CR in the Admin Panel to publish your first notice or populate the starter academic template in one click."
          action={
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              Open CR Admin Panel
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 cols: Notices + Class Updates */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">Recent Notices</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('notices')}
                  className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap cursor-pointer"
                >
                  All Notices
                </button>
              </div>
              {loading ? (
                <div className="pt-4">
                  <LoadingRows count={3} />
                </div>
              ) : pinnedNotices.length === 0 ? (
                <p className="py-8 text-sm text-slate-500 text-center">No notices posted yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {pinnedNotices.map((notice) => (
                    <div key={notice.id} className="py-4 first:pt-4 last:pb-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        {notice.pinned ? (
                          <span className="inline-flex items-center gap-1 font-medium text-blue-700">
                            <Pin className="w-3 h-3" /> Pinned
                          </span>
                        ) : null}
                        {notice.pinned ? <span aria-hidden="true">·</span> : null}
                        <span className="font-medium text-slate-700">{notice.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatTimestamp(notice.createdAt)}</span>
                      </div>
                      <h3 className="mt-1 text-sm font-semibold text-slate-900">{notice.title}</h3>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-2">{notice.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">Latest Class Updates</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('class-updates')}
                  className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap cursor-pointer"
                >
                  View All
                </button>
              </div>
              {recentUpdates.length === 0 ? (
                <p className="py-8 text-sm text-slate-500 text-center">
                  All scheduled classes are running normally.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentUpdates.map((upd) => (
                    <div key={upd.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-medium text-slate-900 tabular-nums">
                            {upd.courseCode}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <UpdateStatusText type={upd.updateType} />
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="text-slate-500 font-mono tabular-nums">{upd.date}</span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-slate-900 truncate">
                          {upd.newInfo}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right 5 cols: Day Schedule + Events + Quick Links */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">{todayName} Schedule</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('routine')}
                  className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap cursor-pointer"
                >
                  Full Routine
                </button>
              </div>
              {todayClasses.length === 0 ? (
                <p className="py-6 text-sm text-slate-500 text-center">
                  No classes listed for {todayName}.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {todayClasses.map((slot) => (
                    <div key={slot.id} className="py-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-slate-500 tabular-nums">
                          {slot.startTime} – {slot.endTime} · {slot.classType}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-slate-900 truncate">
                          {slot.courseCode} — {slot.courseTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 truncate">{slot.instructor}</p>
                      </div>
                      <span className="text-xs font-mono font-medium text-slate-700 shrink-0 tabular-nums">
                        {slot.room}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">Upcoming Events</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('events')}
                  className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap cursor-pointer"
                >
                  Calendar
                </button>
              </div>
              {upcomingEvents.length === 0 ? (
                <p className="py-6 text-sm text-slate-500 text-center">No upcoming events.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {upcomingEvents.map((ev) => (
                    <div key={ev.id} className="py-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          {ev.eventType} · <span className="font-mono tabular-nums">{ev.eventDate}</span>
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-slate-900 truncate">{ev.title}</p>
                      </div>
                      {ev.venue ? (
                        <span className="text-xs text-slate-500 shrink-0">{ev.venue}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {quickLinks.length > 0 ? (
              <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
                  <h2 className="text-base font-semibold text-slate-900">Quick Links</h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('links')}
                    className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    All Links
                  </button>
                </div>
                <div className="mt-3 space-y-2">
                  {quickLinks.map((lnk) => (
                    <a
                      key={lnk.id}
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 py-2 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{lnk.title}</p>
                        <p className="text-xs text-slate-500 truncate">{lnk.category}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export function NoticeBoardModule({
  notices,
  loading,
}: {
  notices: Notice[];
  loading: boolean;
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [preview, setPreview] = useState<{
    title: string;
    url: string;
    fileName?: string;
    type: 'image' | 'pdf' | 'link';
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notices]
      .sort((a, b) => Number(b.pinned) - Number(a.pinned))
      .filter((n) => {
        if (category !== 'All' && n.category !== category) return false;
        if (q && !n.title.toLowerCase().includes(q) && !n.content.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });
  }, [notices, search, category]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Notice Board"
        subtitle="Regular notices, exam directives, and important section announcements published by the CR."
        action={<SearchInput value={search} onChange={setSearch} placeholder="Search notices..." />}
      />

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['All', ...NOTICE_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingRows count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching notices"
          description="There are no notices in this category right now. Check back later or clear your filter."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((notice) => (
            <article
              key={notice.id}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {notice.pinned ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                    <Pin className="w-3.5 h-3.5" /> Pinned
                  </span>
                ) : null}
                {notice.pinned ? <span aria-hidden="true">·</span> : null}
                <span
                  className={`font-medium ${
                    notice.category === 'Urgent' ? 'text-red-700' : 'text-slate-700'
                  }`}
                >
                  {notice.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatTimestamp(notice.createdAt)}</span>
                <span aria-hidden="true">·</span>
                <span>Posted by {notice.authorName}</span>
              </div>

              <h2 className="mt-2 text-lg font-semibold text-slate-900">{notice.title}</h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line max-w-4xl">
                {notice.content}
              </p>

              {notice.attachmentUrl ? (
                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
                  <FileActionButton
                    url={notice.attachmentUrl}
                    fileName={notice.attachmentName || notice.title}
                    label={notice.attachmentName || 'Download Attachment'}
                    variant="secondary"
                  />
                  {notice.attachmentUrl.startsWith('data:image') ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreview({
                          title: notice.title,
                          url: notice.attachmentUrl!,
                          fileName: notice.attachmentName,
                          type: 'image',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview Image
                    </button>
                  ) : null}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      <MediaPreviewModal item={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

export function ClassRoutineModule({
  routines,
  sheets,
  loading,
}: {
  routines: PortalData['routines'];
  sheets: PortalData['routineSheets'];
  loading: boolean;
}) {
  const [selectedDay, setSelectedDay] = useState<string>('All');
  const [preview, setPreview] = useState<{
    title: string;
    url: string;
    fileName?: string;
    type: 'image' | 'pdf' | 'link';
  } | null>(null);

  const daysToDisplay = selectedDay === 'All' ? ROUTINE_DAYS : ([selectedDay] as RoutineDay[]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Class Routine"
        subtitle="Weekly Fall-2023 Section A timetable and downloadable official routine sheets."
      />

      {/* Uploaded Routine Sheets */}
      {sheets.length > 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Official Routine Sheets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sheets.map((sheet) => (
              <div
                key={sheet.id}
                className="flex items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{sheet.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {sheet.semester} · {sheet.fileType.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setPreview({
                        title: sheet.title,
                        url: sheet.fileUrl,
                        fileName: sheet.fileName,
                        type: sheet.fileType,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                  <FileActionButton
                    url={sheet.fileUrl}
                    fileName={sheet.fileName}
                    label="Download"
                    variant="primary"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Day Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['All', ...ROUTINE_DAYS].map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setSelectedDay(day)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedDay === day
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingRows count={4} />
      ) : routines.length === 0 ? (
        <EmptyState
          title="No routine slots added yet"
          description="Once the CR adds weekly class slots or uploads the routine sheet from the Admin Panel, they will appear here."
        />
      ) : (
        <div className="space-y-5">
          {daysToDisplay.map((day) => {
            const slots = routines
              .filter((r) => r.day === day)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            if (selectedDay === 'All' && slots.length === 0) return null;

            return (
              <div key={day} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">{day}</h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {slots.length} {slots.length === 1 ? 'class' : 'classes'}
                  </span>
                </div>
                {slots.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 text-center">No classes scheduled on {day}.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                          <th className="py-3 px-5">Time</th>
                          <th className="py-3 px-5">Course</th>
                          <th className="py-3 px-5">Type</th>
                          <th className="py-3 px-5">Instructor</th>
                          <th className="py-3 px-5 text-right">Room</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {slots.map((slot) => (
                          <tr key={slot.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-5 font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                              {slot.startTime} – {slot.endTime}
                            </td>
                            <td className="py-3.5 px-5">
                              <span className="font-mono text-xs font-semibold text-blue-700 mr-2 tabular-nums">
                                {slot.courseCode}
                              </span>
                              <span className="font-medium text-slate-900">{slot.courseTitle}</span>
                            </td>
                            <td className="py-3.5 px-5 text-xs text-slate-600">{slot.classType}</td>
                            <td className="py-3.5 px-5 text-xs text-slate-600">{slot.instructor}</td>
                            <td className="py-3.5 px-5 text-right font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                              {slot.room}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <MediaPreviewModal item={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

function UpdateStatusText({ type }: { type: ClassUpdate['updateType'] }) {
  if (type === 'Cancelled') {
    return <span className="font-semibold text-red-700">Cancelled</span>;
  }
  if (type === 'Extra Class') {
    return <span className="font-semibold text-emerald-700">Extra Class</span>;
  }
  if (type === 'Room Changed') {
    return <span className="font-semibold text-amber-700">Room Changed</span>;
  }
  return <span className="font-semibold text-blue-700">Rescheduled</span>;
}

export function ClassUpdatesModule({
  updates,
  loading,
}: {
  updates: ClassUpdate[];
  loading: boolean;
}) {
  const [filter, setFilter] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return updates.filter((u) => {
      if (filter !== 'All' && u.updateType !== filter) return false;
      if (
        q &&
        !u.courseCode.toLowerCase().includes(q) &&
        !u.courseTitle.toLowerCase().includes(q) &&
        !u.newInfo.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [updates, filter, search]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Class Updates"
        subtitle="Real-time alerts for class cancellations, room changes, extra makeup sessions, and rescheduled slots."
        action={<SearchInput value={search} onChange={setSearch} placeholder="Search course or room..." />}
      />

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['All', ...CLASS_UPDATE_TYPES].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setFilter(type)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === type
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingRows count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No class updates found"
          description="All regular classes follow the standard weekly routine unless an update is posted here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((upd) => (
            <article key={upd.id} className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {upd.courseCode}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <UpdateStatusText type={upd.updateType} />
                </div>
                <span className="font-mono text-slate-500 tabular-nums flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {upd.date}
                </span>
              </div>

              <h3 className="mt-2 text-base font-semibold text-slate-900">{upd.courseTitle}</h3>

              <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                {upd.originalInfo ? (
                  <p className="text-slate-500 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span>Previous: {upd.originalInfo}</span>
                  </p>
                ) : null}
                <p className="text-slate-900 font-medium flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-blue-700" />
                  <span>Updated: {upd.newInfo}</span>
                </p>
                {upd.note ? (
                  <p className="text-slate-600 pt-1 leading-relaxed flex items-start gap-2">
                    <FileText className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5" />
                    <span>{upd.note}</span>
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
