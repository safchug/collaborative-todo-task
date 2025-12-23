import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskCreatedEvent } from '../impl/task-created.event';
import { MessageBrokerService } from '../../../message-broker/message-broker.service';

@EventsHandler(TaskCreatedEvent)
export class TaskCreatedHandler implements IEventHandler<TaskCreatedEvent> {
  constructor(private readonly messageBroker: MessageBrokerService) {}

  async handle(event: TaskCreatedEvent) {
    console.log(`✅ Task created: ${event.title} (${event.taskId})`);

    // Publish to message broker for other services
    await this.messageBroker.publishEvent('TaskCreated', {
      taskId: event.taskId,
      title: event.title,
      boardId: event.boardId,
      columnId: event.columnId,
      createdBy: event.createdBy,
      description: event.description,
      priority: event.priority,
      assigneeId: event.assigneeId,
      tags: event.tags,
      dueDate: event.dueDate,
      position: event.position,
    });
  }
}
