# Access Restriction Rules

## Overview
Implementasi pembatasan akses untuk user tertentu: **complete system block** (auto-logout + login prevention) dan time-based absensi restrictions.

## 1. BLOCKED USERS (Complete Access Denial)

### Affected Users
- **User ID 13185**
- **User ID 11372**
- **User ID 11235**

### Behavior
- **Login:** Ditolak tanpa dialog, throw `AuthError("Akses ditolak", "blocked_user")`
- **Existing Session:** Auto-logout saat page load (`startSession()`)
- **Token Refresh:** Auto-logout jika profile berubah jadi blocked
- **No UI Dialog:** Silent rejection, langsung redirect ke login page
- **Storage:** Session cleared (tokens + profile removed from localStorage)

### Implementation
**public/auth.js:**
- `BLOCKED_USER_IDS = [13185, 11372, 11235]`
- `isBlockedUser(userId)` - check numeric ID
- `login()` - check after profile fetch, clearSession + throw AuthError
- `startSession()` - check before token validation, endSession if blocked
- `refreshSession()` - check after profile update, throw AuthError if blocked

### Security
- **Frontend enforcement only** - can be bypassed via API direct calls
- Backend should implement same block at `/api/login` endpoint
- Consider adding to backend JWT validation middleware

## 2. TIME RESTRICTION (Absensi Only)

### Affected Users (Legacy - now also fully blocked)
- Same IDs as above

## Restriction Rules
- **Allowed:** 08:00 - 18:00 WIB (Asia/Jakarta timezone)
- **Blocked:** Before 08:00 and after 18:00 WIB
- **HTTP Status:** 403 Forbidden when blocked

## Implementation

### Backend Enforcement (`lib/common.js`)
```javascript
export function checkTimeRestriction(userId)
```
- Server-side validation (security layer)
- Extract user_id from JWT payload
- Check timezone: Asia/Jakarta
- Return: `{ allowed: boolean, reason?: string, detail?: string }`

### API Endpoint (`api/absen.js`)
- Check runs after rate limit, before file validation
- Logged as: `outcome: "time_restricted"`
- Response: `{ error: "Akses Anda dibatasi", detail: "..." }`

### Frontend UX (`public/absen.html`)
- Preventive check before submit (better UX)
- Same logic as backend
- Pop-up dialog: "Akses Anda dibatasi"
- Shows current WIB time
- Prevents unnecessary API call

## Testing

### Current Time: 15:01 WIB (within allowed window)
```
User 11235: allowed ✓
User 11370: allowed ✓
User 999: allowed ✓ (not in restricted list)
```

### Edge Cases
- **07:59 WIB:** Blocked (< 08:00)
- **08:00 WIB:** Allowed (>= 08:00)
- **17:59 WIB:** Allowed (< 18:00)
- **18:00 WIB:** Blocked (>= 18:00)

## Security Notes
- **Frontend check:** UX optimization, can be bypassed by DevTools
- **Backend check:** True security boundary, cannot be bypassed
- **JWT decode:** Client-side only for logging, backend validates signature

## Logging
Structured log when restriction triggered:
```json
{
  "outcome": "time_restricted",
  "restriction_reason": "Akses Anda dibatasi",
  "user_id": 11235,
  "http_status": 403
}
```

## Configuration

### Blocked Users (Complete Access Denial)
Edit `public/auth.js` line 45:
```javascript
const BLOCKED_USER_IDS = [13185, 11372, 11235];
```

### Time Restrictions (Absensi Only)
To add/remove time-restricted users:
- `lib/common.js` line 91: `const restrictedIds = [13185, 11372, 11235]`
- `public/absen.html` line 998: `const restrictedIds = [13185, 11372, 11235]`

To change time window:
- `lib/common.js` line 104: `if (hour < 8 || hour >= 18)`
- `public/absen.html` line 1007: `if (hour < 8 || hour >= 18)`

## Modified Files

### Complete Block Implementation
1. `public/auth.js` - Added `BLOCKED_USER_IDS`, `isBlockedUser()`, checks in login/startSession/refresh

### Time Restriction Implementation
1. `lib/common.js` - Added `checkTimeRestriction()` function
2. `api/absen.js` - Import + call time check before validation
3. `public/absen.html` - Frontend check + 403 error handling

## Deployment
No environment variables needed. Works immediately after deploy.
