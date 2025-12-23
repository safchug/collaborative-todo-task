import { TaskPriority, TaskStatus } from '../../entities/task.entity';

export class TaskUpdatedEvent {
  constructor(
    public readonly taskId: string,
    public readonly userId: string,
    public readonly changes: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      assigneeId?: string;
      tags?: string[];
      dueDate?: Date;
    },
  ) {}
}
