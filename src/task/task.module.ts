import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TaskController } from './task.controller';
import { TaskRepositoryService } from './repositories/task-repository.service';
import { CommandHandlers } from './commands/handlers';
import { EventHandlers } from './events/handlers';
import { QueryHandlers } from './queries/handlers';
import { EventStoreModule } from '../event-store/event-store.module';
import { MessageBrokerModule } from '../message-broker/message-broker.module';

@Module({
  imports: [CqrsModule, EventStoreModule, MessageBrokerModule],
  controllers: [TaskController],
  providers: [TaskRepositoryService, ...CommandHandlers, ...EventHandlers, ...QueryHandlers],
  exports: [TaskRepositoryService],
})
export class TaskModule {}
