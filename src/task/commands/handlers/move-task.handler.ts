import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { MoveTaskCommand } from '../impl/move-task.command';
import { TaskAggregate } from '../../aggregates/task.aggregate';
import { TaskRepositoryService } from '../../repositories/task-repository.service';

@CommandHandler(MoveTaskCommand)
export class MoveTaskHandler implements ICommandHandler<MoveTaskCommand> {
  constructor(
    private readonly publisher: EventPublisher,
    private readonly taskRepository: TaskRepositoryService,
  ) {}

  async execute(command: MoveTaskCommand): Promise<void> {
    const task = await this.taskRepository.findById(command.taskId);

    if (!task) {
      throw new Error(`Task with ID ${command.taskId} not found`);
    }

    const taskAggregate = this.publisher.mergeObjectContext(task);

    taskAggregate.moveTask(command.targetColumnId, command.targetPosition, command.userId);

    taskAggregate.commit();
  }
}
