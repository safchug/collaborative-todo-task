import { Injectable } from '@nestjs/common';
import { EventStoreService } from '../../event-store/event-store.service';
import { TaskAggregate } from '../aggregates/task.aggregate';
import { TaskCreatedEvent } from '../events/impl/task-created.event';
import { TaskUpdatedEvent } from '../events/impl/task-updated.event';
import { TaskMovedEvent } from '../events/impl/task-moved.event';
import { TaskDeletedEvent } from '../events/impl/task-deleted.event';
import { TaskAssignedEvent } from '../events/impl/task-assigned.event';

@Injectable()
export class TaskRepositoryService {
  constructor(private readonly eventStore: EventStoreService) {}

  /**
   * Save task events to event store
   */
  async save(task: TaskAggregate, userId: string): Promise<void> {
    const events = task.getUncommittedEvents();

    for (const event of events) {
      await this.eventStore.saveEvent({
        aggregateId: task.id,
        aggregateType: 'Task',
        eventType: event.constructor.name,
        payload: event,
        version: task.version,
        userId,
      });
    }
  }

  /**
   * Rebuild task aggregate from events
   */
  async findById(taskId: string): Promise<TaskAggregate | null> {
    const events = await this.eventStore.getEventsByAggregateId(taskId);

    if (events.length === 0) {
      return null;
    }

    const task = new TaskAggregate(taskId);

    for (const event of events) {
      this.applyEvent(task, event.eventType, event.payload);
    }

    return task;
  }

  /**
   * Apply event to task aggregate
   */
  private applyEvent(task: TaskAggregate, eventType: string, payload: any) {
    switch (eventType) {
      case 'TaskCreatedEvent':
        task.onTaskCreatedEvent(payload as TaskCreatedEvent);
        break;
      case 'TaskUpdatedEvent':
        task.onTaskUpdatedEvent(payload as TaskUpdatedEvent);
        break;
      case 'TaskMovedEvent':
        task.onTaskMovedEvent(payload as TaskMovedEvent);
        break;
      case 'TaskAssignedEvent':
        task.onTaskAssignedEvent(payload as TaskAssignedEvent);
        break;
      case 'TaskDeletedEvent':
        task.onTaskDeletedEvent(payload as TaskDeletedEvent);
        break;
      default:
        console.warn(`Unknown event type: ${eventType}`);
    }
  }

  /**
   * Get all tasks for a board (from event store)
   */
  async findByBoardId(boardId: string): Promise<TaskAggregate[]> {
    const events = await this.eventStore.getEventsByAggregateType('Task');

    // Group events by aggregate ID
    const taskEvents = new Map<string, any[]>();

    for (const event of events) {
      const taskId = event.aggregateId;
      if (!taskEvents.has(taskId)) {
        taskEvents.set(taskId, []);
      }
      taskEvents.get(taskId).push(event);
    }

    // Rebuild tasks and filter by board
    const tasks: TaskAggregate[] = [];

    for (const [taskId, events] of taskEvents.entries()) {
      const task = new TaskAggregate(taskId);

      for (const event of events) {
        this.applyEvent(task, event.eventType, event.payload);
      }

      // Only include tasks that belong to this board and are not deleted
      if (task.boardId === boardId && !task.isDeleted) {
        tasks.push(task);
      }
    }

    return tasks;
  }
}
