import { CreateTaskHandler } from './create-task.handler';
import { UpdateTaskHandler } from './update-task.handler';
import { MoveTaskHandler } from './move-task.handler';
import { DeleteTaskHandler } from './delete-task.handler';
import { AssignTaskHandler } from './assign-task.handler';

export const CommandHandlers = [
  CreateTaskHandler,
  UpdateTaskHandler,
  MoveTaskHandler,
  DeleteTaskHandler,
  AssignTaskHandler,
];
