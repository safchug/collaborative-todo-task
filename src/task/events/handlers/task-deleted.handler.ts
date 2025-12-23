import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskDeletedEvent } from '../impl/task-deleted.event';
import { MessageBrokerService } from '../../../message-broker/message-broker.service';

@EventsHandler(TaskDeletedEvent)
export class TaskDeletedHandler implements IEventHandler<TaskDeletedEvent> {
  constructor(private readonly messageBroker: MessageBrokerService) {}

  async handle(event: TaskDeletedEvent) {
    console.log(`✅ Task deleted: ${event.taskId}`);

    await this.messageBroker.publishEvent('TaskDeleted', {
      taskId: event.taskId,
      userId: event.userId,
    });
  }
}
