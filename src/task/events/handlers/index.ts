import { TaskCreatedHandler } from './task-created.handler';
import { TaskUpdatedHandler } from './task-updated.handler';
import { TaskMovedHandler } from './task-moved.handler';
import { TaskAssignedHandler } from './task-assigned.handler';
import { TaskDeletedHandler } from './task-deleted.handler';

export const EventHandlers = [
  TaskCreatedHandler,
  TaskUpdatedHandler,
  TaskMovedHandler,
  TaskAssignedHandler,
  TaskDeletedHandler,
];
