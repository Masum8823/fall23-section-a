/**
 * Security Rule Verification Vectors for Fall-2023 Section A Portal
 * Run against Firebase Emulator Suite (@firebase/rules-unit-testing) when testing locally.
 */

export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated notice create', collection: 'notices', op: 'create', auth: null, expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin student notice create', collection: 'notices', op: 'create', auth: { uid: 'stu1', email: 'student@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Unverified admin email spoof', collection: 'notices', op: 'create', auth: { uid: 'spoof', email: 'masum688823@gmail.com', email_verified: false }, expected: 'PERMISSION_DENIED' },
  { name: 'Self-assigned admin escalation', collection: 'admins', op: 'create', auth: { uid: 'stu1', email: 'student@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Shadow ghost field injection', collection: 'notices', op: 'create', payloadExtra: { ghostField: true }, expected: 'PERMISSION_DENIED' },
  { name: 'AuthorId spoofing', collection: 'notices', op: 'create', payloadOverride: { authorId: 'otherUid' }, expected: 'PERMISSION_DENIED' },
  { name: 'Backdated createdAt forgery', collection: 'notices', op: 'create', payloadOverride: { createdAt: '2020-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { name: 'Immutable authorId update', collection: 'notices', op: 'update', payloadOverride: { authorId: 'otherUid' }, expected: 'PERMISSION_DENIED' },
  { name: 'Invalid document ID characters', collection: 'notices', docId: 'bad$id!', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated read on admins PII', collection: 'admins', op: 'list', auth: null, expected: 'PERMISSION_DENIED' },
  { name: 'Invalid credits boundary on course', collection: 'courses', op: 'create', payloadOverride: { credits: -5 }, expected: 'PERMISSION_DENIED' },
  { name: 'Invalid enum on classUpdates', collection: 'classUpdates', op: 'create', payloadOverride: { updateType: 'InvalidEnum' }, expected: 'PERMISSION_DENIED' },
] as const;
