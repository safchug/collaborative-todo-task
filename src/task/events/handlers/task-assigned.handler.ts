import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskAssignedEvent } from '../impl/task-assigned.event';
import { MessageBrokerService } from '../../../message-broker/message-broker.service';

@EventsHandler(TaskAssignedEvent)
export class TaskAssignedHandler implements IEventHandler<TaskAssignedEvent> {
  constructor(private readonly messageBroker: MessageBrokerService) {}

  async handle(event: TaskAssignedEvent) {
    console.log(`✅ Task assigned: ${event.taskId} to user ${event.assigneeId}`);

    await this.messageBroker.publishEvent('TaskAssigned', {
      taskId: event.taskId,
      assigneeId: event.assigneeId,
      previousAssigneeId: event.previousAssigneeId,
      userId: event.userId,
    });
  }
}
