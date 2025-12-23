# Microservices Architecture - Collaborative To-Do / Kanban

## Architecture Overview

This document outlines the microservices architecture for a scalable, real-time collaborative task management platform with event sourcing, CQRS, and WebSocket support.

---

## Table of Contents

1. [System Architecture Diagram](#system-architecture-diagram)
2. [Core Services](#core-services)
3. [Infrastructure Components](#infrastructure-components)
4. [Communication Patterns](#communication-patterns)
5. [Data Flow](#data-flow)
6. [Technology Stack](#technology-stack)
7. [Deployment Architecture](#deployment-architecture)
8. [Security Architecture](#security-architecture)
9. [Scalability & Performance](#scalability--performance)
10. [Monitoring & Observability](#monitoring--observability)

---

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          Client Layer                                    │
├─────────────────────────────────────────────────────────────────────────┤
│  Web App (React/Vue)  │  Mobile PWA  │  Mobile App (React Native)       │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                       API Gateway / Load Balancer                        │
│                         (Kong / Nginx / Traefik)                         │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    ↓                             ↓
┌─────────────────────────────────┐  ┌──────────────────────────────────┐
│    REST API Layer (HTTP)        │  │  WebSocket Gateway (WS)          │
│    - Authentication             │  │  - Real-time updates             │
│    - Rate Limiting              │  │  - Presence tracking             │
│    - Request Validation         │  │  - Event broadcasting            │
└─────────────────────────────────┘  └──────────────────────────────────┘
                    │                             │
                    └──────────────┬──────────────┘
                                   ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                         Service Mesh (Optional)                          │
│                      (Istio / Linkerd / Consul)                          │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                           │
        ↓                          ↓                           ↓
┌───────────────┐         ┌───────────────┐          ┌────────────────┐
│  Auth Service │         │ Board Service │          │  Task Service  │
│               │         │               │          │                │
│  - JWT tokens │         │  - CRUD ops   │          │  - Event store │
│  - OAuth2     │         │  - Columns    │          │  - CQRS        │
│  - Sessions   │         │  - Members    │          │  - Commands    │
│               │         │  - Permissions│          │  - Queries     │
└───────────────┘         └───────────────┘          └────────────────┘
        │                          │                           │
        ↓                          ↓                           ↓
┌───────────────┐         ┌───────────────┐          ┌────────────────┐
│   PostgreSQL  │         │   PostgreSQL  │          │  Event Store   │
│   (Users)     │         │   (Boards)    │          │  (MongoDB)     │
└───────────────┘         └───────────────┘          └────────────────┘

        │                          │                           │
        └──────────────────────────┼───────────────────────────┘
                                   ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                        Message Broker / Event Bus                        │
│                    (RabbitMQ / Apache Kafka / NATS)                      │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                           │
        ↓                          ↓                           ↓
┌───────────────┐         ┌───────────────┐          ┌────────────────┐
│ Notification  │         │ Read Model    │          │ Presence       │
│   Service     │         │  Projector    │          │  Service       │
│               │         │               │          │                │
│  - Email      │         │  - Subscribe  │          │  - Online/Off  │
│  - Push       │         │  - Build views│          │  - Heartbeat   │
│  - In-app     │         │  - CQRS read  │          │  - Redis TTL   │
│  - Slack      │         │               │          │                │
└───────────────┘         └───────────────┘          └────────────────┘
        │                          │                           │
        ↓                          ↓                           ↓
┌───────────────┐         ┌───────────────┐          ┌────────────────┐
│   PostgreSQL  │         │   PostgreSQL  │          │     Redis      │
│ (Notifications)│         │  (Read Models)│          │   (Presence)   │
└───────────────┘         └───────────────┘          └────────────────┘

                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                           │
        ↓                          ↓                           ↓
┌───────────────┐         ┌───────────────┐          ┌────────────────┐
│  File/Storage │         │  Search       │          │  Analytics     │
│   Service     │         │  Service      │          │   Service      │
│               │         │               │          │                │
│  - S3/MinIO   │         │  - ElasticS.  │          │  - Metrics     │
│  - CDN        │         │  - Full-text  │          │  - Reporting   │
│  - Upload     │         │  - Indexing   │          │  - Dashboards  │
└───────────────┘         └───────────────┘          └────────────────┘
        │                          │                           │
        ↓                          ↓                           ↓
┌───────────────┐         ┌───────────────┐          ┌────────────────┐
│   S3/MinIO    │         │ Elasticsearch │          │   TimescaleDB  │
│   (Storage)   │         │   (Index)     │          │   (Metrics)    │
└───────────────┘         └───────────────┘          └────────────────┘

                                   │
                                   ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                    Shared Infrastructure Services                        │
├─────────────────────────────────────────────────────────────────────────┤
│  Redis (Cache/Session/PubSub)  │  Service Discovery  │  Config Server  │
└─────────────────────────────────────────────────────────────────────────┘

                                   │
                                   ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                     Monitoring & Observability                           │
├─────────────────────────────────────────────────────────────────────────┤
│  Prometheus  │  Grafana  │  ELK Stack  │  Jaeger  │  Sentry/Rollbar   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Architecture Diagram Explanation

Let me break down the system architecture diagram layer by layer to help you understand how all the components work together.

### **Layer 1: Client Layer (Top)**

```
┌─────────────────────────────────────────────────────────────────────────┐
│  Web App (React/Vue)  │  Mobile PWA  │  Mobile App (React Native)       │
└─────────────────────────────────────────────────────────────────────────┘
```

This represents all the user-facing applications:

- **Web App**: Browser-based application (React or Vue.js)
- **Mobile PWA**: Progressive Web App that works on mobile browsers
- **Mobile App**: Native mobile application

All clients communicate with the backend through the API Gateway below.

---

### **Layer 2: API Gateway / Load Balancer**

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       API Gateway / Load Balancer                        │
│                         (Kong / Nginx / Traefik)                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**Purpose**: Single entry point for all client requests

- Routes requests to appropriate services
- Handles authentication/authorization
- Provides rate limiting and security
- Load balances traffic across service instances

---

### **Layer 3: Communication Protocols (Split)**

```
┌─────────────────────────────────┐  ┌──────────────────────────────────┐
│    REST API Layer (HTTP)        │  │  WebSocket Gateway (WS)          │
│    - Authentication             │  │  - Real-time updates             │
│    - Rate Limiting              │  │  - Presence tracking             │
│    - Request Validation         │  │  - Event broadcasting            │
└─────────────────────────────────┘  └──────────────────────────────────┘
```

**Two communication paths**:

1. **REST API (HTTP)**: Traditional request-response for CRUD operations
2. **WebSocket Gateway**: Persistent connections for real-time bidirectional communication (instant task updates, presence, notifications)

---

### **Layer 4: Service Mesh (Optional)**

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Service Mesh (Optional)                          │
│                      (Istio / Linkerd / Consul)                          │
└─────────────────────────────────────────────────────────────────────────┘
```

**Optional layer** that provides:

- Service-to-service encryption
- Traffic management
- Observability
- Circuit breaking and retries

---

### **Layer 5: Core Business Services (The Heart)**

#### **Left Column: Auth Service**

```
┌───────────────┐
│  Auth Service │
│               │
│  - JWT tokens │
│  - OAuth2     │
│  - Sessions   │
└───────┬───────┘
        ↓
┌───────────────┐
│   PostgreSQL  │
│   (Users)     │
└───────────────┘
```

**Handles**: User registration, login, authentication
**Stores**: User credentials, OAuth connections, sessions

#### **Middle Column: Board Service**

```
┌───────────────┐
│ Board Service │
│               │
│  - CRUD ops   │
│  - Columns    │
│  - Members    │
│  - Permissions│
└───────┬───────┘
        ↓
┌───────────────┐
│   PostgreSQL  │
│   (Boards)    │
└───────────────┘
```

**Handles**: Boards, columns, team members, permissions
**Stores**: Board data, column definitions, member roles

#### **Right Column: Task Service (Event Sourced)**

```
┌────────────────┐
│  Task Service  │
│                │
│  - Event store │
│  - CQRS        │
│  - Commands    │
│  - Queries     │
└────────┬───────┘
         ↓
┌────────────────┐
│  Event Store   │
│  (MongoDB)     │
└────────────────┘
```

**Handles**: All task operations using Event Sourcing pattern
**Stores**: Immutable events (TaskCreated, TaskMoved, TaskAssigned, etc.)
**Special**: Uses CQRS - commands go to event store, queries go to read models

---

### **Layer 6: Message Broker / Event Bus**

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        Message Broker / Event Bus                        │
│                    (RabbitMQ / Apache Kafka / NATS)                      │
└─────────────────────────────────────────────────────────────────────────┘
```

**Central nervous system** of the architecture:

- Services publish events here
- Other services subscribe to relevant events
- Enables loose coupling and asynchronous communication
- Example: When a task is created, the event goes here, then multiple services react

---

### **Layer 7: Supporting Services (Process Events)**

#### **Left: Notification Service**

```
┌───────────────┐
│ Notification  │
│   Service     │
│               │
│  - Email      │
│  - Push       │
│  - In-app     │
│  - Slack      │
└───────┬───────┘
        ↓
┌───────────────┐
│   PostgreSQL  │
│(Notifications)│
└───────────────┘
```

**Listens to**: Task assignment, mentions, comments
**Sends**: Emails, push notifications, in-app alerts, Slack messages

#### **Middle: Read Model Projector**

```
┌───────────────┐
│ Read Model    │
│  Projector    │
│               │
│  - Subscribe  │
│  - Build views│
│  - CQRS read  │
└───────┬───────┘
        ↓
┌───────────────┐
│   PostgreSQL  │
│  (Read Models)│
└───────────────┘
```

**CQRS Pattern**:

- Subscribes to events from Event Store
- Builds optimized read models (denormalized data)
- Powers fast queries for UI
- Example: Converts events into task list views

#### **Right: Presence Service**

```
┌────────────────┐
│ Presence       │
│  Service       │
│                │
│  - Online/Off  │
│  - Heartbeat   │
│  - Redis TTL   │
└────────┬───────┘
         ↓
┌────────────────┐
│     Redis      │
│   (Presence)   │
└────────────────┘
```

**Tracks**: Who's online, who's viewing which board
**Uses Redis**: Fast in-memory storage with TTL (auto-expires if user disconnects)

---

### **Layer 8: Additional Services**

#### **Left: File Storage**

```
┌───────────────┐
│  File/Storage │
│   Service     │
│               │
│  - S3/MinIO   │
│  - CDN        │
│  - Upload     │
└───────┬───────┘
        ↓
┌───────────────┐
│   S3/MinIO    │
│   (Storage)   │
└───────────────┘
```

**Handles**: File uploads (attachments, avatars)
**Uses**: S3-compatible object storage
**Delivers**: Through CDN for fast global access

#### **Middle: Search Service**

```
┌───────────────┐
│  Search       │
│  Service      │
│               │
│  - ElasticS.  │
│  - Full-text  │
│  - Indexing   │
└───────┬───────┘
        ↓
┌───────────────┐
│ Elasticsearch │
│   (Index)     │
└───────────────┘
```

**Provides**: Fast full-text search across tasks and boards
**Indexes**: Task titles, descriptions, comments

#### **Right: Analytics Service**

```
┌────────────────┐
│  Analytics     │
│   Service      │
│                │
│  - Metrics     │
│  - Reporting   │
│  - Dashboards  │
└────────┬───────┘
         ↓
┌────────────────┐
│   TimescaleDB  │
│   (Metrics)    │
└────────────────┘
```

**Collects**: Usage metrics, performance data
**Provides**: Reports and dashboards for insights

---

### **Layer 9: Shared Infrastructure**

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    Shared Infrastructure Services                        │
├─────────────────────────────────────────────────────────────────────────┤
│  Redis (Cache/Session/PubSub)  │  Service Discovery  │  Config Server  │
└─────────────────────────────────────────────────────────────────────────┘
```

**Redis**: Used for multiple purposes:

- **Cache**: Frequently accessed data
- **Session**: User sessions
- **Pub/Sub**: WebSocket message broadcasting between gateway instances
- **Presence**: Online user tracking

**Service Discovery**: Helps services find each other dynamically

**Config Server**: Centralized configuration management

---

### **Layer 10: Monitoring & Observability**

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     Monitoring & Observability                           │
├─────────────────────────────────────────────────────────────────────────┤
│  Prometheus  │  Grafana  │  ELK Stack  │  Jaeger  │  Sentry/Rollbar   │
└─────────────────────────────────────────────────────────────────────────┘
```

**Keeps system healthy**:

- **Prometheus**: Collects metrics (CPU, memory, request rates)
- **Grafana**: Visualizes metrics in dashboards
- **ELK Stack**: Centralized logging (Elasticsearch, Logstash, Kibana)
- **Jaeger**: Distributed tracing (track requests across services)
- **Sentry/Rollbar**: Error tracking and alerting

---

### **Complete Data Flow Example: Creating a Task**

Let me trace how a task creation flows through this entire diagram:

1. **User** clicks "Create Task" in **Web App** (Layer 1)
2. Request goes through **API Gateway** → **REST API Layer** (Layer 2-3)
3. **Auth Service** validates JWT token (Layer 5)
4. **Task Service** receives command, creates **TaskCreated** event (Layer 5)
5. Event stored in **Event Store (MongoDB)** (Layer 5)
6. Event published to **Message Broker** (Layer 6)
7. **Message Broker** fans out to subscribers (Layer 6 → Layer 7-8):
   - **Read Model Projector** → Creates task in **PostgreSQL read model**
   - **Notification Service** → Sends notification to assignee
   - **Search Service** → Indexes task in **Elasticsearch**
   - **WebSocket Gateway** → Broadcasts to all users viewing the board
8. **Web App** receives WebSocket update and shows new task in real-time (Layer 1)

---

### **Key Architectural Patterns Illustrated**

1. **Microservices**: Each box is an independent, deployable service
2. **Event Sourcing**: Task Service stores events, not just current state
3. **CQRS**: Separate write path (commands → events) from read path (queries → read models)
4. **Event-Driven**: Services communicate via events in message broker
5. **Real-time**: WebSocket Gateway enables instant bidirectional updates
6. **Layered Architecture**: Clear separation of concerns (clients → gateway → services → data)
7. **Polyglot Persistence**: Different databases for different needs (PostgreSQL, MongoDB, Redis, Elasticsearch)

---

### **How Services Scale Independently**

Each service box can scale horizontally:

```
Task Service Instance 1  ┐
Task Service Instance 2  ├─→ Load Balanced
Task Service Instance 3  ┘

WebSocket Gateway 1      ┐
WebSocket Gateway 2      ├─→ Connected via Redis Pub/Sub
WebSocket Gateway 3      ┘
```

This architecture allows:

- **High Availability**: If one instance fails, others continue
- **Independent Scaling**: Scale only the services under heavy load
- **Fault Isolation**: A bug in one service doesn't crash the entire system
- **Technology Flexibility**: Each service can use different tech stack if needed

---

## Core Services

### 1. Auth Service (User Authentication & Authorization)

**Responsibility:** Manage user authentication, authorization, and session management.

**Key Features:**

- User registration and email verification
- Login/logout with JWT token generation
- OAuth2 integration (Google, GitHub, Microsoft)
- Password reset and change
- Session management
- Multi-factor authentication (MFA)
- Rate limiting for auth endpoints

**Technology:**

- **Language:** TypeScript (NestJS) or Elixir (Phoenix)
- **Database:** PostgreSQL
- **Cache:** Redis (for sessions and blacklisted tokens)

**API Endpoints:**

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
POST   /api/auth/verify-email
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/auth/me
PATCH  /api/auth/profile
POST   /api/auth/oauth/{provider}
```

**Events Published:**

- `user.registered`
- `user.logged_in`
- `user.logged_out`
- `user.email_verified`
- `user.password_changed`
- `user.profile_updated`

**Database Schema:**

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  avatar_url VARCHAR(500),
  email_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login_at TIMESTAMP
);

-- OAuth accounts
CREATE TABLE oauth_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL,
  provider_user_id VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(provider, provider_user_id)
);

-- Sessions (can also be Redis-only)
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

### 2. Board Service

**Responsibility:** Manage boards, columns, members, and permissions.

**Key Features:**

- CRUD operations for boards
- Column management (create, update, delete, reorder)
- Member invitation and management
- Permission management (owner, admin, member)
- Board settings and visibility
- Board archival and deletion

**Technology:**

- **Language:** TypeScript (NestJS) or Elixir (Phoenix)
- **Database:** PostgreSQL
- **Cache:** Redis (for frequently accessed boards)

**API Endpoints:**

```
POST   /api/boards
GET    /api/boards
GET    /api/boards/:id
PATCH  /api/boards/:id
DELETE /api/boards/:id
POST   /api/boards/:id/archive

POST   /api/boards/:id/columns
GET    /api/boards/:id/columns
PATCH  /api/boards/:id/columns/:columnId
DELETE /api/boards/:id/columns/:columnId
POST   /api/boards/:id/columns/reorder

POST   /api/boards/:id/members
GET    /api/boards/:id/members
PATCH  /api/boards/:id/members/:userId
DELETE /api/boards/:id/members/:userId

GET    /api/boards/:id/permissions
```

**Events Published:**

- `board.created`
- `board.updated`
- `board.deleted`
- `board.archived`
- `column.created`
- `column.updated`
- `column.deleted`
- `column.reordered`
- `member.invited`
- `member.added`
- `member.removed`
- `member.role_changed`

**Database Schema:**

```sql
-- Boards table
CREATE TABLE boards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  is_public BOOLEAN DEFAULT false,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Columns table
CREATE TABLE columns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id UUID REFERENCES boards(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  position INTEGER NOT NULL,
  color VARCHAR(20),
  wip_limit INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Board members table
CREATE TABLE board_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id UUID REFERENCES boards(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(board_id, user_id)
);

-- Board invitations
CREATE TABLE board_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id UUID REFERENCES boards(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL,
  invited_by UUID REFERENCES users(id),
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

### 3. Task Service (Event Sourced with CQRS)

**Responsibility:** Manage tasks with full event sourcing and CQRS pattern.

**Key Features:**

- Event sourcing for all task operations
- Command handling (CreateTask, UpdateTask, MoveTask, etc.)
- Event store for immutable history
- Optimistic concurrency control
- Task assignments and metadata
- Comments and attachments
- Checklist management

**Technology:**

- **Language:** TypeScript (NestJS) or Elixir (Phoenix)
- **Event Store:** MongoDB or EventStoreDB
- **Read Model:** PostgreSQL (projections)
- **Cache:** Redis

**Architecture Pattern:**

```
Command → Command Handler → Aggregate → Events → Event Store
                                           ↓
                                      Event Bus
                                           ↓
                                    Event Handlers
                                           ↓
                               Read Model Projections
```

**API Endpoints (Commands):**

```
POST   /api/tasks                     # Create task
PATCH  /api/tasks/:id                 # Update task
DELETE /api/tasks/:id                 # Delete task
POST   /api/tasks/:id/move            # Move task to column
POST   /api/tasks/:id/assign          # Assign task
POST   /api/tasks/:id/comments        # Add comment
POST   /api/tasks/:id/attachments     # Add attachment
POST   /api/tasks/:id/checklist       # Add checklist item
PATCH  /api/tasks/:id/checklist/:itemId  # Update checklist
```

**API Endpoints (Queries):**

```
GET    /api/tasks/:id                 # Get task detail
GET    /api/boards/:boardId/tasks     # Get board tasks
GET    /api/tasks/search              # Search tasks
GET    /api/tasks/:id/history         # Get task history
GET    /api/users/:userId/tasks       # Get user tasks
```

**Events (Event Store):**

```typescript
// Event types
-TaskCreated -
  TaskUpdated -
  TaskMoved -
  TaskAssigned -
  TaskUnassigned -
  TaskCompleted -
  TaskReopened -
  TaskDeleted -
  CommentAdded -
  CommentUpdated -
  CommentDeleted -
  AttachmentAdded -
  AttachmentRemoved -
  ChecklistItemAdded -
  ChecklistItemToggled -
  ChecklistItemRemoved -
  LabelAdded -
  LabelRemoved -
  DueDateSet -
  DueDateCleared -
  PriorityChanged;
```

**Event Schema (MongoDB):**

```javascript
{
  _id: ObjectId,
  aggregateId: "task-uuid",
  aggregateType: "Task",
  eventType: "TaskMoved",
  eventData: {
    fromColumn: "column-uuid-1",
    toColumn: "column-uuid-2",
    position: 3
  },
  metadata: {
    userId: "user-uuid",
    timestamp: ISODate("2025-12-09T10:30:00Z"),
    version: 5,
    correlationId: "correlation-uuid",
    causationId: "event-uuid"
  }
}
```

**Read Model Schema (PostgreSQL):**

```sql
-- Tasks read model
CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  board_id UUID REFERENCES boards(id) ON DELETE CASCADE,
  column_id UUID REFERENCES columns(id) ON DELETE SET NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  position INTEGER NOT NULL,
  priority VARCHAR(20),
  due_date TIMESTAMP,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL,
  completed_at TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 0,
  is_deleted BOOLEAN DEFAULT false
);

-- Task assignments
CREATE TABLE task_assignments (
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (task_id, user_id)
);

-- Task labels
CREATE TABLE task_labels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  color VARCHAR(20) NOT NULL
);

-- Task comments
CREATE TABLE task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  is_deleted BOOLEAN DEFAULT false
);

-- Task attachments
CREATE TABLE task_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  filename VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  file_size INTEGER,
  mime_type VARCHAR(100),
  uploaded_at TIMESTAMP DEFAULT NOW()
);

-- Task checklist
CREATE TABLE task_checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  content VARCHAR(500) NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  position INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Aggregate Root (Task):**

```typescript
class TaskAggregate {
  private id: string;
  private boardId: string;
  private columnId: string;
  private title: string;
  private version: number = 0;
  private isDeleted: boolean = false;

  // Apply events to rebuild state
  applyEvent(event: DomainEvent): void {
    switch (event.type) {
      case "TaskCreated":
        this.id = event.data.id;
        this.boardId = event.data.boardId;
        this.columnId = event.data.columnId;
        this.title = event.data.title;
        break;
      case "TaskMoved":
        this.columnId = event.data.toColumn;
        break;
      // ... other events
    }
    this.version++;
  }

  // Command: Move task
  moveTask(toColumnId: string, position: number, userId: string): TaskMoved {
    if (this.isDeleted) throw new Error("Cannot move deleted task");
    if (this.columnId === toColumnId) throw new Error("Already in column");

    return new TaskMoved({
      taskId: this.id,
      fromColumn: this.columnId,
      toColumn: toColumnId,
      position,
      userId,
      timestamp: new Date(),
    });
  }
}
```

---

### 4. Presence Service / WebSocket Gateway

**Responsibility:** Manage real-time connections, presence tracking, and event broadcasting.

**Key Features:**

- WebSocket connection management
- User presence tracking (online/offline/idle)
- Real-time event broadcasting to connected clients
- Room-based subscriptions (board-specific)
- Connection heartbeat and auto-reconnect
- Horizontal scaling with Redis Pub/Sub

**Technology:**

- **Language:** TypeScript (NestJS with Socket.io) or Elixir (Phoenix Channels)
- **Protocol:** WebSocket
- **Presence Store:** Redis
- **Message Broker:** Redis Pub/Sub or NATS

**WebSocket Events:**

```typescript
// Client → Server
- 'join_board' { boardId }
- 'leave_board' { boardId }
- 'typing_start' { taskId }
- 'typing_stop' { taskId }
- 'heartbeat'

// Server → Client
- 'board_updated' { boardId, change }
- 'task_created' { task }
- 'task_updated' { taskId, changes }
- 'task_moved' { taskId, fromColumn, toColumn }
- 'user_joined' { userId, boardId }
- 'user_left' { userId, boardId }
- 'presence_update' { boardId, users }
- 'typing_indicator' { taskId, userId }
```

**Presence Data Structure (Redis):**

```javascript
// Redis key: presence:board:{boardId}
// Redis type: Hash
{
  "user-uuid-1": {
    "status": "online",
    "lastSeen": "2025-12-09T10:30:00Z",
    "socketId": "socket-id-123"
  },
  "user-uuid-2": {
    "status": "idle",
    "lastSeen": "2025-12-09T10:25:00Z",
    "socketId": "socket-id-456"
  }
}

// TTL: 5 minutes (refreshed on heartbeat)
```

**Scaling Strategy:**

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  WS Gateway  │     │  WS Gateway  │     │  WS Gateway  │
│  Instance 1  │     │  Instance 2  │     │  Instance 3  │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                    │                    │
       └────────────────────┼────────────────────┘
                            ↓
                   ┌─────────────────┐
                   │  Redis Pub/Sub  │
                   │   (Broadcast)   │
                   └─────────────────┘
```

---

### 5. Notification Service

**Responsibility:** Handle all notification delivery across multiple channels.

**Key Features:**

- In-app notification storage and delivery
- Email notifications (transactional and digest)
- Push notifications (browser and mobile)
- Slack/webhook integrations
- Notification preferences management
- Notification batching and throttling

**Technology:**

- **Language:** TypeScript (NestJS) or Elixir (Phoenix)
- **Database:** PostgreSQL
- **Queue:** RabbitMQ or Bull (Redis-based)
- **Email Provider:** SendGrid, AWS SES, or Mailgun
- **Push Provider:** Firebase Cloud Messaging (FCM)

**API Endpoints:**

```
GET    /api/notifications               # Get user notifications
PATCH  /api/notifications/:id/read      # Mark as read
POST   /api/notifications/read-all      # Mark all as read
DELETE /api/notifications/:id           # Delete notification

GET    /api/notifications/preferences   # Get preferences
PATCH  /api/notifications/preferences   # Update preferences
```

**Events Consumed:**

```
- task.assigned
- task.mentioned
- task.commented
- task.due_soon
- task.overdue
- board.member_added
- board.member_removed
```

**Notification Types:**

```typescript
enum NotificationType {
  TASK_ASSIGNED = "task_assigned",
  TASK_MENTIONED = "task_mentioned",
  TASK_COMMENTED = "task_commented",
  TASK_DUE_SOON = "task_due_soon",
  TASK_OVERDUE = "task_overdue",
  BOARD_INVITATION = "board_invitation",
  BOARD_MEMBER_ADDED = "board_member_added",
}

enum NotificationChannel {
  IN_APP = "in_app",
  EMAIL = "email",
  PUSH = "push",
  SLACK = "slack",
}
```

**Database Schema:**

```sql
-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  read_at TIMESTAMP
);

-- Notification preferences
CREATE TABLE notification_preferences (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE PRIMARY KEY,
  in_app_enabled BOOLEAN DEFAULT true,
  email_enabled BOOLEAN DEFAULT true,
  push_enabled BOOLEAN DEFAULT false,
  slack_enabled BOOLEAN DEFAULT false,
  email_digest_frequency VARCHAR(20) DEFAULT 'daily',
  preferences JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Push notification tokens
CREATE TABLE push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) NOT NULL,
  platform VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Email Queue Processing:**

```typescript
// Worker processes email queue
queue.process("send-email", async (job) => {
  const { to, subject, template, data } = job.data;

  // Render email template
  const html = await renderTemplate(template, data);

  // Send via provider
  await emailProvider.send({
    to,
    subject,
    html,
  });
});

// Digest emails (daily cron job)
cron.schedule("0 8 * * *", async () => {
  const users = await getUsersWithDailyDigest();

  for (const user of users) {
    const tasks = await getTasksForDigest(user.id);
    await queue.add("send-email", {
      to: user.email,
      subject: "Daily Task Digest",
      template: "daily-digest",
      data: { tasks },
    });
  }
});
```

---

### 6. Read Model Projector Service

**Responsibility:** Subscribe to events and build/update read models (CQRS).

**Key Features:**

- Subscribe to event bus
- Project events into read models
- Handle event replay for rebuilding
- Maintain eventual consistency
- Denormalize data for optimal queries

**Technology:**

- **Language:** TypeScript (NestJS) or Elixir (Phoenix)
- **Database:** PostgreSQL (read models)
- **Event Source:** Message Broker (RabbitMQ/Kafka)

**Event Handlers:**

```typescript
@EventHandler(TaskCreated)
async handleTaskCreated(event: TaskCreated): Promise<void> {
  await this.db.query(`
    INSERT INTO tasks (id, board_id, column_id, title, created_by, created_at, version)
    VALUES ($1, $2, $3, $4, $5, $6, 1)
  `, [
    event.data.id,
    event.data.boardId,
    event.data.columnId,
    event.data.title,
    event.metadata.userId,
    event.metadata.timestamp,
  ]);
}

@EventHandler(TaskMoved)
async handleTaskMoved(event: TaskMoved): Promise<void> {
  await this.db.query(`
    UPDATE tasks
    SET column_id = $1, position = $2, version = version + 1
    WHERE id = $3 AND version = $4
  `, [
    event.data.toColumn,
    event.data.position,
    event.data.taskId,
    event.metadata.version - 1,
  ]);
}

@EventHandler(TaskAssigned)
async handleTaskAssigned(event: TaskAssigned): Promise<void> {
  await this.db.query(`
    INSERT INTO task_assignments (task_id, user_id)
    VALUES ($1, $2)
    ON CONFLICT DO NOTHING
  `, [event.data.taskId, event.data.userId]);
}
```

**Rebuild Capability:**

```typescript
async rebuildReadModel(aggregateId?: string): Promise<void> {
  // Clear existing data
  if (aggregateId) {
    await this.db.query('DELETE FROM tasks WHERE id = $1', [aggregateId]);
  } else {
    await this.db.query('TRUNCATE tasks CASCADE');
  }

  // Replay events from event store
  const events = await this.eventStore.getEvents(aggregateId);

  for (const event of events) {
    await this.handleEvent(event);
  }
}
```

---

### 7. File Storage Service

**Responsibility:** Handle file uploads, storage, and CDN delivery.

**Key Features:**

- File upload with validation
- Storage in S3-compatible service (MinIO, AWS S3)
- Image thumbnail generation
- CDN integration for fast delivery
- Signed URLs for secure access
- File metadata tracking

**Technology:**

- **Language:** TypeScript (NestJS) or Go
- **Storage Options:**
  - **Learning/Development:** MinIO (self-hosted, free, S3-compatible)
  - **Free Cloud Tier:** Cloudflare R2 (10GB free, no egress fees)
  - **Alternative Free:** Supabase Storage (1GB free) or Vercel Blob (500MB)
  - **Production:** AWS S3, Google Cloud Storage
- **CDN:**
  - **Development:** Nginx reverse proxy (local cache)
  - **Free:** Cloudflare CDN (with R2 or Pages)
  - **Production:** CloudFront, Cloudflare
- **Image Processing:** Sharp or ImageMagick

**API Endpoints:**

```
POST   /api/files/upload               # Upload file
GET    /api/files/:id                  # Get file metadata
GET    /api/files/:id/download         # Download file
DELETE /api/files/:id                  # Delete file
GET    /api/files/:id/signed-url       # Get signed URL
```

**Free Tier Implementation (MinIO + Docker):**

```typescript
// file-storage.service.ts
import * as Minio from "minio";

export class FileStorageService {
  private minioClient: Minio.Client;

  constructor() {
    this.minioClient = new Minio.Client({
      endPoint: "localhost",
      port: 9000,
      useSSL: false,
      accessKey: "minioadmin",
      secretKey: "minioadmin",
    });
  }

  async uploadFile(file: Express.Multer.File) {
    const filename = `${Date.now()}-${file.originalname}`;
    await this.minioClient.putObject("files", filename, file.buffer);
    return { filename, url: `/files/${filename}` };
  }
}
```

---

### 8. Search Service

**Responsibility:** Full-text search across tasks and boards.

**Key Features:**

- Index tasks, boards, comments
- Full-text search with relevance ranking
- Faceted search (filters)
- Search suggestions and autocomplete
- Bulk indexing and real-time updates

**Technology:**

- **Search Engine:** Elasticsearch or Meilisearch
- **Language:** TypeScript (NestJS)

**API Endpoints:**

```
GET    /api/search?q={query}&type={type}&board={boardId}
GET    /api/search/suggest?q={query}
```

---

### 9. Analytics Service

**Responsibility:** Collect and analyze metrics for reporting.

**Key Features:**

- Task completion metrics
- Board activity tracking
- User productivity reports
- Time-series data storage
- Dashboard data aggregation

**Technology:**

- **Language:** TypeScript (NestJS) or Python
- **Database:** TimescaleDB or ClickHouse
- **Visualization:** Grafana or custom dashboard

---

## Infrastructure Components

### Message Broker / Event Bus

**Options:**

1. **RabbitMQ** - Reliable, mature, good for event-driven
2. **Apache Kafka** - High throughput, event streaming, log retention
3. **NATS** - Lightweight, high performance, simple

**Recommended:** RabbitMQ or NATS for simplicity

**Exchange Patterns:**

```
┌─────────────┐
│   Service   │ ──publish──> [Exchange: events.topic]
└─────────────┘                     │
                                    ├──> Queue: task.* ──> Task Service
                                    ├──> Queue: board.* ──> Board Service
                                    ├──> Queue: *.created ──> Notification
                                    └──> Queue: * ──> Read Model Projector
```

---

### Redis

**Use Cases:**

1. **Session Store** - User sessions and JWT blacklist
2. **Cache** - Board/task data, frequently accessed reads
3. **Pub/Sub** - WebSocket message broadcasting between instances
4. **Presence** - Online user tracking with TTL
5. **Rate Limiting** - API rate limit counters
6. **Queue** - Background job processing (Bull/BullMQ)

**Configuration:**

```yaml
redis:
  # Master-Replica for high availability
  master:
    host: redis-master
    port: 6379
  replicas:
    - host: redis-replica-1
      port: 6379
    - host: redis-replica-2
      port: 6379

  # Redis Sentinel for automatic failover
  sentinel:
    enabled: true
    master_name: mymaster
```

---

### API Gateway

**Responsibilities:**

- Request routing to services
- Authentication/authorization
- Rate limiting
- Request/response transformation
- Load balancing
- SSL termination

**Options:**

- Kong
- Nginx with Lua
- Traefik
- AWS API Gateway

**Configuration Example (Kong):**

```yaml
services:
  - name: auth-service
    url: http://auth-service:3000
    routes:
      - name: auth-routes
        paths:
          - /api/auth

  - name: board-service
    url: http://board-service:3000
    routes:
      - name: board-routes
        paths:
          - /api/boards
    plugins:
      - name: jwt
      - name: rate-limiting
        config:
          minute: 60
```

---

### Service Discovery

**Options:**

- Consul
- Eureka
- Kubernetes built-in DNS

**Benefits:**

- Dynamic service location
- Health checking
- Load balancing
- Configuration management

---

## Communication Patterns

### 1. Synchronous Communication (REST)

**Use Cases:**

- Client → API Gateway → Services
- Service-to-service queries (sparingly)

**Pattern:**

```
Client → API Gateway → Service A → Response
```

---

### 2. Asynchronous Communication (Events)

**Use Cases:**

- Service-to-service notifications
- Event-driven workflows
- Eventual consistency

**Pattern:**

```
Service A → Event → Message Broker → Service B, C, D
```

**Example Flow:**

```
1. Task Service publishes: TaskCreated event
2. Read Model Projector consumes: Updates read model
3. Notification Service consumes: Sends notification to assignee
4. Search Service consumes: Indexes task for search
5. WebSocket Gateway consumes: Broadcasts to connected clients
```

---

### 3. Request-Reply (RPC)

**Use Cases:**

- Service-to-service commands requiring response
- Timeout handling required

**Pattern:**

```
Service A → Message Queue (request) → Service B
Service B → Message Queue (reply) → Service A
```

---

## Data Flow

### Example: Creating a Task

```
┌─────────┐
│  Client │
└────┬────┘
     │ 1. POST /api/tasks
     ↓
┌─────────────┐
│ API Gateway │
└─────┬───────┘
      │ 2. Route + Auth
      ↓
┌──────────────┐
│ Task Service │ ──3. Validate command
└──────┬───────┘
       │ 4. Create aggregate
       │ 5. Generate TaskCreated event
       ↓
┌──────────────┐
│  Event Store │ ──6. Persist event
│  (MongoDB)   │
└──────┬───────┘
       │ 7. Publish to event bus
       ↓
┌──────────────────┐
│  Message Broker  │
└────┬─────────────┘
     │
     ├──────────────────────────────┬──────────────────┬────────────────┐
     ↓                              ↓                  ↓                ↓
┌──────────────┐           ┌──────────────┐   ┌──────────────┐  ┌───────────┐
│ Read Model   │           │ Notification │   │   Search     │  │ WebSocket │
│  Projector   │           │   Service    │   │   Service    │  │  Gateway  │
└──────┬───────┘           └──────┬───────┘   └──────┬───────┘  └─────┬─────┘
       │                          │                   │                │
       │ 8. Project to            │ 9. Send          │ 10. Index      │ 11. Broadcast
       │    PostgreSQL            │    notification   │     task       │     to clients
       ↓                          ↓                   ↓                ↓
┌──────────────┐           ┌──────────────┐   ┌──────────────┐  ┌───────────┐
│  PostgreSQL  │           │ Send Email/  │   │ Elasticsearch│  │  Clients  │
│ (Read Model) │           │ Push/In-app  │   │              │  │ (Browser) │
└──────────────┘           └──────────────┘   └──────────────┘  └───────────┘
```

---

## Technology Stack

### Backend

**Primary Option: TypeScript + NestJS**

```yaml
Language: TypeScript
Framework: NestJS
API: REST + GraphQL (optional)
WebSocket: Socket.io
ORM: TypeORM or Prisma
Testing: Jest
Validation: class-validator
```

**Alternative Option: Elixir + Phoenix**

```yaml
Language: Elixir
Framework: Phoenix
API: REST + GraphQL
WebSocket: Phoenix Channels
ORM: Ecto
Testing: ExUnit
Benefits: Built for concurrency and real-time
```

### Databases

```yaml
Primary Database: PostgreSQL 15+
  - User data
  - Boards and columns
  - Read models (CQRS)

Event Store: MongoDB or EventStoreDB
  - Immutable event log
  - Event sourcing

Cache: Redis 7+
  - Session storage
  - Presence tracking
  - Pub/Sub
  - Rate limiting

Search: Elasticsearch or Meilisearch
  - Full-text search

Analytics: TimescaleDB or ClickHouse
  - Time-series metrics
```

### Message Broker

```yaml
Primary: RabbitMQ
  - Reliable message delivery
  - Topic exchanges
  - Dead letter queues

Alternative: Apache Kafka
  - Event streaming
  - High throughput
  - Event replay capability
```

### Storage

```yaml
Object Storage: MinIO or AWS S3
  - File attachments
  - User avatars

CDN: CloudFront or Cloudflare
  - Fast global delivery
```

### Frontend

```yaml
Framework: React or Vue.js
State Management: Redux/Zustand or Pinia
WebSocket: Socket.io client
UI Library: Material-UI or Ant Design
Drag-and-Drop: react-beautiful-dnd or @dnd-kit
```

---

## Deployment Architecture

### Container Orchestration: Kubernetes

```yaml
# Deployment structure
apiVersion: apps/v1
kind: Deployment
metadata:
  name: task-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: task-service
  template:
    metadata:
      labels:
        app: task-service
    spec:
      containers:
        - name: task-service
          image: task-service:v1.0.0
          ports:
            - containerPort: 3000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: db-credentials
                  key: url
          resources:
            requests:
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
            initialDelaySeconds: 10
            periodSeconds: 5
```

### Service Mesh (Optional): Istio or Linkerd

**Benefits:**

- Service-to-service encryption (mTLS)
- Traffic management
- Observability
- Circuit breaking
- Retry logic

---

### Docker Compose (Development)

```yaml
version: "3.8"

services:
  # API Gateway
  api-gateway:
    image: kong:latest
    ports:
      - "8000:8000"
      - "8001:8001"
    environment:
      KONG_DATABASE: postgres
      KONG_PG_HOST: postgres
    depends_on:
      - postgres

  # Auth Service
  auth-service:
    build: ./services/auth
    environment:
      DATABASE_URL: postgresql://user:pass@postgres:5432/auth_db
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - postgres
      - redis

  # Board Service
  board-service:
    build: ./services/board
    environment:
      DATABASE_URL: postgresql://user:pass@postgres:5432/board_db
      REDIS_URL: redis://redis:6379
      RABBITMQ_URL: amqp://rabbitmq:5672
    depends_on:
      - postgres
      - redis
      - rabbitmq

  # Task Service
  task-service:
    build: ./services/task
    environment:
      EVENT_STORE_URL: mongodb://mongo:27017/events
      READ_MODEL_URL: postgresql://user:pass@postgres:5432/task_db
      RABBITMQ_URL: amqp://rabbitmq:5672
    depends_on:
      - mongo
      - postgres
      - rabbitmq

  # WebSocket Gateway
  websocket-gateway:
    build: ./services/websocket
    ports:
      - "3001:3001"
    environment:
      REDIS_URL: redis://redis:6379
      RABBITMQ_URL: amqp://rabbitmq:5672
    depends_on:
      - redis
      - rabbitmq

  # Notification Service
  notification-service:
    build: ./services/notification
    environment:
      DATABASE_URL: postgresql://user:pass@postgres:5432/notification_db
      RABBITMQ_URL: amqp://rabbitmq:5672
      SENDGRID_API_KEY: ${SENDGRID_API_KEY}
    depends_on:
      - postgres
      - rabbitmq

  # Read Model Projector
  read-model-projector:
    build: ./services/projector
    environment:
      DATABASE_URL: postgresql://user:pass@postgres:5432/task_db
      RABBITMQ_URL: amqp://rabbitmq:5672
    depends_on:
      - postgres
      - rabbitmq

  # PostgreSQL
  postgres:
    image: postgres:15
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_MULTIPLE_DATABASES: auth_db,board_db,task_db,notification_db
    volumes:
      - postgres_data:/var/lib/postgresql/data

  # MongoDB (Event Store)
  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  # Redis
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  # RabbitMQ
  rabbitmq:
    image: rabbitmq:3-management-alpine
    ports:
      - "5672:5672"
      - "15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: user
      RABBITMQ_DEFAULT_PASS: pass
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq

  # Elasticsearch (Search)
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    ports:
      - "9200:9200"
    volumes:
      - elastic_data:/usr/share/elasticsearch/data

  # MinIO (Object Storage)
  minio:
    image: minio/minio
    command: server /data --console-address ":9001"
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    volumes:
      - minio_data:/data

volumes:
  postgres_data:
  mongo_data:
  redis_data:
  rabbitmq_data:
  elastic_data:
  minio_data:
```

---

## Security Architecture

### Authentication Flow

```
┌────────┐
│ Client │
└───┬────┘
    │ 1. POST /api/auth/login (email, password)
    ↓
┌──────────────┐
│ Auth Service │ ──2. Validate credentials
└──────┬───────┘    3. Generate JWT
       │
       │ 4. Return JWT (access + refresh)
       ↓
┌────────┐
│ Client │ ──5. Store JWT in memory/httpOnly cookie
└───┬────┘
    │ 6. Request with Authorization: Bearer <token>
    ↓
┌─────────────┐
│ API Gateway │ ──7. Validate JWT
└─────┬───────┘    8. Verify signature
      │            9. Check expiration
      │           10. Verify not blacklisted (Redis)
      ↓
┌────────────┐
│  Service   │ ──11. Process request with user context
└────────────┘
```

### JWT Structure

```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "user-uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "iat": 1702123456,
    "exp": 1702209856,
    "iss": "kanban-app",
    "aud": "kanban-api"
  }
}
```

### Authorization (RBAC)

```typescript
// Board-level permissions
enum BoardRole {
  OWNER = 'owner',     // Full control
  ADMIN = 'admin',     // Manage members, columns
  MEMBER = 'member',   // Create/edit tasks
}

// Permission checks
@UseGuards(JwtAuthGuard, BoardPermissionGuard)
@RequireRole(BoardRole.ADMIN)
@Post('/boards/:id/members')
async addMember() { ... }
```

### Security Best Practices

1. **Encryption:**

   - TLS/SSL for all traffic
   - Encrypt sensitive data at rest
   - Use HTTPS only

2. **Rate Limiting:**

   - Per-user and per-IP limits
   - Stricter limits for auth endpoints
   - DDoS protection

3. **Input Validation:**

   - Validate all inputs
   - Sanitize user content
   - Prevent SQL injection, XSS

4. **Secrets Management:**

   - Use Kubernetes Secrets or Vault
   - Rotate secrets regularly
   - Never commit secrets to repo

5. **Audit Logging:**
   - Log all authentication attempts
   - Log permission changes
   - Log data access patterns

---

## Scalability & Performance

### Horizontal Scaling Strategy

```
Service            Min Replicas    Max Replicas    Scale Metric
─────────────────  ──────────────  ──────────────  ─────────────────
Auth Service       2               5               CPU > 70%
Board Service      2               10              CPU > 70%
Task Service       3               15              CPU > 70%
WebSocket Gateway  2               20              Connection count
Notification       2               5               Queue length
Read Projector     1               3               Queue length
```

### Database Scaling

**PostgreSQL:**

```
┌─────────────┐
│   Master    │ ──replication──> │ Replica 1 │
│  (Writes)   │                   │  (Reads)  │
└─────────────┘                   └───────────┘
                                          │
                                          ├──> │ Replica 2 │
                                          │
                                          └──> │ Replica 3 │
```

**Sharding Strategy (if needed):**

```
Board 1-1000    → DB Shard 1
Board 1001-2000 → DB Shard 2
Board 2001-3000 → DB Shard 3
```

### Caching Strategy

**Cache Layers:**

```
Client (Browser Cache)
        ↓
CDN (Static Assets)
        ↓
API Gateway (Response Cache)
        ↓
Redis (Application Cache)
        ↓
Database
```

**Cache TTL:**

```
Board metadata:     5 minutes
Task list:          2 minutes
User profile:       10 minutes
Board members:      5 minutes
Presence data:      30 seconds
```

### Performance Targets

```
Metric                          Target
─────────────────────────────   ──────────────
API Response Time (p95)         < 200ms
WebSocket Message Latency       < 100ms
Task Creation                   < 500ms
Board Load (100 tasks)          < 1s
Search Results                  < 300ms
Concurrent Users per Instance   1000+
Events Processed per Second     10,000+
Database Query Time (p95)       < 50ms
```

---

## Monitoring & Observability

### Metrics (Prometheus)

```yaml
# Application Metrics
- http_requests_total (counter)
- http_request_duration_seconds (histogram)
- websocket_connections_active (gauge)
- task_operations_total (counter)
- event_processing_duration_seconds (histogram)
- cache_hit_rate (gauge)
- queue_size (gauge)

# System Metrics
- cpu_usage_percent (gauge)
- memory_usage_bytes (gauge)
- disk_io_bytes (counter)
- network_bytes_transmitted (counter)

# Business Metrics
- tasks_created_total (counter)
- boards_created_total (counter)
- active_users (gauge)
- daily_active_users (gauge)
```

### Logging (ELK Stack)

```yaml
# Log Format (JSON)
{
  "timestamp": "2025-12-09T10:30:00Z",
  "level": "info",
  "service": "task-service",
  "traceId": "trace-uuid",
  "spanId": "span-uuid",
  "userId": "user-uuid",
  "message": "Task created",
  "context":
    { "taskId": "task-uuid", "boardId": "board-uuid", "action": "create" },
}
```

### Distributed Tracing (Jaeger)

```
Request ID: abc-123

Auth Service (10ms)
  ↓
Board Service (50ms)
  ↓
Task Service (100ms)
  ├─> Event Store (30ms)
  └─> Message Broker (20ms)
      ↓
      Read Projector (40ms)
      ↓
      PostgreSQL (25ms)

Total: 275ms
```

### Alerting Rules

```yaml
# High Error Rate
- alert: HighErrorRate
  expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
  for: 5m
  annotations:
    summary: "High error rate detected"

# Database Connection Pool Exhausted
- alert: DatabaseConnectionPoolExhausted
  expr: database_connections_active / database_connections_max > 0.9
  for: 2m

# WebSocket Disconnections
- alert: HighWebSocketDisconnections
  expr: rate(websocket_disconnections_total[5m]) > 10
  for: 5m

# Queue Backlog
- alert: MessageQueueBacklog
  expr: queue_size > 1000
  for: 10m
```

### Dashboards (Grafana)

```
Dashboard: System Overview
- Request rate (req/s)
- Error rate (%)
- Response time (p50, p95, p99)
- Active connections
- CPU/Memory usage

Dashboard: Business Metrics
- Active users
- Tasks created (24h)
- Boards created (24h)
- User engagement

Dashboard: Service Health
- Service uptime
- Database query performance
- Cache hit rate
- Event processing latency
```

---

## CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml

name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: "18"

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run unit tests
        run: npm run test:unit

      - name: Run integration tests
        run: npm run test:integration

      - name: Upload coverage
        uses: codecov/codecov-action@v3

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Build Docker images
        run: |
          docker build -t task-service:${{ github.sha }} ./services/task
          docker build -t board-service:${{ github.sha }} ./services/board

      - name: Push to registry
        run: |
          docker push task-service:${{ github.sha }}

  deploy-staging:
    needs: build
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to staging
        run: |
          kubectl set image deployment/task-service \
            task-service=task-service:${{ github.sha }} \
            --namespace=staging

  deploy-production:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: Deploy to production
        run: |
          kubectl set image deployment/task-service \
            task-service=task-service:${{ github.sha }} \
            --namespace=production
```

---

## Cost Estimation (AWS)

```
Component                   Instance Type    Qty    Monthly Cost
──────────────────────────  ───────────────  ───    ────────────
API Gateway                 ALB              1      $22
Auth Service                t3.medium        2      $60
Board Service               t3.medium        2      $60
Task Service                t3.medium        3      $90
WebSocket Gateway           t3.large         2      $120
Notification Service        t3.small         2      $30
Read Projector              t3.small         1      $15

PostgreSQL (RDS)            db.t3.large      1      $150
MongoDB (Atlas)             M10              1      $60
Redis (ElastiCache)         cache.t3.medium  1      $50
RabbitMQ (self-hosted)      t3.medium        1      $30

Elasticsearch              m5.large         1      $120
S3 Storage                 -                -      $25
CloudFront CDN             -                -      $20

Total (Development):                               ~$852/month
Total (Production - scaled):                       ~$2,500/month
```

---

## Migration Path

### Phase 1: Monolith (Week 1-4)

Start with a monolithic architecture to validate the concept quickly.

### Phase 2: Extract Services (Week 5-8)

- Extract Auth Service
- Extract Notification Service
- Keep task/board logic in monolith

### Phase 3: Event Sourcing (Week 9-12)

- Implement event store for tasks
- Add CQRS read models
- Migrate existing data

### Phase 4: Full Microservices (Week 13-16)

- Split remaining services
- Add message broker
- Implement WebSocket scaling

---

## Conclusion

This architecture provides:

✅ **Scalability** - Horizontal scaling of services  
✅ **Reliability** - Service isolation and fault tolerance  
✅ **Real-time** - WebSocket support with presence tracking  
✅ **Auditability** - Event sourcing for complete history  
✅ **Performance** - CQRS for optimized reads  
✅ **Flexibility** - Easy to add new features/services  
✅ **Observability** - Comprehensive monitoring and tracing

The architecture progresses from beginner-friendly (monolith) to intermediate (microservices + event sourcing), allowing for iterative development and learning.

---

_This document should be updated as the architecture evolves._
