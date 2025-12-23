import { AggregateRoot } from '@nestjs/cqrs';
import { TaskCreatedEvent } from '../events/impl/task-created.event';
import { TaskUpdatedEvent } from '../events/impl/task-updated.event';
import { TaskMovedEvent } from '../events/impl/task-moved.event';
import { TaskDeletedEvent } from '../events/impl/task-deleted.event';
import { TaskAssignedEvent } from '../events/impl/task-assigned.event';
import { TaskEntity, TaskStatus, TaskPriority } from '../entities/task.entity';

export class TaskAggregate extends AggregateRoot implements TaskEntity {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  boardId: string;
  columnId: string;
  assigneeId?: string;
  createdBy: string;
  tags: string[];
  dueDate?: Date;
  position: number;
  createdAt: Date;
  updatedAt: Date;
  version: number;
  isDeleted: boolean = false;

  constructor(id: string) {
    super();
    this.id = id;
    this.version = 0;
  }

  /**
   * Command: Create a new task
   */
  createTask(
    title: string,
    boardId: string,
    columnId: string,
    userId: string,
    description?: string,
    priority: TaskPriority = TaskPriority.MEDIUM,
    assigneeId?: string,
    tags: string[] = [],
    dueDate?: Date,
    position: number = 0,
  ) {
    this.apply(
      new TaskCreatedEvent(
        this.id,
        title,
        boardId,
        columnId,
        userId,
        description,
        priority,
        assigneeId,
        tags,
        dueDate,
        position,
      ),
    );
  }

  /**
   * Event handler: Task was created
   */
  onTaskCreatedEvent(event: TaskCreatedEvent) {
    this.id = event.taskId;
    this.title = event.title;
    this.boardId = event.boardId;
    this.columnId = event.columnId;
    this.createdBy = event.createdBy;
    this.description = event.description;
    this.priority = event.priority || TaskPriority.MEDIUM;
    this.status = TaskStatus.TODO;
    this.assigneeId = event.assigneeId;
    this.tags = event.tags || [];
    this.dueDate = event.dueDate;
    this.position = event.position || 0;
    this.createdAt = new Date();
    this.updatedAt = new Date();
    this.version++;
  }

  /**
   * Command: Update task details
   */
  updateTask(
    userId: string,
    title?: string,
    description?: string,
    status?: TaskStatus,
    priority?: TaskPriority,
    assigneeId?: string,
    tags?: string[],
    dueDate?: Date,
  ) {
    if (this.isDeleted) {
      throw new Error('Cannot update a deleted task');
    }

    const changes: any = {};
    if (title !== undefined) changes.title = title;
    if (description !== undefined) changes.description = description;
    if (status !== undefined) changes.status = status;
    if (priority !== undefined) changes.priority = priority;
    if (assigneeId !== undefined) changes.assigneeId = assigneeId;
    if (tags !== undefined) changes.tags = tags;
    if (dueDate !== undefined) changes.dueDate = dueDate;

    if (Object.keys(changes).length > 0) {
      this.apply(new TaskUpdatedEvent(this.id, userId, changes));
    }
  }

  /**
   * Event handler: Task was updated
   */
  onTaskUpdatedEvent(event: TaskUpdatedEvent) {
    if (event.changes.title !== undefined) this.title = event.changes.title;
    if (event.changes.description !== undefined) this.description = event.changes.description;
    if (event.changes.status !== undefined) this.status = event.changes.status;
    if (event.changes.priority !== undefined) this.priority = event.changes.priority;
    if (event.changes.assigneeId !== undefined) this.assigneeId = event.changes.assigneeId;
    if (event.changes.tags !== undefined) this.tags = event.changes.tags;
    if (event.changes.dueDate !== undefined) this.dueDate = event.changes.dueDate;

    this.updatedAt = new Date();
    this.version++;
  }

  /**
   * Command: Move task to a different column
   */
  moveTask(targetColumnId: string, targetPosition: number, userId: string) {
    if (this.isDeleted) {
      throw new Error('Cannot move a deleted task');
    }

    if (this.columnId === targetColumnId && this.position === targetPosition) {
      return; // No change needed
    }

    this.apply(new TaskMovedEvent(this.id, this.columnId, targetColumnId, targetPosition, userId));
  }

  /**
   * Event handler: Task was moved
   */
  onTaskMovedEvent(event: TaskMovedEvent) {
    this.columnId = event.targetColumnId;
    this.position = event.targetPosition;
    this.updatedAt = new Date();
    this.version++;
  }

  /**
   * Command: Assign task to a user
   */
  assignTask(assigneeId: string, userId: string) {
    if (this.isDeleted) {
      throw new Error('Cannot assign a deleted task');
    }

    if (this.assigneeId === assigneeId) {
      return; // Already assigned to this user
    }

    this.apply(new TaskAssignedEvent(this.id, assigneeId, this.assigneeId, userId));
  }

  /**
   * Event handler: Task was assigned
   */
  onTaskAssignedEvent(event: TaskAssignedEvent) {
    this.assigneeId = event.assigneeId;
    this.updatedAt = new Date();
    this.version++;
  }

  /**
   * Command: Delete (soft delete) a task
   */
  deleteTask(userId: string) {
    if (this.isDeleted) {
      throw new Error('Task is already deleted');
    }

    this.apply(new TaskDeletedEvent(this.id, userId));
  }

  /**
   * Event handler: Task was deleted
   */
  onTaskDeletedEvent(event: TaskDeletedEvent) {
    this.isDeleted = true;
    this.updatedAt = new Date();
    this.version++;
  }
}
