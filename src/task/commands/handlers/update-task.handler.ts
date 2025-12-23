import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { UpdateTaskCommand } from '../impl/update-task.command';
import { TaskAggregate } from '../../aggregates/task.aggregate';
import { TaskRepositoryService } from '../../repositories/task-repository.service';

@CommandHandler(UpdateTaskCommand)
export class UpdateTaskHandler implements ICommandHandler<UpdateTaskCommand> {
  constructor(
    private readonly publisher: EventPublisher,
    private readonly taskRepository: TaskRepositoryService,
  ) {}

  async execute(command: UpdateTaskCommand): Promise<void> {
    // Load task aggregate from event store
    const task = await this.taskRepository.findById(command.taskId);

    if (!task) {
      throw new Error(`Task with ID ${command.taskId} not found`);
    }

    const taskAggregate = this.publisher.mergeObjectContext(task);

    taskAggregate.updateTask(
      command.userId,
      command.title,
      command.description,
      command.status,
      command.priority,
      command.assigneeId,
      command.tags,
      command.dueDate,
    );

    taskAggregate.commit();
  }
}
