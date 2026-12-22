# Security Specification — Rêve Interdit Firestore Rules

## 1. Data Invariants
1. Global default-deny: any path outside `siteStats`, `museViews`, and `letters` denies all reads and writes.
2. `siteStats/global`: only document ID `global` is allowed. Create must start at `visits == 1` with `updatedAt == request.time`. Update can ONLY modify `visits` and `updatedAt`, and `visits` must strictly equal `existing().visits + 1`. Deletes are denied.
3. `museViews/{museId}`: `museId` must match `^[a-zA-Z0-9_\-]+$` (<= 128 chars). Create must start at `count == 1` with `updatedAt == request.time` and `museId == path variable`. Update can ONLY modify `count` and `updatedAt`, incrementing `count` by exactly `+1`. Delete requires verified admin (`tduong1718@gmail.com`).
4. `letters/{letterId}`: public salon inbox supporting anonymous submissions without PII. Create enforces strict `hasAll` and `hasOnly` keys, `category` allowlist (`['Tâm Sự', 'Feedback', 'Idea']`), strict string length caps, bounded `content` array (`1 <= size <= 40`, `content[0] is string`), optional `postscript` (`1..300`), and `createdAt == request.time`. Updates are denied (letters are sealed). Deletes require verified admin (`tduong1718@gmail.com` with `email_verified == true`).
5. List queries on `letters` must explicitly evaluate `resource.data.category in ['Tâm Sự', 'Feedback', 'Idea']` so client queries must filter against the category allowlist.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow field on letter create**: `{ ..., isAdmin: true }` -> denied by `keys().hasOnly(...)`.
2. **Invalid category**: `{ ..., category: "Spam" }` -> denied by enum check.
3. **Oversized title (Denial of Wallet)**: `title` of 500 chars -> denied by `size() <= 160`.
4. **Empty content list**: `content: []` -> denied by `content.size() >= 1`.
5. **Poisoned content element**: `content: [12345]` -> denied by `content[0] is string`.
6. **Spoofed timestamp on create**: `createdAt: Timestamp(2020-01-01)` -> denied by `createdAt == request.time`.
7. **Unauthorized letter delete**: unauthenticated or non-admin delete -> denied by `isAdmin()`.
8. **Email spoofing admin delete**: `email: "tduong1718@gmail.com"`, `email_verified: false` -> denied by `email_verified == true`.
9. **Arbitrary view count jump**: `museViews/x` update setting `count: 999999` -> denied by `count == existing().count + 1`.
10. **Negative or reset site visits**: `siteStats/global` update setting `visits: 0` -> denied by `visits == existing().visits + 1`.
11. **Malformed document ID**: `letters/bad id with spaces!` -> denied by `isValidId()`.
12. **Tampering with sealed letter**: `letters/{id}` update changing `title` -> denied by `allow update: if false`.
