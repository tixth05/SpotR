# SpotR

Sports court tracking with live scores and OUT detection.

## Quick start

1. `npm install`
2. Copy `.env.example` to `.env.local` and add Firebase config
3. Enable Realtime Database and Anonymous Auth in Firebase Console
4. `npm run dev`

## Firebase room shape
```json
{
  "code": "A1B2",
  "sport": "pickleball",
  "host": "user_id_123",
  "players": ["A", "B", "C", "D"],
  "score": {
    "team1": 0,
    "team2": 0
  },
  "status": "waiting",
  "events": [
    {
      "timestamp": 123456789,
      "type": "OUT",
      "reportedBy": "camera_1"
    }
  ]
}
```
