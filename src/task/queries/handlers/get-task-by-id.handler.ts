import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetTaskByIdQuery } from '../impl/get-task-by-id.query';
import { TaskRepositoryService } from '../../repositories/task-repository.service';
import { TaskEntity } from '../../entities/task.entity';

@QueryHandler(GetTaskByIdQuery)
export class GetTaskByIdHandler implements IQueryHandler<GetTaskByIdQuery> {
  constructor(private readonly taskRepository: TaskRepositoryService) {}

  async execute(query: GetTaskByIdQuery): Promise<TaskEntity | null> {
    const task = await this.taskRepository.findById(query.taskId);

    if (!task || task.isDeleted) {
      return null;
    }

    return this.mapToEntity(task);
  }

  private mapToEntity(task: any): TaskEntity {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      boardId: task.boardId,
      columnId: task.columnId,
      assigneeId: task.assigneeId,
      createdBy: task.createdBy,
      tags: task.tags,
      dueDate: task.dueDate,
      position: task.position,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      version: task.version,
    };
  }
}
