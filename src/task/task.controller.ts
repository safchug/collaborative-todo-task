import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { MoveTaskDto } from './dto/move-task.dto';
import { CreateTaskCommand } from './commands/impl/create-task.command';
import { UpdateTaskCommand } from './commands/impl/update-task.command';
import { MoveTaskCommand } from './commands/impl/move-task.command';
import { DeleteTaskCommand } from './commands/impl/delete-task.command';
import { AssignTaskCommand } from './commands/impl/assign-task.command';
import { GetTaskByIdQuery } from './queries/impl/get-task-by-id.query';
import { GetTasksByBoardQuery } from './queries/impl/get-tasks-by-board.query';
import { TaskPriority } from './entities/task.entity';

@Controller('tasks')
export class TaskController {
  constructor(private readonly commandBus: CommandBus, private readonly queryBus: QueryBus) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createTask(@Body() dto: CreateTaskDto) {
    const taskId = await this.commandBus.execute(
      new CreateTaskCommand(
        dto.title,
        dto.boardId,
        dto.columnId,
        'current-user-id', // TODO: Get from JWT token
        dto.description,
        dto.priority || TaskPriority.MEDIUM,
        dto.assigneeId,
        dto.tags,
        dto.dueDate ? new Date(dto.dueDate) : undefined,
        dto.position,
      ),
    );

    return {
      message: 'Task created successfully',
      taskId,
    };
  }

  @Get(':id')
  async getTask(@Param('id') id: string) {
    const task = await this.queryBus.execute(new GetTaskByIdQuery(id));

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return task;
  }

  @Get('board/:boardId')
  async getTasksByBoard(@Param('boardId') boardId: string) {
    const tasks = await this.queryBus.execute(new GetTasksByBoardQuery(boardId));

    return {
      boardId,
      tasks,
      count: tasks.length,
    };
  }

  @Put(':id')
  async updateTask(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    await this.commandBus.execute(
      new UpdateTaskCommand(
        id,
        'current-user-id', // TODO: Get from JWT token
        dto.title,
        dto.description,
        dto.status,
        dto.priority,
        dto.assigneeId,
        dto.tags,
        dto.dueDate ? new Date(dto.dueDate) : undefined,
      ),
    );

    return {
      message: 'Task updated successfully',
      taskId: id,
    };
  }

  @Put(':id/move')
  async moveTask(@Param('id') id: string, @Body() dto: MoveTaskDto) {
    await this.commandBus.execute(
      new MoveTaskCommand(
        id,
        dto.targetColumnId,
        dto.targetPosition,
        'current-user-id', // TODO: Get from JWT token
      ),
    );

    return {
      message: 'Task moved successfully',
      taskId: id,
    };
  }

  @Put(':id/assign/:userId')
  async assignTask(@Param('id') id: string, @Param('userId') userId: string) {
    await this.commandBus.execute(
      new AssignTaskCommand(
        id,
        userId,
        'current-user-id', // TODO: Get from JWT token
      ),
    );

    return {
      message: 'Task assigned successfully',
      taskId: id,
      assigneeId: userId,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTask(@Param('id') id: string) {
    await this.commandBus.execute(
      new DeleteTaskCommand(id, 'current-user-id'), // TODO: Get from JWT token
    );
  }

  @Get('health/check')
  healthCheck() {
    return {
      status: 'ok',
      service: 'task-service',
      timestamp: new Date().toISOString(),
    };
  }
}
