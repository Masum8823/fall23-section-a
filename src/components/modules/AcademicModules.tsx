import React, { useMemo, useState } from 'react';
import { BookOpen, Calendar, Clock, ExternalLink, Eye, FileText, MapPin, User } from 'lucide-react';
import {
  ASSIGNMENT_STATUSES,
  AssignmentItem,
  CourseInfo,
  EXAM_TYPES,
  ExamItem,
  MATERIAL_TYPES,
  StudyMaterial,
} from '../../types';
import {
  EmptyState,
  FileActionButton,
  LoadingRows,
  MediaPreviewModal,
  SearchInput,
  SectionHeader,
} from '../SharedUI';

export function ExamResultsModule({
  exams,
  loading,
}: {
  exams: ExamItem[];
  loading: boolean;
}) {
  const [filter, setFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<{
    title: string;
    url: string;
    fileName?: string;
    type: 'image' | 'pdf' | 'link';
    subtitle?: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams.filter((e) => {
      if (filter !== 'All' && e.examType !== filter) return false;
      if (
        q &&
        !e.courseCode.toLowerCase().includes(q) &&
        !e.courseTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [exams, filter, search]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Exam & Results"
        subtitle="Exam dates, seating rooms, syllabus coverage, and downloadable marks sheets uploaded by the CR."
        action={<SearchInput value={search} onChange={setSearch} placeholder="Search course..." />}
      />

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['All', ...EXAM_TYPES].map((type) => (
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
          title="No exam schedules or result sheets yet"
          description="Upcoming quiz dates, midterm schedules, and published marks PDFs/images will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-blue-700 tabular-nums">
                      {item.courseCode}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-medium text-slate-800">{item.examType}</span>
                  </div>
                  <span className="font-mono text-slate-500 tabular-nums">{item.examDate}</span>
                </div>

                <h3 className="mt-2 text-base font-semibold text-slate-900">{item.courseTitle}</h3>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                  {item.examTime ? (
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {item.examTime}
                    </span>
                  ) : null}
                  {item.room ? (
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {item.room}
                    </span>
                  ) : null}
                </div>

                {item.syllabus ? (
                  <p className="mt-3 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    <span className="font-medium text-slate-800">Syllabus: </span>
                    {item.syllabus}
                  </p>
                ) : null}
              </div>

              {item.resultFileType !== 'none' && item.resultFileUrl ? (
                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-emerald-700">
                    Result Sheet Available ({item.resultFileType.toUpperCase()})
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPreview({
                          title: `${item.courseCode} — ${item.examType} Result`,
                          subtitle: item.resultFileName,
                          url: item.resultFileUrl!,
                          fileName: item.resultFileName,
                          type: item.resultFileType === 'none' ? 'link' : item.resultFileType,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </button>
                    <FileActionButton
                      url={item.resultFileUrl}
                      fileName={item.resultFileName || `${item.courseCode}-result`}
                      label="Download"
                      variant="primary"
                    />
                  </div>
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

export function AssignmentsModule({
  assignments,
  loading,
}: {
  assignments: AssignmentItem[];
  loading: boolean;
}) {
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.courseCode.toLowerCase().includes(q) &&
        !a.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [assignments, statusFilter, search]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Assignment & Projects"
        subtitle="Active coursework deliverables, submission deadlines, rubric files, and portal links."
        action={<SearchInput value={search} onChange={setSearch} placeholder="Search assignments..." />}
      />

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['All', ...ASSIGNMENT_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              statusFilter === status
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingRows count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No assignments listed"
          description="Assignments and project milestones posted from the CR Admin Panel will show here."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    {item.courseCode}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span
                    className={`font-semibold ${
                      item.status === 'Open'
                        ? 'text-emerald-700'
                        : item.status === 'Extended'
                        ? 'text-amber-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-slate-700 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Due: {item.deadline}
                </span>
              </div>

              <h3 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line max-w-4xl">
                {item.description}
              </p>

              {(item.submissionLink || item.attachmentUrl) ? (
                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
                  {item.submissionLink ? (
                    <a
                      href={item.submissionLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Submit Work
                    </a>
                  ) : null}
                  <FileActionButton
                    url={item.attachmentUrl}
                    fileName={item.attachmentName || `${item.courseCode}-brief`}
                    label={item.attachmentName || 'Download Brief'}
                    variant="secondary"
                  />
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function StudyMaterialsModule({
  materials,
  loading,
}: {
  materials: StudyMaterial[];
  loading: boolean;
}) {
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [courseFilter, setCourseFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<{
    title: string;
    url: string;
    fileName?: string;
    type: 'image' | 'pdf' | 'link';
  } | null>(null);

  const courseOptions = useMemo(() => {
    const codes = Array.from(new Set(materials.map((m) => m.courseCode))).sort();
    return ['All', ...codes];
  }, [materials]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      if (typeFilter !== 'All' && m.materialType !== typeFilter) return false;
      if (courseFilter !== 'All' && m.courseCode !== courseFilter) return false;
      if (
        q &&
        !m.title.toLowerCase().includes(q) &&
        !m.courseCode.toLowerCase().includes(q) &&
        !(m.description || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [materials, typeFilter, courseFilter, search]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Study Materials"
        subtitle="Lecture slides, handwritten notes, reference PDFs, lab manuals, and past exam questions."
        action={<SearchInput value={search} onChange={setSearch} placeholder="Search slides or notes..." />}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {['All', ...MATERIAL_TYPES].map((t) => (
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

        {courseOptions.length > 1 ? (
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            aria-label="Filter by course"
            className="h-9 px-3 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            {courseOptions.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Courses' : c}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {loading ? (
        <LoadingRows count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No study materials uploaded"
          description="Slides, lecture notes, and PDF resources shared by the CR will be downloadable here."
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Course</th>
                  <th className="py-3 px-5">Resource Title</th>
                  <th className="py-3 px-5">Type</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((mat) => (
                  <tr key={mat.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-blue-700 whitespace-nowrap tabular-nums">
                      {mat.courseCode}
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-slate-900">{mat.title}</p>
                      {mat.description ? (
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{mat.description}</p>
                      ) : null}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-600 whitespace-nowrap">
                      {mat.materialType}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        {mat.fileFormat !== 'link' ? (
                          <button
                            type="button"
                            onClick={() =>
                              setPreview({
                                title: mat.title,
                                url: mat.fileUrl,
                                fileName: mat.fileName,
                                type: mat.fileFormat,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        ) : null}
                        <FileActionButton
                          url={mat.fileUrl}
                          fileName={mat.fileName}
                          label={mat.fileFormat === 'link' ? 'Open Link' : 'Download'}
                          variant="primary"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <MediaPreviewModal item={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

export function CoursesModule({
  courses,
  loading,
}: {
  courses: CourseInfo[];
  loading: boolean;
}) {
  const totalCredits = courses.reduce((acc, c) => acc + (Number(c.credits) || 0), 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Course Information"
        subtitle={`Fall-2023 Section A active courses, faculty details, office locations, and credit breakdown (${totalCredits} total credits).`}
      />

      {loading ? (
        <LoadingRows count={4} />
      ) : courses.length === 0 ? (
        <EmptyState
          title="No courses configured yet"
          description="Add your semester courses, faculty members, and credit hours from the Admin Panel."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((course) => (
            <article key={course.id} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  {course.courseCode}
                </span>
                <span className="font-mono font-medium text-slate-600 tabular-nums">
                  {course.credits} Credits
                </span>
              </div>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">{course.courseTitle}</h3>

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <p className="flex items-center gap-2 text-slate-900 font-medium">
                  <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {course.teacherName}
                    {course.teacherDesignation ? ` · ${course.teacherDesignation}` : ''}
                  </span>
                </p>
                {course.officeRoom ? (
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{course.officeRoom}</span>
                  </p>
                ) : null}
                {course.syllabusSummary ? (
                  <p className="flex items-start gap-2 pt-1 leading-relaxed">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{course.syllabusSummary}</span>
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
