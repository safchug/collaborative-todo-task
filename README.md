# Task Service - Event Sourcing with CQRS

A NestJS microservice implementing Event Sourcing and CQRS patterns for collaborative task management.

## 🏗️ Architecture

This service follows the **Event Sourcing** and **CQRS (Command Query Responsibility Segregation)** patterns:

- **Event Store**: MongoDB stores all domain events immutably
- **Commands**: Write operations that generate events
- **Queries**: Read operations that rebuild state from events
- **Message Broker**: RabbitMQ for publishing events to other services
- **Aggregates**: Domain entities that encapsulate business logic

## 🚀 Features

- ✅ Event Sourcing with MongoDB
- ✅ CQRS pattern separation
- ✅ RabbitMQ message broker integration
- ✅ RESTful API endpoints
- ✅ Task CRUD operations
- ✅ Task movement between columns
- ✅ Task assignment
- ✅ Real-time event broadcasting

## 📦 Tech Stack

- **Framework**: NestJS
- **Event Store**: MongoDB
- **Message Broker**: RabbitMQ
- **Language**: TypeScript
- **Patterns**: Event Sourcing, CQRS, DDD

## 🛠️ Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
```

## 🐳 Docker Setup

Start MongoDB and RabbitMQ using Docker Compose:

```bash
docker-compose up -d
```

This will start:

- **MongoDB** on port 27017 (Event Store)
- **RabbitMQ** on port 5672 (Message Broker)
- **RabbitMQ Management UI** on http://localhost:15672 (guest/guest)

## 🏃 Running the Service

```bash
# Development mode with watch
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The service will start on `http://localhost:3001`

## 📡 API Endpoints

### Health Check

```bash
GET /tasks/health/check
```

### Create Task

```bash
POST /tasks
Content-Type: application/json

{
  "title": "Implement user authentication",
  "description": "Add JWT authentication to the API",
  "boardId": "board-123",
  "columnId": "column-todo",
  "priority": "HIGH",
  "assigneeId": "user-456",
  "tags": ["backend", "security"],
  "dueDate": "2025-12-31",
  "position": 0
}
```

### Get Task by ID

```bash
GET /tasks/:id
```

### Get Tasks by Board

```bash
GET /tasks/board/:boardId
```

### Update Task

```bash
PUT /tasks/:id
Content-Type: application/json

{
  "title": "Updated title",
  "status": "IN_PROGRESS",
  "priority": "URGENT"
}
```

### Move Task

```bash
PUT /tasks/:id/move
Content-Type: application/json

{
  "targetColumnId": "column-in-progress",
  "targetPosition": 2
}
```

### Assign Task

```bash
PUT /tasks/:id/assign/:userId
```

### Delete Task

```bash
DELETE /tasks/:id
```

## 📊 Task Status & Priority

**Status Options:**

- `TODO` - Not started
- `IN_PROGRESS` - Currently being worked on
- `IN_REVIEW` - Under review
- `DONE` - Completed
- `ARCHIVED` - Archived

**Priority Options:**

- `LOW` - Low priority
- `MEDIUM` - Medium priority (default)
- `HIGH` - High priority
- `URGENT` - Urgent priority

## 🎯 Event Sourcing Flow

### Write Side (Commands)

1. Client sends command (e.g., CreateTask)
2. Command handler processes business logic
3. Aggregate applies events (e.g., TaskCreatedEvent)
4. Events are stored in Event Store (MongoDB)
5. Events are published to Message Broker (RabbitMQ)

### Read Side (Queries)

1. Client sends query (e.g., GetTaskById)
2. Query handler rebuilds aggregate from events
3. Current state is returned to client

### Event Flow

```
Command → Aggregate → Event → Event Store → Message Broker → Other Services
                                ↓
                            Event Handlers
```

## 🔍 Event Store Structure

Each event in MongoDB contains:

```json
{
  "_id": "event-id",
  "aggregateId": "task-123",
  "aggregateType": "Task",
  "eventType": "TaskCreatedEvent",
  "payload": {
    /* event data */
  },
  "version": 1,
  "userId": "user-456",
  "metadata": {},
  "createdAt": "2025-12-23T10:00:00Z"
}
```

## 🎪 RabbitMQ Events

Published events to exchange `task_events` with routing keys:

- `task.taskcreated`
- `task.taskupdated`
- `task.taskmoved`
- `task.taskassigned`
- `task.taskdeleted`

Other services can subscribe to these events for:

- Notifications
- Read model projections
- Analytics
- Webhooks

## 🧪 Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📁 Project Structure

```
src/
├── main.ts                          # Application entry point
├── app.module.ts                    # Root module
├── event-store/                     # Event Store implementation
│   ├── event-store.module.ts
│   ├── event-store.service.ts
│   └── schemas/
│       └── event.schema.ts
├── message-broker/                  # RabbitMQ integration
│   ├── message-broker.module.ts
│   └── message-broker.service.ts
└── task/                           # Task domain
    ├── task.module.ts
    ├── task.controller.ts           # REST API
    ├── entities/
    │   └── task.entity.ts
    ├── dto/
    │   ├── create-task.dto.ts
    │   ├── update-task.dto.ts
    │   └── move-task.dto.ts
    ├── aggregates/
    │   └── task.aggregate.ts        # Domain logic
    ├── commands/
    │   ├── impl/                    # Command definitions
    │   └── handlers/                # Command handlers
    ├── events/
    │   ├── impl/                    # Event definitions
    │   └── handlers/                # Event handlers
    ├── queries/
    │   ├── impl/                    # Query definitions
    │   └── handlers/                # Query handlers
    └── repositories/
        └── task-repository.service.ts
```

## 🔐 Security Notes

- Current implementation uses a placeholder user ID (`'current-user-id'`)
- TODO: Implement JWT authentication middleware
- TODO: Add authorization checks for task operations
- TODO: Validate user permissions for board access

## 🚀 Next Steps

1. **Authentication**: Integrate with Auth Service for JWT validation
2. **Read Models**: Add PostgreSQL read models for optimized queries
3. **WebSocket Gateway**: Real-time task updates via WebSocket
4. **Event Replay**: Admin endpoints for event replay and debugging
5. **Snapshots**: Implement snapshots for large aggregates
6. **Sagas**: Implement sagas for complex workflows
7. **Testing**: Add comprehensive unit and integration tests

## 📚 Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [CQRS Pattern](https://martinfowler.com/bliki/CQRS.html)
- [Event Sourcing](https://martinfowler.com/eaaDev/EventSourcing.html)
- [Domain-Driven Design](https://en.wikipedia.org/wiki/Domain-driven_design)

## 📝 License

ISC
