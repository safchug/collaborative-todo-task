import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';

@Injectable()
export class MessageBrokerService implements OnModuleInit, OnModuleDestroy {
  private connection: any;
  private channel: any;
  private readonly exchangeName = 'task_events';

  async onModuleInit() {
    await this.connect();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect() {
    try {
      const rabbitMQUri = process.env.RABBITMQ_URI || 'amqp://localhost:5672';
      this.connection = await amqp.connect(rabbitMQUri);
      this.channel = await this.connection.createChannel();

      // Declare exchange for task events
      await this.channel.assertExchange(this.exchangeName, 'topic', {
        durable: true,
      });

      console.log('✅ Connected to RabbitMQ');
    } catch (error) {
      console.error('❌ Failed to connect to RabbitMQ:', error.message);
      console.log('📝 Service will continue without message broker');
    }
  }

  private async disconnect() {
    if (this.channel) {
      await this.channel.close();
    }
    if (this.connection) {
      await this.connection.close();
    }
  }

  /**
   * Publish an event to the message broker
   */
  async publishEvent(eventType: string, payload: any): Promise<void> {
    if (!this.channel) {
      console.warn('⚠️  Message broker not available, event not published:', eventType);
      return;
    }

    try {
      const routingKey = `task.${eventType.toLowerCase()}`;
      const message = JSON.stringify({
        eventType,
        payload,
        timestamp: new Date().toISOString(),
      });

      this.channel.publish(this.exchangeName, routingKey, Buffer.from(message), {
        persistent: true,
      });

      console.log(`📤 Published event: ${eventType}`);
    } catch (error) {
      console.error('❌ Failed to publish event:', error.message);
    }
  }

  /**
   * Subscribe to specific event types
   */
  async subscribeToEvents(
    eventTypes: string[],
    callback: (eventType: string, payload: any) => void,
  ): Promise<void> {
    if (!this.channel) {
      console.warn('⚠️  Message broker not available, cannot subscribe');
      return;
    }

    try {
      // Create a queue for this subscriber
      const { queue } = await this.channel.assertQueue('', {
        exclusive: true,
        autoDelete: true,
      });

      // Bind queue to exchange with routing keys
      for (const eventType of eventTypes) {
        const routingKey = `task.${eventType.toLowerCase()}`;
        await this.channel.bindQueue(queue, this.exchangeName, routingKey);
      }

      // Consume messages
      this.channel.consume(
        queue,
        (msg) => {
          if (msg) {
            const content = JSON.parse(msg.content.toString());
            callback(content.eventType, content.payload);
            this.channel.ack(msg);
          }
        },
        { noAck: false },
      );

      console.log('📥 Subscribed to events:', eventTypes);
    } catch (error) {
      console.error('❌ Failed to subscribe to events:', error.message);
    }
  }
}
