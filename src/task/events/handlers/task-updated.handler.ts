import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskUpdatedEvent } from '../impl/task-updated.event';
import { MessageBrokerService } from '../../../message-broker/message-broker.service';

@EventsHandler(TaskUpdatedEvent)
export class TaskUpdatedHandler implements IEventHandler<TaskUpdatedEvent> {
  constructor(private readonly messageBroker: MessageBrokerService) {}

  async handle(event: TaskUpdatedEvent) {
    console.log(`✅ Task updated: ${event.taskId}`);

    await this.messageBroker.publishEvent('TaskUpdated', {
      taskId: event.taskId,
      userId: event.userId,
      changes: event.changes,
    });
  }
}
