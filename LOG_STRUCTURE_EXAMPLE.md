# Log Structure - Time Restriction

## Cloudflare Worker Logger Entry

Ketika user 11235 atau 11370 coba absen di luar jam 08:00-18:00 WIB, log yang dikirim ke Cloudflare Worker:

### Complete Log Entry Structure

```json
{
  "app": "yuk-absen-vercel",
  "environment": "production",
  "timestamp": "2026-12-07T10:27:34.714Z",
  "level": "warn",
  "message": "[ABSEN] {...}",
  "meta": {
    "tag": "ABSEN",
    "outcome": "time_restricted",
    "ip": "103.147.8.123",
    "user_id": 11235,
    "username": "john.doe",
    "nama": "John Doe",
    "unit": "IT Department",
    "penugasan": "Kantor Pusat",
    "jabatan": "Staff",
    "no_hp": "081234567890",
    "latitude": "-6.283811",
    "longitude": "107.866208",
    "restriction_reason": "Akses Anda dibatasi",
    "restriction_detail": "Akses hanya diperbolehkan antara pukul 08:00 - 18:00 WIB (sekarang: 19:35 WIB)",
    "restriction_hour": 19,
    "restriction_minute": 35,
    "http_status": 403
  }
}
```

### Field Description

**Standard Fields:**
- `app` - Application identifier
- `environment` - Deployment environment (production/preview/development)
- `timestamp` - ISO 8601 timestamp
- `level` - Log level (warn for time_restricted)
- `message` - Formatted log message
- `meta.tag` - Log category (ABSEN)

**User Context:**
- `user_id` - User ID yang di-restrict
- `username` - Username dari JWT
- `nama` - Nama karyawan
- `unit` - Unit kerja
- `penugasan` - Lokasi penugasan
- `jabatan` - Jabatan karyawan
- `no_hp` - Nomor HP

**Location Data:**
- `latitude` - GPS latitude
- `longitude` - GPS longitude
- `ip` - Client IP address

**Restriction Details:**
- `outcome` - "time_restricted" (untuk filtering)
- `restriction_reason` - "Akses Anda dibatasi"
- `restriction_detail` - Full message dengan waktu sekarang
- `restriction_hour` - Jam saat akses ditolak (0-23)
- `restriction_minute` - Menit saat akses ditolak (0-59)
- `http_status` - 403

## Querying di Cloudflare Logs

### Filter time-restricted attempts
```sql
WHERE meta.outcome = 'time_restricted'
```

### Group by user
```sql
SELECT 
  meta.user_id,
  meta.nama,
  COUNT(*) as attempts,
  MAX(meta.restriction_hour) as latest_hour
WHERE meta.outcome = 'time_restricted'
GROUP BY meta.user_id, meta.nama
ORDER BY attempts DESC
```

### Peak violation hours
```sql
SELECT 
  meta.restriction_hour,
  COUNT(*) as violations
WHERE meta.outcome = 'time_restricted'
GROUP BY meta.restriction_hour
ORDER BY meta.restriction_hour
```

### Recent violations (last 24h)
```sql
WHERE 
  meta.outcome = 'time_restricted' 
  AND timestamp > NOW() - INTERVAL '24 hours'
ORDER BY timestamp DESC
LIMIT 100
```

## Comparison: Success vs Restricted

### Success Log (outcome: "success")
```json
{
  "meta": {
    "tag": "ABSEN",
    "outcome": "success",
    "user_id": 11235,
    "nama": "John Doe",
    "status": 200,
    "response_status": "success",
    "keterangan": "Check In berhasil",
    "detail": "Absensi masuk tercatat"
  }
}
```

### Restricted Log (outcome: "time_restricted")
```json
{
  "meta": {
    "tag": "ABSEN",
    "outcome": "time_restricted",
    "user_id": 11235,
    "nama": "John Doe",
    "restriction_reason": "Akses Anda dibatasi",
    "restriction_detail": "Akses hanya diperbolehkan antara pukul 08:00 - 18:00 WIB (sekarang: 19:35 WIB)",
    "restriction_hour": 19,
    "restriction_minute": 35,
    "http_status": 403
  }
}
```

## Alert Configuration Example

**Trigger:** More than 5 violation attempts from same user in 1 hour
```javascript
// Cloudflare Worker analytics query
if (violations_per_user_per_hour > 5) {
  sendAlert({
    user_id: meta.user_id,
    nama: meta.nama,
    attempts: count,
    timeframe: "1 hour"
  });
}
```

## Privacy Notes

**Logged:** user_id, username, nama, unit, penugasan, jabatan, no_hp, IP, coordinates
**NOT logged:** password, token, foto (file content)
**Retention:** Per Cloudflare Observability policy (default: 30 days)
