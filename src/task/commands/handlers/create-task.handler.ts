import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { CreateTaskCommand } from '../impl/create-task.command';
import { TaskAggregate } from '../../aggregates/task.aggregate';
import { v4 as uuidv4 } from 'uuid';

@CommandHandler(CreateTaskCommand)
export class CreateTaskHandler implements ICommandHandler<CreateTaskCommand> {
  constructor(private readonly publisher: EventPublisher) {}

  async execute(command: CreateTaskCommand): Promise<string> {
    const taskId = uuidv4();

    const task = this.publisher.mergeObjectContext(new TaskAggregate(taskId));

    task.createTask(
      command.title,
      command.boardId,
      command.columnId,
      command.userId,
      command.description,
      command.priority,
      command.assigneeId,
      command.tags || [],
      command.dueDate,
      command.position || 0,
    );

    task.commit();

    return taskId;
  }
}
