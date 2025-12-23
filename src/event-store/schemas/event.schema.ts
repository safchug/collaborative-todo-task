import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true, collection: 'events' })
export class Event extends Document {
  @Prop({ required: true })
  aggregateId: string;

  @Prop({ required: true })
  aggregateType: string;

  @Prop({ required: true })
  eventType: string;

  @Prop({ required: true, type: Object })
  payload: Record<string, any>;

  @Prop({ required: true })
  version: number;

  @Prop({ required: true })
  userId: string;

  @Prop({ type: Object })
  metadata?: Record<string, any>;
}

export const EventSchema = SchemaFactory.createForClass(Event);

// Create compound index for efficient querying
EventSchema.index({ aggregateId: 1, version: 1 }, { unique: true });
EventSchema.index({ aggregateType: 1, createdAt: -1 });
