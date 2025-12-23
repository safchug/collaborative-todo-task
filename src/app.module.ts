import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { MongooseModule } from '@nestjs/mongoose';
import { TaskModule } from './task/task.module';
import { EventStoreModule } from './event-store/event-store.module';
import { MessageBrokerModule } from './message-broker/message-broker.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/task-event-store'),
    CqrsModule,
    EventStoreModule,
    MessageBrokerModule,
    TaskModule,
  ],
})
export class AppModule {}
