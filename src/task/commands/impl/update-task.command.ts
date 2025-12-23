import { TaskPriority, TaskStatus } from '../../entities/task.entity';

export class UpdateTaskCommand {
  constructor(
    public readonly taskId: string,
    public readonly userId: string,
    public readonly title?: string,
    public readonly description?: string,
    public readonly status?: TaskStatus,
    public readonly priority?: TaskPriority,
    public readonly assigneeId?: string,
    public readonly tags?: string[],
    public readonly dueDate?: Date,
  ) {}
}
