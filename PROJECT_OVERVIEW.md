# Task Service - Project Overview

## 📋 Summary

A production-ready NestJS microservice implementing **Event Sourcing** and **CQRS** patterns for managing tasks in a collaborative Kanban board application. This service is part of a larger microservices architecture for a real-time collaborative task management platform.

## 🎯 Key Features

### ✅ Event Sourcing

- **Immutable Event Store**: All changes stored as events in MongoDB
- **Event Replay**: Rebuild aggregate state from event history
- **Complete Audit Trail**: Never lose historical data
- **Time Travel**: View task state at any point in time

### ✅ CQRS Pattern

- **Separate Read/Write Models**: Optimized for their specific use cases
- **Command Handlers**: Process business logic and generate events
- **Query Handlers**: Rebuild state from events for efficient reads
- **Scalability**: Read and write sides can scale independently

### ✅ Domain-Driven Design

- **Aggregates**: TaskAggregate encapsulates business logic
- **Domain Events**: TaskCreated, TaskUpdated, TaskMoved, etc.
- **Commands**: CreateTask, UpdateTask, MoveTask, etc.
- **Repositories**: Manage aggregate persistence and retrieval

### ✅ Message-Driven Architecture

- **RabbitMQ Integration**: Publish events to message broker
- **Loose Coupling**: Services communicate via events
- **Event Broadcasting**: Other services can subscribe to task events
- **Async Processing**: Non-blocking event handling

## 📊 Architecture Patterns

```
┌─────────────────────────────────────────────────────────┐
│                     REST API Layer                      │
│                    (TaskController)                     │
└─────────────────────────────────────────────────────────┘
                            │
            ┌───────────────┴───────────────┐
            ↓                               ↓
┌─────────────────────┐         ┌─────────────────────┐
│   Command Side      │         │    Query Side       │
│   (Write Model)     │         │    (Read Model)     │
├─────────────────────┤         ├─────────────────────┤
│ • CreateTaskCommand │         │ • GetTaskByIdQuery  │
│ • UpdateTaskCommand │         │ • GetTasksByBoard   │
│ • MoveTaskCommand   │         │                     │
│ • DeleteTaskCommand │         │ Query Handlers      │
│                     │         │ rebuild state from  │
│ Command Handlers    │         │ events              │
│ execute business    │         │                     │
│ logic               │         │                     │
└─────────────────────┘         └─────────────────────┘
            │                               ↑
            ↓                               │
┌─────────────────────────────────────────────────────────┐
│                    TaskAggregate                        │
│                  (Domain Logic)                         │
│  • createTask()   • updateTask()   • moveTask()        │
│  • assignTask()   • deleteTask()                        │
└─────────────────────────────────────────────────────────┘
            │
            ↓ Apply Events
┌─────────────────────────────────────────────────────────┐
│                   Domain Events                         │
│  • TaskCreatedEvent   • TaskUpdatedEvent               │
│  • TaskMovedEvent     • TaskAssignedEvent              │
│  • TaskDeletedEvent                                     │
└─────────────────────────────────────────────────────────┘
            │
            ├──────────────────┬──────────────────┐
            ↓                  ↓                  ↓
┌──────────────────┐  ┌──────────────┐  ┌──────────────┐
│   Event Store    │  │    Event     │  │   Message    │
│   (MongoDB)      │  │   Handlers   │  │   Broker     │
│                  │  │              │  │  (RabbitMQ)  │
│  Persist events  │  │  Log & track │  │              │
│  for replay      │  │  events      │  │  Publish to  │
│                  │  │              │  │  other svcs  │
└──────────────────┘  └──────────────┘  └──────────────┘
```

## 🗂️ Project Structure

```
collaborative-todo-task/
├── src/
│   ├── main.ts                          # Application entry point
│   ├── app.module.ts                    # Root module
│   │
│   ├── event-store/                     # Event Sourcing infrastructure
│   │   ├── event-store.module.ts
│   │   ├── event-store.service.ts       # Save/retrieve events
│   │   └── schemas/
│   │       └── event.schema.ts          # MongoDB event schema
│   │
│   ├── message-broker/                  # RabbitMQ integration
│   │   ├── message-broker.module.ts
│   │   └── message-broker.service.ts    # Publish/subscribe events
│   │
│   └── task/                            # Task domain (bounded context)
│       ├── task.module.ts               # Task module
│       ├── task.controller.ts           # REST API endpoints
│       │
│       ├── entities/
│       │   └── task.entity.ts           # Task entity interface
│       │
│       ├── dto/                         # Data Transfer Objects
│       │   ├── create-task.dto.ts
│       │   ├── update-task.dto.ts
│       │   └── move-task.dto.ts
│       │
│       ├── aggregates/                  # Domain aggregates
│       │   └── task.aggregate.ts        # Task business logic
│       │
│       ├── commands/                    # CQRS commands (write)
│       │   ├── impl/                    # Command definitions
│       │   │   ├── create-task.command.ts
│       │   │   ├── update-task.command.ts
│       │   │   ├── move-task.command.ts
│       │   │   ├── assign-task.command.ts
│       │   │   └── delete-task.command.ts
│       │   └── handlers/                # Command handlers
│       │       ├── create-task.handler.ts
│       │       ├── update-task.handler.ts
│       │       ├── move-task.handler.ts
│       │       ├── assign-task.handler.ts
│       │       ├── delete-task.handler.ts
│       │       └── index.ts
│       │
│       ├── events/                      # Domain events
│       │   ├── impl/                    # Event definitions
│       │   │   ├── task-created.event.ts
│       │   │   ├── task-updated.event.ts
│       │   │   ├── task-moved.event.ts
│       │   │   ├── task-assigned.event.ts
│       │   │   └── task-deleted.event.ts
│       │   └── handlers/                # Event handlers
│       │       ├── task-created.handler.ts
│       │       ├── task-updated.handler.ts
│       │       ├── task-moved.handler.ts
│       │       ├── task-assigned.handler.ts
│       │       ├── task-deleted.handler.ts
│       │       └── index.ts
│       │
│       ├── queries/                     # CQRS queries (read)
│       │   ├── impl/                    # Query definitions
│       │   │   ├── get-task-by-id.query.ts
│       │   │   └── get-tasks-by-board.query.ts
│       │   └── handlers/                # Query handlers
│       │       ├── get-task-by-id.handler.ts
│       │       ├── get-tasks-by-board.handler.ts
│       │       └── index.ts
│       │
│       └── repositories/
│           └── task-repository.service.ts  # Event store repository
│
├── .env                                 # Environment variables
├── .env.example                         # Environment template
├── docker-compose.yml                   # MongoDB & RabbitMQ
├── nest-cli.json                        # NestJS CLI config
├── package.json                         # Dependencies
├── tsconfig.json                        # TypeScript config
├── README.md                            # Main documentation
├── QUICKSTART.md                        # Quick start guide
├── ARCHITECTURE.md                      # System architecture
├── USER_STORIES.md                      # User stories
└── api-tests.http                       # API test requests
```

## 🔄 Data Flow Example

### Creating a Task

1. **Client Request**

   ```
   POST /tasks
   { "title": "Implement feature", "boardId": "board-123", ... }
   ```

2. **Controller** → Validates DTO → Creates Command

   ```typescript
   new CreateTaskCommand(title, boardId, columnId, userId, ...)
   ```

3. **Command Handler** → Loads/Creates Aggregate → Executes Business Logic

   ```typescript
   task.createTask(title, boardId, ...) // Business rules checked here
   ```

4. **Aggregate** → Applies Domain Event

   ```typescript
   this.apply(new TaskCreatedEvent(...))
   ```

5. **Event Sourcing** → Events Stored & Published

   - Saved to MongoDB Event Store
   - Published to RabbitMQ
   - Event Handlers notified

6. **Event Handlers** → Process Event

   - Log event
   - Publish to message broker for other services
   - Trigger notifications (in other services)

7. **Response** → Return Task ID
   ```json
   { "message": "Task created successfully", "taskId": "..." }
   ```

### Querying a Task

1. **Client Request**

   ```
   GET /tasks/{taskId}
   ```

2. **Controller** → Creates Query

   ```typescript
   new GetTaskByIdQuery(taskId);
   ```

3. **Query Handler** → Loads from Event Store

   ```typescript
   const task = await taskRepository.findById(taskId);
   ```

4. **Repository** → Rebuilds Aggregate

   - Fetch all events for task from MongoDB
   - Replay events to rebuild current state
   - Return aggregate

5. **Response** → Return Task Entity
   ```json
   {
     "id": "...",
     "title": "Implement feature",
     "status": "TODO",
     ...
   }
   ```

## 🎪 Event Flow

```
TaskCreatedEvent
    ↓
┌──────────────────────────────────────────┐
│         Event Store (MongoDB)            │
│  { aggregateId, eventType, payload, ... }│
└──────────────────────────────────────────┘
    ↓
┌──────────────────────────────────────────┐
│         Event Handler (Internal)         │
│  - Log event                             │
│  - Update metrics                        │
└──────────────────────────────────────────┘
    ↓
┌──────────────────────────────────────────┐
│      Message Broker (RabbitMQ)          │
│  Exchange: task_events                   │
│  Routing Key: task.taskcreated          │
└──────────────────────────────────────────┘
    ↓
┌──────────────────────────────────────────┐
│         Subscribed Services              │
│  - Notification Service → Send email    │
│  - Read Model Projector → Update DB     │
│  - Analytics Service → Track metrics    │
│  - WebSocket Gateway → Broadcast update │
└──────────────────────────────────────────┘
```

## 📚 Key Concepts

### Event Sourcing Benefits

- **Audit Trail**: Complete history of all changes
- **Debugging**: Replay events to reproduce bugs
- **Analytics**: Historical data analysis
- **Flexibility**: New read models from existing events
- **Compliance**: Regulatory requirements for data retention

### CQRS Benefits

- **Performance**: Optimize read/write separately
- **Scalability**: Scale reads and writes independently
- **Simplicity**: Each side has single responsibility
- **Flexibility**: Different data models for reads/writes

### Domain-Driven Design

- **Ubiquitous Language**: Business terms in code
- **Bounded Contexts**: Clear boundaries (Task domain)
- **Aggregates**: Consistency boundaries
- **Domain Events**: First-class citizens

## 🚀 Production Considerations

### Current Status: ✅ MVP Complete

- ✅ Event Sourcing implementation
- ✅ CQRS pattern
- ✅ RabbitMQ integration
- ✅ REST API
- ✅ Docker setup

### Next Steps for Production:

1. **Authentication & Authorization**

   - JWT middleware
   - Role-based access control
   - Board permission checks

2. **Read Models (PostgreSQL)**

   - Optimized read-only database
   - Automatic projection from events
   - Indexed for fast queries

3. **WebSocket Integration**

   - Real-time task updates
   - Collaborative editing indicators
   - Presence tracking

4. **Monitoring & Observability**

   - Prometheus metrics
   - Grafana dashboards
   - Distributed tracing (Jaeger)
   - Structured logging

5. **Testing**

   - Unit tests (Jest)
   - Integration tests
   - E2E tests
   - Load testing

6. **Advanced Event Sourcing**

   - Snapshots for large aggregates
   - Event versioning
   - Event migration strategies
   - Eventual consistency handling

7. **Resilience**
   - Circuit breakers
   - Retry policies
   - Dead letter queues
   - Health checks

## 📖 Further Reading

- [Martin Fowler - Event Sourcing](https://martinfowler.com/eaaDev/EventSourcing.html)
- [Martin Fowler - CQRS](https://martinfowler.com/bliki/CQRS.html)
- [Greg Young - CQRS Documents](https://cqrs.files.wordpress.com/2010/11/cqrs_documents.pdf)
- [NestJS CQRS Module](https://docs.nestjs.com/recipes/cqrs)
- [Domain-Driven Design by Eric Evans](https://www.domainlanguage.com/ddd/)

## 📝 License

ISC
