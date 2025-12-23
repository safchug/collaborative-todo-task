import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { AssignTaskCommand } from '../impl/assign-task.command';
import { TaskAggregate } from '../../aggregates/task.aggregate';
import { TaskRepositoryService } from '../../repositories/task-repository.service';

@CommandHandler(AssignTaskCommand)
export class AssignTaskHandler implements ICommandHandler<AssignTaskCommand> {
  constructor(
    private readonly publisher: EventPublisher,
    private readonly taskRepository: TaskRepositoryService,
  ) {}

  async execute(command: AssignTaskCommand): Promise<void> {
    const task = await this.taskRepository.findById(command.taskId);

    if (!task) {
      throw new Error(`Task with ID ${command.taskId} not found`);
    }

    const taskAggregate = this.publisher.mergeObjectContext(task);

    taskAggregate.assignTask(command.assigneeId, command.userId);

    taskAggregate.commit();
  }
}
