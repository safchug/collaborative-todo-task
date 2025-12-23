import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetTasksByBoardQuery } from '../impl/get-tasks-by-board.query';
import { TaskRepositoryService } from '../../repositories/task-repository.service';
import { TaskEntity } from '../../entities/task.entity';

@QueryHandler(GetTasksByBoardQuery)
export class GetTasksByBoardHandler implements IQueryHandler<GetTasksByBoardQuery> {
  constructor(private readonly taskRepository: TaskRepositoryService) {}

  async execute(query: GetTasksByBoardQuery): Promise<TaskEntity[]> {
    const tasks = await this.taskRepository.findByBoardId(query.boardId);

    return tasks.map((task) => this.mapToEntity(task));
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
