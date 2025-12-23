import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { DeleteTaskCommand } from '../impl/delete-task.command';
import { TaskAggregate } from '../../aggregates/task.aggregate';
import { TaskRepositoryService } from '../../repositories/task-repository.service';

@CommandHandler(DeleteTaskCommand)
export class DeleteTaskHandler implements ICommandHandler<DeleteTaskCommand> {
  constructor(
    private readonly publisher: EventPublisher,
    private readonly taskRepository: TaskRepositoryService,
  ) {}

  async execute(command: DeleteTaskCommand): Promise<void> {
    const task = await this.taskRepository.findById(command.taskId);

    if (!task) {
      throw new Error(`Task with ID ${command.taskId} not found`);
    }

    const taskAggregate = this.publisher.mergeObjectContext(task);

    taskAggregate.deleteTask(command.userId);

    taskAggregate.commit();
  }
}
