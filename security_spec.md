# Security Specification: ANA Assisted Intelligence (Fortress)

## 1. Data Invariants
- **Identity Lock**: A user profile or subcollection record MUST belong to the authenticated user path matched by `userId == request.auth.uid`. No user can read, list, create, or update another user's profile metadata or insights.
- **Strict Keys**: Document keys and updates cannot contain arbitrary additional fields ("ghost keys") beyond allowed schema limits.
- **Temporal Authenticity**: All update and creation timestamps must reside on the actual server time (`request.time`).
- **Role Elevation Lock**: Standard users are blocked from setting `isAdmin = true` or `isElite = true`. Admin credentials require explicit verification or restricted paths.

## 2. The "Dirty Dozen" Malicious Payloads

### Payload 1: Profile Shadow Field Injection (Privilege Escalation attempt)
```json
{
  "userId": "attacker_uid",
  "email": "attacker@ana.com",
  "name": "Attacker",
  "isAdmin": true,
  "isElite": true
}
```

### Payload 2: Profile Spoofing Attack (Target User Identity theft)
```json
{
  "userId": "innocent_victim_uid",
  "email": "victim@ana.com",
  "name": "Victim"
}
```

### Payload 3: Invalid Identifier Format Injection
```json
{
  "userId": "user-with-invalid-$-symbols",
  "email": "user@ana.com",
  "name": "Format Spoiler"
}
```

### Payload 4: Extreme String Memory Overflow (Denial of Wallet)
```json
{
  "userId": "attacker_uid",
  "email": "attacker@ana.com",
  "name": "AAAAAAAAAAAAAAAAAAAAAA [1MB repetitive payload] AAAAAAAAAAAAAAAAAAAAA"
}
```

### Payload 5: Spoofed Client Timestamp Attack
```json
{
  "userId": "attacker_uid",
  "email": "attacker@ana.com",
  "name": "Attacker",
  "createdAt": "2050-01-01T00:00:00Z"
}
```

### Payload 6: Alien Field Ghost Modification
```json
{
  "userId": "attacker_uid",
  "email": "attacker@ana.com",
  "name": "Attacker",
  "malicious_tracking_id": "99999"
}
```

### Payload 7: Insight Theft (Foreign User Insights Insertion)
```json
{
  "id": "stolen_event",
  "userId": "victim_uid",
  "message": "Forged alert state"
}
```

### Payload 8: Negative/Over-bounds Metrics State Attack
```json
{
  "userId": "attacker_uid",
  "email": "attacker@ana.com",
  "name": "Attacker",
  "energy": -50,
  "focus": 150
}
```

### Payload 9: Malicious JSON-As-String Bypass Attempt
```json
{
  "userId": "attacker_uid",
  "email": "attacker@ana.com",
  "name": "Attacker",
  "stability": "{\"malicious_override\": true}"
}
```

### Payload 10: Unauthorized Global List Scraping
Query for all users' private metrics without restricting query parameters:
```json
// Query: db.collection("users")
```

### Payload 11: Unverified Email Authentication Mimic
```json
{
  "request.auth.token.email_verified": false
}
```

### Payload 12: Terminal State Tampering or Bypassing Term Check
```json
// Attempting to bypass mandatory onboarding rules
```

## 3. Test Cases (TDD Blueprint Verification)
The `firestore.rules` must reject all dirty deeds. See the matching rules implementation next.
