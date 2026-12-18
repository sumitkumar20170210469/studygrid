# StudyGrid Firestore Security Specification

## Phase 0: Data Invariants
1. **Default Deny**: All unspecified Firestore paths must reject reads and writes.
2. **Verified Admin Writes Only**: Public visitors/students may read published `study_materials` (`isPublished == true`) without signing in, but creating, updating, or deleting documents in `study_materials` strictly requires a Firebase-authenticated, email-verified administrator (`sumitkumar20170210469@gmail.com` or a document in `/admins/{uid}`).
3. **Immutable Timestamps & Author Integrity**: `createdAt` must equal `request.time` on `create` and must remain immutable (`incoming().createdAt == existing().createdAt`) on `update`; `updatedAt` must always equal `request.time`; `authorUid` if set must match `request.auth.uid`.
4. **Strict Schema & Size Guards**: Every `study_materials` document must have valid required fields (`title`, `classLevel`, `section`, `subject`, `resourceType`, `driveUrl`, `isPublished`, `createdAt`, `updatedAt`), forbid unknown shadow keys via `hasOnly()`, enforce `.size()` bounds on every string and array, and reject `javascript:` or non-HTTP(S) `driveUrl` payloads.
5. **Admin Allowlist Protection**: `/admins/{userId}` may never be self-created or modified from the client SDK, and `get` access is strictly limited to the record owner or another verified admin (no blanket reads).

## Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Create**: `{ "title": "Hack", "classLevel": "Class 10", "section": "School", "subject": "Math", "resourceType": "Notes", "driveUrl": "", "isPublished": true }` with `auth: null`.
2. **Non-Admin Authenticated Create**: Same payload signed in as `random@example.com` (`email_verified: true`).
3. **Unverified Admin Email Spoof**: Signed in with `email: "sumitkumar20170210469@gmail.com"` and `email_verified: false`.
4. **Shadow Field Injection**: Admin create including an unknown ghost field `{ "isVerified": true, ... }`.
5. **Missing Required Field**: Admin create omitting `driveUrl` or `isPublished`.
6. **Client-Spoofed `createdAt` Timestamp**: Admin create passing `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
7. **Mutating `createdAt` on Update**: Admin update altering `createdAt`.
8. **XSS / `javascript:` URL Poisoning in `driveUrl`**: `{ "driveUrl": "javascript:alert(1)", ... }`.
9. **Resource Exhaustion / 1.5KB Document ID Poisoning**: Creating `/study_materials/${'a'.repeat(500)}`.
10. **Unbounded Array / Giant String Poisoning**: Passing `keyTopics` with > 25 items or `title` > 300 chars.
11. **Unpublished Draft Scraping by Anonymous User**: Public `list` query without `where('isPublished', '==', true)` or reading an unpublished doc (`isPublished: false`).
12. **Privilege Escalation in `/admins/{uid}`**: Authenticated non-admin attempting `setDoc(doc(db, 'admins', uid), { email: ..., role: 'admin' })`.
