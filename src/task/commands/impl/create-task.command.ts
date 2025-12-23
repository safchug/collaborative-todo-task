import { TaskPriority } from '../../entities/task.entity';

export class CreateTaskCommand {
  constructor(
    public readonly title: string,
    public readonly boardId: string,
    public readonly columnId: string,
    public readonly userId: string,
    public readonly description?: string,
    public readonly priority?: TaskPriority,
    public readonly assigneeId?: string,
    public readonly tags?: string[],
    public readonly dueDate?: Date,
    public readonly position?: number,
  ) {}
}
