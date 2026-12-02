import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Database,
  Edit3,
  LogIn,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { PRIMARY_CR_EMAIL, signInWithGoogle, signOutUser } from '../../firebase';
import {
  addCoAdmin,
  createItem,
  deleteItem,
  updateItem,
} from '../../services/portalService';
import {
  ASSIGNMENT_STATUSES,
  CLASS_TYPES,
  CLASS_UPDATE_TYPES,
  EVENT_TYPES,
  EXAM_TYPES,
  LINK_CATEGORIES,
  MATERIAL_TYPES,
  MAX_LENGTHS,
  NOTICE_CATEGORIES,
  PortalData,
  ROUTINE_DAYS,
  STUDENT_ROLES,
} from '../../types';
import { compressImageFile, processFileUpload } from '../../utils/fileHelpers';
import { seedStarterSectionData } from '../../utils/seedData';
import { SectionHeader } from '../SharedUI';

type AdminTab =
  | 'notices'
  | 'routines'
  | 'routineSheets'
  | 'classUpdates'
  | 'exams'
  | 'assignments'
  | 'materials'
  | 'courses'
  | 'events'
  | 'links'
  | 'students'
  | 'gallery';

const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: 'notices', label: 'Notices' },
  { id: 'routines', label: 'Routine Slots' },
  { id: 'routineSheets', label: 'Routine Sheet' },
  { id: 'classUpdates', label: 'Class Updates' },
  { id: 'exams', label: 'Exams & Marks' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'materials', label: 'Study Materials' },
  { id: 'courses', label: 'Courses' },
  { id: 'events', label: 'Events' },
  { id: 'links', label: 'Important Links' },
  { id: 'students', label: 'Students & CR' },
  { id: 'gallery', label: 'Gallery Photos' },
];

function getInitialFormState(tab: AdminTab): Record<string, any> {
  switch (tab) {
    case 'notices':
      return {
        title: '',
        content: '',
        category: 'Academic',
        pinned: false,
        attachmentUrl: '',
        attachmentName: '',
        authorName: 'CR · Fall-2023 Sec A',
      };
    case 'routines':
      return {
        day: 'Sunday',
        startTime: '08:30 AM',
        endTime: '10:00 AM',
        courseCode: '',
        courseTitle: '',
        room: '',
        instructor: '',
        classType: 'Theory',
      };
    case 'routineSheets':
      return {
        title: 'Fall-2023 Section A Master Routine',
        semester: 'Fall-2023',
        fileUrl: '',
        fileName: '',
        fileType: 'image',
      };
    case 'classUpdates':
      return {
        courseCode: '',
        courseTitle: '',
        updateType: 'Room Changed',
        date: new Date().toISOString().slice(0, 10),
        originalInfo: '',
        newInfo: '',
        note: '',
      };
    case 'exams':
      return {
        courseCode: '',
        courseTitle: '',
        examType: 'Midterm',
        examDate: new Date().toISOString().slice(0, 10),
        examTime: '09:00 AM',
        room: '',
        syllabus: '',
        resultFileUrl: '',
        resultFileName: '',
        resultFileType: 'none',
      };
    case 'assignments':
      return {
        courseCode: '',
        title: '',
        description: '',
        deadline: new Date().toISOString().slice(0, 10),
        submissionLink: '',
        attachmentUrl: '',
        attachmentName: '',
        status: 'Open',
      };
    case 'materials':
      return {
        courseCode: '',
        title: '',
        materialType: 'Slides',
        description: '',
        fileUrl: '',
        fileName: '',
        fileFormat: 'link',
      };
    case 'courses':
      return {
        courseCode: '',
        courseTitle: '',
        credits: 3,
        teacherName: '',
        teacherDesignation: '',
        officeRoom: '',
        syllabusSummary: '',
      };
    case 'events':
      return {
        title: '',
        eventType: 'Presentation',
        eventDate: new Date().toISOString().slice(0, 10),
        eventTime: '10:00 AM',
        venue: '',
        description: '',
      };
    case 'links':
      return {
        title: '',
        category: 'Google Classroom',
        url: '',
        courseCode: '',
        description: '',
      };
    case 'students':
      return {
        studentId: '',
        name: '',
        role: 'Student',
        batch: 'Fall-2023 · Sec A',
        note: '',
      };
    case 'gallery':
      return {
        title: '',
        eventLabel: 'Campus Event',
        date: new Date().toISOString().slice(0, 10),
        imageUrl: '',
        caption: '',
      };
  }
}

export function AdminPanel({
  user,
  isAdmin,
  authLoading,
  data,
}: {
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  data: PortalData;
}) {
  const [activeTab, setActiveTab] = useState<AdminTab>('notices');
  const [form, setForm] = useState<Record<string, any>>(() => getInitialFormState('notices'));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showCoAdmin, setShowCoAdmin] = useState(false);
  const [coAdminForm, setCoAdminForm] = useState({ uid: '', email: '', name: '' });

  const switchTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setEditingId(null);
    setForm(getInitialFormState(tab));
    setStatusMsg(null);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    const base = getInitialFormState(activeTab);
    const next: Record<string, any> = {};
    for (const key of Object.keys(base)) {
      next[key] = item[key] !== undefined ? item[key] : base[key];
    }
    setForm(next);
    setStatusMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(getInitialFormState(activeTab));
  };

  const formatErr = (err: any, fallback: string) => {
    const raw = err?.message || '';
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.error) return `${parsed.error} (${parsed.operationType} · ${parsed.path})`;
    } catch {
      // plain string
    }
    return raw || fallback;
  };

  const handleDelete = async (id: string) => {
    setStatusMsg(null);
    try {
      await deleteItem(activeTab, id);
      if (editingId === id) handleCancelEdit();
      setStatusMsg({ type: 'ok', text: 'Item removed from live portal.' });
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: formatErr(err, 'Delete failed.') });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      if (editingId) {
        await updateItem(activeTab, editingId, form);
        setStatusMsg({ type: 'ok', text: 'Updated live on student dashboard.' });
      } else {
        await createItem(activeTab, form);
        setStatusMsg({ type: 'ok', text: 'Published live to student dashboard.' });
      }
      setEditingId(null);
      setForm(getInitialFormState(activeTab));
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: formatErr(err, 'Failed to save changes.') });
    } finally {
      setSaving(false);
    }
  };

  const handleSeedStarter = async () => {
    setSeeding(true);
    setStatusMsg(null);
    try {
      await seedStarterSectionData();
      setStatusMsg({
        type: 'ok',
        text: 'Starter Fall-2023 Section A data loaded across all 12 modules.',
      });
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: formatErr(err, 'Could not load starter data.') });
    } finally {
      setSeeding(false);
    }
  };

  const handleAddCoAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coAdminForm.uid.trim() || !coAdminForm.email.trim() || !coAdminForm.name.trim()) return;
    try {
      await addCoAdmin(coAdminForm.uid, coAdminForm.email, coAdminForm.name, 'CR');
      setCoAdminForm({ uid: '', email: '', name: '' });
      setShowCoAdmin(false);
      setStatusMsg({ type: 'ok', text: 'Co-CR admin access added.' });
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: formatErr(err, 'Failed to add Co-CR.') });
    }
  };

  const handleFilePick = async (
    file: File | undefined,
    mode: 'imageOnly' | 'docOrImage',
    urlKey: string,
    nameKey?: string,
    typeKey?: string
  ) => {
    if (!file) return;
    setStatusMsg(null);
    try {
      const processed =
        mode === 'imageOnly' ? await compressImageFile(file) : await processFileUpload(file);
      setForm((prev) => ({
        ...prev,
        [urlKey]: processed.dataUrl,
        ...(nameKey ? { [nameKey]: processed.fileName } : {}),
        ...(typeKey ? { [typeKey]: processed.fileType } : {}),
      }));
      setStatusMsg({ type: 'ok', text: `Attached ${processed.fileName} (ready to publish).` });
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: err?.message || 'File processing failed.' });
    }
  };

  if (authLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
        Checking CR authentication...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto my-8 bg-white border border-slate-200 rounded-xl p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">CR Admin Console</h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Sign in with your authorized Google account ({PRIMARY_CR_EMAIL}) to add, edit, or remove notices, class routine, exam results, assignments, study materials, and gallery photos.
        </p>
        <button
          type="button"
          onClick={() => signInWithGoogle()}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          Sign in with Google
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto my-8 bg-white border border-slate-200 rounded-xl p-8 text-center">
        <ShieldAlert className="w-10 h-10 text-red-600 mx-auto mb-3" />
        <h1 className="text-lg font-bold text-slate-900">Admin Access Restricted</h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Signed in as <span className="font-medium text-slate-900">{user.email}</span>. Only the verified Section CR ({PRIMARY_CR_EMAIL}) or approved Co-CRs can publish updates.
        </p>
        <p className="mt-2 text-xs font-mono text-slate-500">UID: {user.uid}</p>
        <button
          type="button"
          onClick={() => signOutUser()}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    );
  }

  const currentItems: any[] = (data as any)[activeTab] || [];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="CR Admin Panel"
        subtitle={`Signed in as ${user.displayName || user.email}. Changes publish live to all Fall-2023 Section A students.`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedStarter}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5" />
              {seeding ? 'Loading...' : 'Load Starter Template'}
            </button>
            <button
              type="button"
              onClick={() => setShowCoAdmin((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Co-CR Access
            </button>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        }
      />

      {showCoAdmin ? (
        <form
          onSubmit={handleAddCoAdmin}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Co-CR Firebase UID</label>
            <input
              type="text"
              required
              value={coAdminForm.uid}
              onChange={(e) => setCoAdminForm((p) => ({ ...p, uid: e.target.value }))}
              placeholder="Paste UID"
              className="w-full h-9 px-3 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Google Email</label>
            <input
              type="email"
              required
              value={coAdminForm.email}
              onChange={(e) => setCoAdminForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="cocr@gmail.com"
              className="w-full h-9 px-3 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={coAdminForm.name}
              onChange={(e) => setCoAdminForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Co-CR Name"
              className="w-full h-9 px-3 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="h-9 px-4 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            Grant CR Access
          </button>
        </form>
      ) : null}

      {/* Tab Selector */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
        {ADMIN_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === t.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {statusMsg ? (
        <div
          className={`px-4 py-3 rounded-lg border text-xs font-medium flex items-center justify-between ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span className="flex items-center gap-2">
            {statusMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : null}
            {statusMsg.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="p-1 hover:opacity-70 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? 'Edit Item' : `Add ${ADMIN_TABS.find((t) => t.id === activeTab)?.label}`}
            </h2>
            {editingId ? (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Cancel Edit
              </button>
            ) : null}
          </div>

          {renderFormFields(activeTab, form, setForm, handleFilePick)}

          <button
            type="submit"
            disabled={saving}
            className="w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Update'}
          </button>
        </form>

        {/* Existing Items Column */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Published Items ({currentItems.length})
            </h3>
          </div>

          {currentItems.length === 0 ? (
            <p className="p-8 text-sm text-slate-500 text-center">
              No items published in this section yet. Use the form on the left to add one.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {currentItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {item.title || item.courseTitle || item.name || item.courseCode}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.courseCode ? `${item.courseCode} · ` : ''}
                      {item.studentId ? `${item.studentId} · ` : ''}
                      {item.category ||
                        item.updateType ||
                        item.examType ||
                        item.materialType ||
                        item.eventType ||
                        item.day ||
                        item.role ||
                        item.eventLabel ||
                        item.semester ||
                        ''}
                      {item.date || item.examDate || item.deadline || item.eventDate
                        ? ` · ${item.date || item.examDate || item.deadline || item.eventDate}`
                        : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      aria-label="Edit item"
                      className="p-2 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete item"
                      className="p-2 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  required = false,
  type = 'text',
  placeholder = '',
  maxLength,
}: {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  required?: boolean;
  type?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1">
        {label} {required ? <span className="text-red-600">*</span> : null}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  required = false,
  placeholder = '',
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1">
        {label} {required ? <span className="text-red-600">*</span> : null}
      </label>
      <textarea
        rows={3}
        required={required}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full p-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
      />
    </div>
  );
}

function UploadBox({
  label,
  accept,
  currentName,
  onFile,
  hint,
}: {
  label: string;
  accept: string;
  currentName?: string;
  onFile: (f: File | undefined) => void;
  hint: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
      <label className="flex items-center justify-between gap-3 px-3 py-2.5 border border-dashed border-slate-300 rounded-lg bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors">
        <span className="text-xs text-slate-600 truncate">
          {currentName ? `Selected: ${currentName}` : hint}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 shrink-0">
          <Upload className="w-3.5 h-3.5" /> Browse
        </span>
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </label>
    </div>
  );
}

function renderFormFields(
  tab: AdminTab,
  form: Record<string, any>,
  setForm: React.Dispatch<React.SetStateAction<Record<string, any>>>,
  handleFilePick: (
    file: File | undefined,
    mode: 'imageOnly' | 'docOrImage',
    urlKey: string,
    nameKey?: string,
    typeKey?: string
  ) => void
) {
  const set = (key: string) => (val: any) => setForm((p) => ({ ...p, [key]: val }));

  switch (tab) {
    case 'notices':
      return (
        <>
          <InputField
            label="Notice Title"
            required
            value={form.title}
            maxLength={MAX_LENGTHS.title}
            onChange={set('title')}
            placeholder="e.g., Midterm Exam Room List Published"
          />
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Category"
              value={form.category}
              options={NOTICE_CATEGORIES}
              onChange={set('category')}
            />
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.pinned)}
                  onChange={(e) => set('pinned')(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Pin to Top
              </label>
            </div>
          </div>
          <TextareaField
            label="Notice Details"
            required
            value={form.content}
            maxLength={MAX_LENGTHS.content}
            onChange={set('content')}
            placeholder="Write full announcement details..."
          />
          <UploadBox
            label="Optional Attachment (Image or PDF <= 520KB)"
            accept="image/*,application/pdf"
            currentName={form.attachmentName}
            hint="Upload notice photo or PDF"
            onFile={(f) => handleFilePick(f, 'docOrImage', 'attachmentUrl', 'attachmentName')}
          />
          <InputField
            label="Or Paste Google Drive / External Link"
            value={form.attachmentUrl?.startsWith('data:') ? '' : form.attachmentUrl}
            onChange={(val) => {
              set('attachmentUrl')(val);
              if (val && !form.attachmentName) set('attachmentName')('Notice Attachment');
            }}
            placeholder="https://drive.google.com/..."
          />
        </>
      );

    case 'routines':
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <SelectField label="Day" value={form.day} options={ROUTINE_DAYS} onChange={set('day')} />
            <SelectField
              label="Class Type"
              value={form.classType}
              options={CLASS_TYPES}
              onChange={set('classType')}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Start Time"
              required
              value={form.startTime}
              onChange={set('startTime')}
              placeholder="08:30 AM"
            />
            <InputField
              label="End Time"
              required
              value={form.endTime}
              onChange={set('endTime')}
              placeholder="10:00 AM"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Course Code"
              required
              value={form.courseCode}
              onChange={set('courseCode')}
              placeholder="CSE-301"
            />
            <InputField
              label="Room"
              required
              value={form.room}
              onChange={set('room')}
              placeholder="AB-402"
            />
          </div>
          <InputField
            label="Course Title"
            required
            value={form.courseTitle}
            onChange={set('courseTitle')}
            placeholder="Database Management Systems"
          />
          <InputField
            label="Instructor Name"
            required
            value={form.instructor}
            onChange={set('instructor')}
            placeholder="Dr. Mahmudul Hasan"
          />
        </>
      );

    case 'routineSheets':
      return (
        <>
          <InputField
            label="Sheet Title"
            required
            value={form.title}
            onChange={set('title')}
            placeholder="Fall-2023 Section A Routine"
          />
          <InputField
            label="Semester"
            required
            value={form.semester}
            onChange={set('semester')}
            placeholder="Fall-2023"
          />
          <UploadBox
            label="Upload Routine Image or PDF"
            accept="image/*,application/pdf"
            currentName={form.fileName}
            hint="Select routine image or PDF (<= 520KB)"
            onFile={(f) => handleFilePick(f, 'docOrImage', 'fileUrl', 'fileName', 'fileType')}
          />
          <InputField
            label="Or Paste Google Drive Routine Link"
            value={form.fileUrl?.startsWith('data:') ? '' : form.fileUrl}
            onChange={(val) =>
              setForm((p) => ({
                ...p,
                fileUrl: val,
                fileName: p.fileName || 'Routine-Sheet',
                fileType: 'link',
              }))
            }
            placeholder="https://drive.google.com/..."
          />
        </>
      );

    case 'classUpdates':
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Course Code"
              required
              value={form.courseCode}
              onChange={set('courseCode')}
              placeholder="CSE-307"
            />
            <SelectField
              label="Update Type"
              value={form.updateType}
              options={CLASS_UPDATE_TYPES}
              onChange={set('updateType')}
            />
          </div>
          <InputField
            label="Course Title"
            required
            value={form.courseTitle}
            onChange={set('courseTitle')}
            placeholder="Computer Networks"
          />
          <InputField label="Date" type="date" required value={form.date} onChange={set('date')} />
          <InputField
            label="Previous Room / Time (Optional)"
            value={form.originalInfo}
            onChange={set('originalInfo')}
            placeholder="Room AB-309 · 10:15 AM"
          />
          <InputField
            label="New Info / Status"
            required
            value={form.newInfo}
            onChange={set('newInfo')}
            placeholder="Shifted to Room AB-501 at 10:15 AM"
          />
          <TextareaField
            label="Additional Note"
            value={form.note}
            onChange={set('note')}
            placeholder="Reason or instructions..."
          />
        </>
      );

    case 'exams':
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Course Code"
              required
              value={form.courseCode}
              onChange={set('courseCode')}
              placeholder="CSE-301"
            />
            <SelectField
              label="Exam / Result Type"
              value={form.examType}
              options={EXAM_TYPES}
              onChange={set('examType')}
            />
          </div>
          <InputField
            label="Course Title"
            required
            value={form.courseTitle}
            onChange={set('courseTitle')}
            placeholder="Database Management Systems"
          />
          <div className="grid grid-cols-3 gap-3">
            <InputField
              label="Date"
              type="date"
              required
              value={form.examDate}
              onChange={set('examDate')}
            />
            <InputField
              label="Time"
              value={form.examTime}
              onChange={set('examTime')}
              placeholder="09:00 AM"
            />
            <InputField label="Room" value={form.room} onChange={set('room')} placeholder="AB-402" />
          </div>
          <TextareaField
            label="Syllabus / Remarks"
            value={form.syllabus}
            onChange={set('syllabus')}
            placeholder="Topics included..."
          />
          <UploadBox
            label="Upload Marks / Result Sheet (Image or PDF)"
            accept="image/*,application/pdf"
            currentName={form.resultFileName}
            hint="Upload marks sheet photo or PDF"
            onFile={(f) =>
              handleFilePick(f, 'docOrImage', 'resultFileUrl', 'resultFileName', 'resultFileType')
            }
          />
          <InputField
            label="Or Paste Result Google Drive Link"
            value={form.resultFileUrl?.startsWith('data:') ? '' : form.resultFileUrl}
            onChange={(val) =>
              setForm((p) => ({
                ...p,
                resultFileUrl: val,
                resultFileName: p.resultFileName || 'Marks-Sheet',
                resultFileType: val ? 'link' : 'none',
              }))
            }
            placeholder="https://drive.google.com/..."
          />
        </>
      );

    case 'assignments':
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Course Code"
              required
              value={form.courseCode}
              onChange={set('courseCode')}
              placeholder="CSE-301"
            />
            <SelectField
              label="Status"
              value={form.status}
              options={ASSIGNMENT_STATUSES}
              onChange={set('status')}
            />
          </div>
          <InputField
            label="Assignment / Project Title"
            required
            value={form.title}
            onChange={set('title')}
            placeholder="ER Diagram & SQL Schema"
          />
          <InputField
            label="Deadline"
            type="date"
            required
            value={form.deadline}
            onChange={set('deadline')}
          />
          <TextareaField
            label="Instructions & Details"
            required
            value={form.description}
            onChange={set('description')}
            placeholder="Deliverables, team rules, formatting..."
          />
          <InputField
            label="Submission Link (Google Classroom / Form)"
            value={form.submissionLink}
            onChange={set('submissionLink')}
            placeholder="https://classroom.google.com/..."
          />
          <UploadBox
            label="Optional Assignment Brief (PDF or Image)"
            accept="image/*,application/pdf"
            currentName={form.attachmentName}
            hint="Upload question PDF or image"
            onFile={(f) => handleFilePick(f, 'docOrImage', 'attachmentUrl', 'attachmentName')}
          />
        </>
      );

    case 'materials':
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Course Code"
              required
              value={form.courseCode}
              onChange={set('courseCode')}
              placeholder="CSE-301"
            />
            <SelectField
              label="Material Type"
              value={form.materialType}
              options={MATERIAL_TYPES}
              onChange={set('materialType')}
            />
          </div>
          <InputField
            label="Resource Title"
            required
            value={form.title}
            onChange={set('title')}
            placeholder="Lecture 04: Normalization Slides"
          />
          <TextareaField
            label="Description"
            value={form.description}
            onChange={set('description')}
            placeholder="Brief note about topics covered..."
          />
          <UploadBox
            label="Upload PDF / Image Directly (<= 520KB)"
            accept="image/*,application/pdf"
            currentName={form.fileName}
            hint="Select PDF or image file"
            onFile={(f) => handleFilePick(f, 'docOrImage', 'fileUrl', 'fileName', 'fileFormat')}
          />
          <InputField
            label="Or Paste Google Drive / Slides Link"
            required={!form.fileUrl}
            value={form.fileUrl?.startsWith('data:') ? '' : form.fileUrl}
            onChange={(val) =>
              setForm((p) => ({
                ...p,
                fileUrl: val,
                fileName: p.fileName || p.title || 'Study-Resource',
                fileFormat: 'link',
              }))
            }
            placeholder="https://drive.google.com/..."
          />
        </>
      );

    case 'courses':
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Course Code"
              required
              value={form.courseCode}
              onChange={set('courseCode')}
              placeholder="CSE-301"
            />
            <InputField
              label="Credits"
              type="number"
              required
              value={form.credits}
              onChange={set('credits')}
              placeholder="3"
            />
          </div>
          <InputField
            label="Course Title"
            required
            value={form.courseTitle}
            onChange={set('courseTitle')}
            placeholder="Database Management Systems"
          />
          <InputField
            label="Faculty / Teacher Name"
            required
            value={form.teacherName}
            onChange={set('teacherName')}
            placeholder="Dr. Mahmudul Hasan"
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Designation"
              value={form.teacherDesignation}
              onChange={set('teacherDesignation')}
              placeholder="Associate Professor"
            />
            <InputField
              label="Office Room"
              value={form.officeRoom}
              onChange={set('officeRoom')}
              placeholder="Room 312"
            />
          </div>
          <TextareaField
            label="Syllabus Summary"
            value={form.syllabusSummary}
            onChange={set('syllabusSummary')}
            placeholder="Core chapters and grading overview..."
          />
        </>
      );

    case 'events':
      return (
        <>
          <InputField
            label="Event Title"
            required
            value={form.title}
            onChange={set('title')}
            placeholder="CSE-305 Project Presentation"
          />
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Event Type"
              value={form.eventType}
              options={EVENT_TYPES}
              onChange={set('eventType')}
            />
            <InputField
              label="Event Date"
              type="date"
              required
              value={form.eventDate}
              onChange={set('eventDate')}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Time"
              value={form.eventTime}
              onChange={set('eventTime')}
              placeholder="11:00 AM"
            />
            <InputField
              label="Venue"
              value={form.venue}
              onChange={set('venue')}
              placeholder="Main Auditorium"
            />
          </div>
          <TextareaField
            label="Event Description"
            value={form.description}
            onChange={set('description')}
            placeholder="Schedule and requirements..."
          />
        </>
      );

    case 'links':
      return (
        <>
          <InputField
            label="Link Title"
            required
            value={form.title}
            onChange={set('title')}
            placeholder="Section A Master Google Drive"
          />
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Category"
              value={form.category}
              options={LINK_CATEGORIES}
              onChange={set('category')}
            />
            <InputField
              label="Course Code (Optional)"
              value={form.courseCode}
              onChange={set('courseCode')}
              placeholder="CSE-301 / ALL"
            />
          </div>
          <InputField
            label="Destination URL"
            type="url"
            required
            value={form.url}
            onChange={set('url')}
            placeholder="https://classroom.google.com/..."
          />
          <TextareaField
            label="Short Description"
            value={form.description}
            onChange={set('description')}
            placeholder="What students can find at this link..."
          />
        </>
      );

    case 'students':
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Student ID"
              required
              value={form.studentId}
              onChange={set('studentId')}
              placeholder="232-115-001"
            />
            <SelectField
              label="Role"
              value={form.role}
              options={STUDENT_ROLES}
              onChange={set('role')}
            />
          </div>
          <InputField
            label="Student Full Name"
            required
            value={form.name}
            onChange={set('name')}
            placeholder="Student Name"
          />
          <InputField
            label="Batch / Section"
            required
            value={form.batch}
            onChange={set('batch')}
            placeholder="Fall-2023 · Sec A"
          />
          <InputField
            label="Note / Responsibility (No personal phone/email)"
            value={form.note}
            onChange={set('note')}
            placeholder="e.g., Class Representative"
          />
        </>
      );

    case 'gallery':
      return (
        <>
          <InputField
            label="Photo Title"
            required
            value={form.title}
            onChange={set('title')}
            placeholder="Orientation Group Photo"
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Event / Album Label"
              required
              value={form.eventLabel}
              onChange={set('eventLabel')}
              placeholder="Orientation Day"
            />
            <InputField
              label="Date"
              type="date"
              required
              value={form.date}
              onChange={set('date')}
            />
          </div>
          <UploadBox
            label="Upload Photo (Auto-compressed)"
            accept="image/*"
            currentName={form.imageUrl ? 'Image attached' : ''}
            hint="Choose photo from phone or PC"
            onFile={(f) => handleFilePick(f, 'imageOnly', 'imageUrl')}
          />
          <InputField
            label="Or Paste Direct Image URL"
            required={!form.imageUrl}
            value={form.imageUrl?.startsWith('data:') ? '' : form.imageUrl}
            onChange={set('imageUrl')}
            placeholder="https://..."
          />
          <TextareaField
            label="Caption"
            value={form.caption}
            onChange={set('caption')}
            placeholder="Short memory caption..."
          />
        </>
      );
  }
}
