# Quick Start Guide

## 1. Start Infrastructure

```bash
# Start MongoDB and RabbitMQ
docker-compose up -d

# Verify services are running
docker-compose ps
```

## 2. Install Dependencies

```bash
npm install
```

## 3. Start the Service

```bash
# Development mode with hot reload
npm run start:dev
```

The service will be available at: http://localhost:3001

## 4. Test the API

### Create a Task

```bash
curl -X POST http://localhost:3001/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement user authentication",
    "description": "Add JWT authentication",
    "boardId": "board-123",
    "columnId": "col-todo",
    "priority": "HIGH",
    "tags": ["backend", "security"]
  }'
```

### Get All Tasks for a Board

```bash
curl http://localhost:3001/tasks/board/board-123
```

### Get Task by ID

```bash
curl http://localhost:3001/tasks/{taskId}
```

### Update Task

```bash
curl -X PUT http://localhost:3001/tasks/{taskId} \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated title",
    "status": "IN_PROGRESS",
    "priority": "URGENT"
  }'
```

### Move Task

```bash
curl -X PUT http://localhost:3001/tasks/{taskId}/move \
  -H "Content-Type: application/json" \
  -d '{
    "targetColumnId": "col-in-progress",
    "targetPosition": 0
  }'
```

### Assign Task

```bash
curl -X PUT http://localhost:3001/tasks/{taskId}/assign/user-456
```

### Delete Task

```bash
curl -X DELETE http://localhost:3001/tasks/{taskId}
```

### Health Check

```bash
curl http://localhost:3001/tasks/health/check
```

## 5. Monitor Events

### View MongoDB Events

```bash
# Connect to MongoDB
docker exec -it task-service-mongodb mongosh task-event-store

# Query events
db.events.find().pretty()

# Count events by type
db.events.aggregate([
  { $group: { _id: "$eventType", count: { $sum: 1 } } }
])
```

### View RabbitMQ Messages

Open http://localhost:15672 in your browser

- Username: guest
- Password: guest

Navigate to "Exchanges" → "task_events" to see published messages.

## 6. Development Workflow

```bash
# Watch mode (auto-reload on changes)
npm run start:dev

# Build for production
npm run build

# Run production build
npm run start:prod

# Format code
npm run format

# Run linter
npm run lint
```

## 7. Troubleshooting

### MongoDB connection failed

```bash
# Check if MongoDB is running
docker ps | grep mongodb

# View MongoDB logs
docker logs task-service-mongodb

# Restart MongoDB
docker-compose restart mongodb
```

### RabbitMQ connection failed

```bash
# Check if RabbitMQ is running
docker ps | grep rabbitmq

# View RabbitMQ logs
docker logs task-service-rabbitmq

# Restart RabbitMQ
docker-compose restart rabbitmq
```

### Clear all data and restart

```bash
# Stop all services
docker-compose down -v

# Remove volumes
docker volume prune

# Start fresh
docker-compose up -d
npm run start:dev
```

## 8. Architecture Highlights

### Event Sourcing

- All task changes are stored as immutable events in MongoDB
- Current state is rebuilt by replaying events
- Complete audit trail of all changes

### CQRS Pattern

- **Commands** (Write): CreateTask, UpdateTask, MoveTask, etc.
- **Queries** (Read): GetTaskById, GetTasksByBoard
- Separation allows independent scaling

### Message Broker

- Events are published to RabbitMQ
- Other services can subscribe to events
- Enables loose coupling between services

## 9. Next Steps

1. **Add Authentication**: Integrate JWT middleware
2. **Add Read Models**: PostgreSQL for optimized queries
3. **Add WebSocket**: Real-time updates
4. **Add Tests**: Unit and E2E tests
5. **Add Documentation**: Swagger/OpenAPI
6. **Add Monitoring**: Prometheus metrics
7. **Add Logging**: Structured logging with Winston

## 10. Useful Commands

```bash
# View all npm scripts
npm run

# Check for outdated packages
npm outdated

# Update dependencies
npm update

# View project structure
tree -I 'node_modules|dist'
```

## Support

For issues or questions, refer to:

- [NestJS Documentation](https://docs.nestjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [RabbitMQ Documentation](https://www.rabbitmq.com/documentation.html)
