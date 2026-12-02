import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import {
  EVENT_TYPES,
  GalleryPhoto,
  ImportantLink,
  LINK_CATEGORIES,
  SectionEvent,
  StudentRecord,
} from '../../types';
import { triggerDownload } from '../../utils/fileHelpers';
import {
  EmptyState,
  ImageWithFallback,
  LoadingRows,
  MediaPreviewModal,
  SearchInput,
  SectionHeader,
} from '../SharedUI';

export function EventsCalendarModule({
  events,
  loading,
}: {
  events: SectionEvent[];
  loading: boolean;
}) {
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [selectedDayStr, setSelectedDayStr] = useState<string>('');

  const year = cursorDate.getFullYear();
  const month = cursorDate.getMonth();
  const monthLabel = cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = new Date(year, month, 1).getDay();

  const eventDatesSet = useMemo(() => new Set(events.map((e) => e.eventDate)), [events]);

  const filtered = useMemo(() => {
    return [...events]
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
      .filter((e) => {
        if (typeFilter !== 'All' && e.eventType !== typeFilter) return false;
        if (selectedDayStr && e.eventDate !== selectedDayStr) return false;
        return true;
      });
  }, [events, typeFilter, selectedDayStr]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Events & Calendar"
        subtitle="Presentations, campus holidays, workshops, and academic schedule milestones."
      />

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['All', ...EVENT_TYPES].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              typeFilter === t
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mini Interactive Calendar */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">{monthLabel}</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setCursorDate(new Date(year, month - 1, 1))}
                className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setCursorDate(new Date(year, month + 1, 1))}
                className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400 mb-2">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-xs">
            {Array.from({ length: startWeekday }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const hasEvent = eventDatesSet.has(iso);
              const isSelected = selectedDayStr === iso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDayStr(isSelected ? '' : iso)}
                  className={`h-9 rounded-lg flex flex-col items-center justify-center font-mono tabular-nums transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-700 text-white font-semibold'
                      : hasEvent
                      ? 'bg-blue-50 text-blue-900 font-semibold hover:bg-blue-100'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{dayNum}</span>
                </button>
              );
            })}
          </div>

          {selectedDayStr ? (
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-mono tabular-nums">
                Filtered: {selectedDayStr}
              </span>
              <button
                type="button"
                onClick={() => setSelectedDayStr('')}
                className="text-blue-700 font-medium hover:underline cursor-pointer"
              >
                Show all dates
              </button>
            </div>
          ) : null}
        </div>

        {/* Events Agenda List */}
        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <LoadingRows count={3} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No events for this selection"
              description="Clear the selected date or category to view all upcoming section events and holidays."
            />
          ) : (
            filtered.map((ev) => (
              <article key={ev.id} className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-700">{ev.eventType}</span>
                  <span className="font-mono tabular-nums inline-flex items-center gap-1.5">
                    <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
                    {ev.eventDate}
                    {ev.eventTime ? ` · ${ev.eventTime}` : ''}
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-slate-900">{ev.title}</h3>
                {ev.venue ? (
                  <p className="mt-1 text-xs text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{ev.venue}</span>
                  </p>
                ) : null}
                {ev.description ? (
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{ev.description}</p>
                ) : null}
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function ImportantLinksModule({
  links,
  loading,
}: {
  links: ImportantLink[];
  loading: boolean;
}) {
  const [category, setCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return links.filter((l) => (category === 'All' ? true : l.category === category));
  }, [links, category]);

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard?.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Important Links"
        subtitle="Quick access to Google Classroom, shared Google Drive folders, Google Meet links, and university portals."
      />

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['All', ...LINK_CATEGORIES].map((cat) => (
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
        <LoadingRows count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No links saved in this category"
          description="Google Classroom codes, shared Drive folders, and Meet links added by the CR will show here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-blue-700">{item.category}</span>
                  {item.courseCode ? (
                    <span className="font-mono tabular-nums text-slate-600">{item.courseCode}</span>
                  ) : null}
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{item.title}</h3>
                {item.description ? (
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{item.description}</p>
                ) : null}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.url)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>Open</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function StudentDirectoryModule({
  students,
  loading,
}: {
  students: StudentRecord[];
  loading: boolean;
}) {
  const [search, setSearch] = useState('');

  const reps = useMemo(
    () => students.filter((s) => s.role === 'CR' || s.role === 'Co-CR'),
    [students]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...students]
      .sort((a, b) => a.studentId.localeCompare(b.studentId))
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.studentId.toLowerCase().includes(q) ||
          s.role.toLowerCase().includes(q)
        );
      });
  }, [students, search]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Student Directory"
        subtitle="Class Representative leadership and Fall-2023 Section A student roster."
        action={<SearchInput value={search} onChange={setSearch} placeholder="Search name or ID..." />}
      />

      {reps.length > 0 ? (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reps.map((rep) => (
            <div key={rep.id} className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{rep.role === 'CR' ? 'Class Representative' : 'Assistant CR'}</span>
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums">{rep.studentId}</span>
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">{rep.name}</h3>
              <p className="mt-1 text-xs text-slate-600">{rep.note || rep.batch}</p>
            </div>
          ))}
        </section>
      ) : null}

      {loading ? (
        <LoadingRows count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No student records found"
          description="Add student names, IDs, and CR details from the Admin Panel."
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Student ID</th>
                  <th className="py-3 px-5">Name</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5">Batch</th>
                  <th className="py-3 px-5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                      {student.studentId}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-slate-900">{student.name}</td>
                    <td className="py-3.5 px-5 text-xs">
                      <span
                        className={
                          student.role === 'Student'
                            ? 'text-slate-600'
                            : 'font-semibold text-blue-700'
                        }
                      >
                        {student.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-600 whitespace-nowrap">
                      {student.batch}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-500">{student.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

const STARTER_HIGHLIGHTS = [
  {
    title: 'Section A Orientation Circle',
    eventLabel: 'Campus Highlight',
    imageUrl: '/src/assets/images/gallery_orientation_day_1796203459138.jpg',
  },
  {
    title: 'Engineering Project Pitch',
    eventLabel: 'Campus Highlight',
    imageUrl: '/src/assets/images/gallery_project_showcase_1796203458942.jpg',
  },
  {
    title: 'Central Library Study Session',
    eventLabel: 'Campus Highlight',
    imageUrl: '/src/assets/images/gallery_campus_library_1796203460701.jpg',
  },
];

export function GalleryModule({
  photos,
  loading,
}: {
  photos: GalleryPhoto[];
  loading: boolean;
}) {
  const [eventFilter, setEventFilter] = useState('All');
  const [preview, setPreview] = useState<{
    title: string;
    url: string;
    fileName?: string;
    type: 'image' | 'pdf' | 'link';
    subtitle?: string;
  } | null>(null);

  const labels = useMemo(() => {
    const uniq = Array.from(new Set(photos.map((p) => p.eventLabel)));
    return ['All', ...uniq];
  }, [photos]);

  const filtered = useMemo(() => {
    return photos.filter((p) => (eventFilter === 'All' ? true : p.eventLabel === eventFilter));
  }, [photos, eventFilter]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Gallery"
        subtitle="Section activities, presentations, tours, and campus memories from Fall-2023 Section A."
      />

      {labels.length > 1 ? (
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {labels.map((lbl) => (
            <button
              key={lbl}
              type="button"
              onClick={() => setEventFilter(lbl)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                eventFilter === lbl
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      ) : null}

      {loading ? (
        <LoadingRows count={3} />
      ) : filtered.length === 0 ? (
        <div className="space-y-6">
          <EmptyState
            title="No section photos uploaded yet"
            description="Upload event photos and campus memories directly from the CR Admin Panel."
          />
          <div>
            <p className="text-xs font-medium text-slate-500 mb-3">Sample Section Preview</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {STARTER_HIGHLIGHTS.map((item) => (
                <div key={item.title} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <ImageWithFallback
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <div className="p-4">
                    <p className="text-xs text-slate-500">{item.eventLabel}</p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((photo) => (
            <article
              key={photo.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() =>
                  setPreview({
                    title: photo.title,
                    subtitle: `${photo.eventLabel} · ${photo.date}`,
                    url: photo.imageUrl,
                    fileName: `${photo.title.replace(/\s+/g, '-')}.jpg`,
                    type: 'image',
                  })
                }
                className="relative group block w-full overflow-hidden bg-slate-100 cursor-pointer"
              >
                <ImageWithFallback
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="w-full aspect-[4/3] object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
              </button>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-blue-700">{photo.eventLabel}</span>
                    <span className="font-mono tabular-nums">{photo.date}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-slate-900">{photo.title}</h3>
                  {photo.caption ? (
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">{photo.caption}</p>
                  ) : null}
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setPreview({
                        title: photo.title,
                        subtitle: `${photo.eventLabel} · ${photo.date}`,
                        url: photo.imageUrl,
                        fileName: `${photo.title.replace(/\s+/g, '-')}.jpg`,
                        type: 'image',
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerDownload(photo.imageUrl, `${photo.title}.jpg`)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <MediaPreviewModal item={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
