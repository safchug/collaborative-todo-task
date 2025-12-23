import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskMovedEvent } from '../impl/task-moved.event';
import { MessageBrokerService } from '../../../message-broker/message-broker.service';

@EventsHandler(TaskMovedEvent)
export class TaskMovedHandler implements IEventHandler<TaskMovedEvent> {
  constructor(private readonly messageBroker: MessageBrokerService) {}

  async handle(event: TaskMovedEvent) {
    console.log(`✅ Task moved: ${event.taskId} to column ${event.targetColumnId}`);

    await this.messageBroker.publishEvent('TaskMoved', {
      taskId: event.taskId,
      sourceColumnId: event.sourceColumnId,
      targetColumnId: event.targetColumnId,
      targetPosition: event.targetPosition,
      userId: event.userId,
    });
  }
}
