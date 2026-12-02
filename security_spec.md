# Security Specification — Fall-2023 Section A Portal

## 1. Data Invariants
1. **Public Academic Read-Only Portal**: Visitors and students can read (`get` and `list`) academic section data (`notices`, `routines`, `routineSheets`, `classUpdates`, `exams`, `assignments`, `materials`, `courses`, `events`, `links`, `students`, `gallery`) without signing in, but **cannot** perform any create, update, or delete operations.
2. **Strict CR / Admin Write Gate**: Only authenticated, email-verified admins (`masum688823@gmail.com` or an existing UID in `/admins/{uid}`) may create, update, or delete records.
3. **Identity & Temporal Integrity**: Every created document must bind `authorId == request.auth.uid`, enforce `createdAt == request.time`, and `updatedAt == request.time`. On updates, `authorId` and `createdAt` are immutable (`incoming().authorId == existing().authorId`, `incoming().createdAt == existing().createdAt`) and `updatedAt == request.time`.
4. **PII Isolation**: Public `students` records contain only `studentId`, `name`, `role`, `batch`, and `note` — never `email`, `phone`, or `address`. The `admins` collection containing `email` is readable only by admins or the owner UID.
5. **Strict Payload Schema & Volumetric Bounds**: All documents enforce `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, enum allowlists, and `.size()` caps on every string.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Notice Creation**: Anonymous user attempts `create` on `/notices/test1` -> `PERMISSION_DENIED`.
2. **Non-Admin Authenticated Write**: Authenticated student (`student@gmail.com`, `email_verified: true`) attempts `create` on `/notices/test2` -> `PERMISSION_DENIED`.
3. **Email Spoof Without Verification**: User with `email: 'masum688823@gmail.com'` and `email_verified: false` attempts `create` on `/notices/test3` -> `PERMISSION_DENIED`.
4. **Self-Assigned Admin Escalation**: Non-admin user attempts `create` on `/admins/selfUid` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Admin attempts `create` on `/notices/test5` with extra ghost field `isSuperVerified: true` -> `PERMISSION_DENIED`.
6. **Author ID Spoofing**: Admin attempts `create` on `/notices/test6` with `authorId: 'someone_else'` -> `PERMISSION_DENIED`.
7. **Client Timestamp Forgery**: Admin attempts `create` on `/notices/test7` with backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: Admin attempts `update` on `/notices/n1` changing `createdAt` or `authorId` -> `PERMISSION_DENIED`.
9. **Path ID Poisoning**: Admin attempts `create` on `/notices/bad$id!with*chars` -> `PERMISSION_DENIED`.
10. **PII Scraping on Admins**: Unauthenticated user or student attempts `get` or `list` on `/admins` -> `PERMISSION_DENIED`.
11. **Value Poisoning / Oversized String**: Admin attempts `create` on `/courses/c1` with `courseCode` exceeding 30 chars or `credits` <= 0 -> `PERMISSION_DENIED`.
12. **Invalid Enum Injection**: Admin attempts `create` on `/classUpdates/u1` with `updateType: 'HackedStatus'` -> `PERMISSION_DENIED`.
