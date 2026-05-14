# Notification System Design

## 1. Overview

This document describes the design of a **real-time notification system** for the Vehicle Maintenance Scheduler. The system notifies depot managers when maintenance schedules are generated, tasks are overdue, or mechanic capacity is approaching limits.

---

## 2. System Requirements

### Functional Requirements
- Send notifications when a new schedule is generated for a depot
- Alert when a high-impact task cannot fit into available mechanic hours
- Notify when mechanic utilization exceeds 80% threshold
- Support multiple notification channels (Email, SMS, WebSocket)
- Allow users to configure notification preferences
- Maintain a notification history log

### Non-Functional Requirements
- Notifications must be delivered within 5 seconds of trigger event
- System must handle 10,000+ notifications per hour
- At-least-once delivery guarantee
- Fault tolerant — retry on failure
- Horizontally scalable

---

## 3. Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    API Layer                              │
│  (Schedule Controller triggers notification events)      │
└──────────────┬───────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────────┐
│              Event Producer                              │
│  (Publishes events to Message Queue)                     │
│  Events: SCHEDULE_GENERATED, TASK_OVERFLOW,              │
│          CAPACITY_WARNING                                │
└──────────────┬───────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────────┐
│           Message Queue (RabbitMQ / AWS SQS)             │
│  ┌─────────────────┐  ┌─────────────────┐               │
│  │ notification.q   │  │  dead-letter.q  │               │
│  └────────┬────────┘  └─────────────────┘               │
└───────────┼──────────────────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────────────────────────────┐
│          Notification Service (Consumer)                  │
│                                                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐     │
│  │ Email Channel │ │ SMS Channel  │ │ WS Channel   │     │
│  │  (SendGrid)   │ │  (Twilio)    │ │ (Socket.io)  │     │
│  └──────────────┘ └──────────────┘ └──────────────┘     │
└──────────────────────────────────────────────────────────┘
```

---

## 4. Event Schema

```typescript
interface NotificationEvent {
  eventId: string;          // UUID
  eventType: EventType;     // enum
  depotId: number;
  timestamp: string;        // ISO 8601
  payload: EventPayload;
  priority: "low" | "medium" | "high" | "critical";
}

enum EventType {
  SCHEDULE_GENERATED = "SCHEDULE_GENERATED",
  TASK_OVERFLOW = "TASK_OVERFLOW",
  CAPACITY_WARNING = "CAPACITY_WARNING",
  TASK_OVERDUE = "TASK_OVERDUE",
}

interface EventPayload {
  depotId: number;
  mechanicHours?: number;
  totalImpact?: number;
  selectedTaskCount?: number;
  skippedTaskCount?: number;
  utilizationPercent?: number;
  message: string;
}
```

---

## 5. Notification Channels

### 5.1 Email (SendGrid / AWS SES)
- Used for: Schedule summaries, daily reports, critical alerts
- Template-based with depot-specific data
- Supports HTML + plaintext fallback
- Rate limited: 100 emails/min

### 5.2 SMS (Twilio)
- Used for: Critical alerts only (capacity overflow, overdue tasks)
- Short message format with depot ID and action required
- Rate limited: 50 SMS/min

### 5.3 WebSocket (Socket.io)
- Used for: Real-time dashboard updates
- Connected clients receive instant push notifications
- Room-based: each depot subscribes to its own room
- Auto-reconnect with exponential backoff

---

## 6. Delivery Guarantees

### At-Least-Once Delivery
```
Producer → Queue → Consumer → Channel → Acknowledge
                                 │
                                 ├── Success → ACK message
                                 └── Failure → NACK → Retry
```

### Retry Strategy
| Attempt | Delay    | Action                    |
|---------|----------|---------------------------|
| 1       | 0s       | Immediate retry           |
| 2       | 5s       | Short delay               |
| 3       | 30s      | Medium delay              |
| 4       | 5min     | Long delay                |
| 5       | —        | Move to Dead Letter Queue |

### Idempotency
- Each notification carries a unique `eventId`
- Consumers track processed `eventId` values in Redis
- Duplicate events are detected and skipped

---

## 7. Data Flow Example

### Schedule Generated Flow
```
1. User hits GET /api/depot/1/schedule
2. Controller calls scheduler.service.ts
3. Knapsack algorithm runs → optimal schedule returned
4. Controller publishes SCHEDULE_GENERATED event
5. Event enters message queue
6. Notification consumer picks up event
7. Consumer checks user preferences for depot 1
8. Email sent to depot manager with schedule summary
9. WebSocket push to connected dashboard clients
10. Event marked as processed
```

---

## 8. Database Schema (Notification Store)

```sql
CREATE TABLE notifications (
  id            UUID PRIMARY KEY,
  event_type    VARCHAR(50) NOT NULL,
  depot_id      INTEGER NOT NULL,
  channel       VARCHAR(20) NOT NULL,   -- email | sms | websocket
  recipient     VARCHAR(255) NOT NULL,
  status        VARCHAR(20) NOT NULL,   -- pending | sent | failed | retrying
  payload       JSONB NOT NULL,
  attempt_count INTEGER DEFAULT 0,
  created_at    TIMESTAMP DEFAULT NOW(),
  sent_at       TIMESTAMP,
  error_message TEXT
);

CREATE TABLE notification_preferences (
  id            UUID PRIMARY KEY,
  depot_id      INTEGER NOT NULL,
  channel       VARCHAR(20) NOT NULL,
  enabled       BOOLEAN DEFAULT TRUE,
  recipient     VARCHAR(255) NOT NULL,
  event_types   TEXT[] NOT NULL,         -- which events to receive
  created_at    TIMESTAMP DEFAULT NOW()
);
```

---

## 9. API Endpoints (Future)

| Method | Endpoint                          | Description                    |
|--------|-----------------------------------|--------------------------------|
| GET    | /api/notifications                | List all notifications         |
| GET    | /api/notifications/:id            | Get notification by ID         |
| GET    | /api/depot/:id/notifications      | Get notifications for a depot  |
| PUT    | /api/notifications/preferences    | Update notification preferences|
| POST   | /api/notifications/test           | Send test notification         |

---

## 10. Monitoring & Observability

### Metrics to Track
- **Delivery Rate**: Successful deliveries / Total attempts
- **Latency**: Time from event trigger to delivery
- **Queue Depth**: Number of pending notifications
- **Failure Rate**: Failed deliveries per channel
- **DLQ Size**: Dead letter queue growth

### Logging
```typescript
Log("backend", "info", "service", "Notification sent: SCHEDULE_GENERATED for depot 1 via email");
Log("backend", "error", "service", "Notification failed: SMS delivery to +1234567890 - Twilio timeout");
Log("backend", "warn", "service", "DLQ: 15 notifications pending retry");
```

### Health Checks
- Queue connectivity check
- Channel provider status (SendGrid, Twilio API health)
- WebSocket connection count

---

## 11. Scalability Considerations

| Concern            | Solution                                              |
|--------------------|-------------------------------------------------------|
| High throughput    | Horizontal scaling of consumers                       |
| Message ordering   | Partition by depot_id for ordered processing          |
| Peak load          | Auto-scaling consumer instances based on queue depth  |
| Channel failures   | Circuit breaker pattern per channel                   |
| Data growth        | TTL on notification records (90 days retention)       |

---

## 12. Security

- **Encryption**: TLS for all channel communications
- **Authentication**: Bearer tokens for API endpoints
- **Authorization**: Depot-level access control
- **PII Handling**: Email/phone numbers encrypted at rest
- **Rate Limiting**: Per-channel and per-depot rate limits to prevent abuse

---

## 13. Technology Choices

| Component         | Technology         | Reason                                    |
|-------------------|--------------------|-------------------------------------------|
| Message Queue     | RabbitMQ / AWS SQS | Reliable, supports DLQ, widely adopted    |
| Email Provider    | SendGrid           | High deliverability, template support     |
| SMS Provider      | Twilio             | Reliable, global reach                    |
| Real-time Push    | Socket.io          | WebSocket with fallback, room support     |
| Cache (Idempotency)| Redis             | Fast lookup for deduplication             |
| Notification DB   | PostgreSQL         | JSONB support, reliable ACID              |
