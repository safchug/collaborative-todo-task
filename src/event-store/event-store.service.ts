import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event } from './schemas/event.schema';

export interface StoredEvent {
  aggregateId: string;
  aggregateType: string;
  eventType: string;
  payload: any;
  version: number;
  userId: string;
  metadata?: any;
}

@Injectable()
export class EventStoreService {
  constructor(@InjectModel(Event.name) private eventModel: Model<Event>) {}

  /**
   * Store a new event in the event store
   */
  async saveEvent(event: StoredEvent): Promise<Event> {
    const createdEvent = new this.eventModel(event);
    return createdEvent.save();
  }

  /**
   * Store multiple events in a transaction
   */
  async saveEvents(events: StoredEvent[]): Promise<Event[]> {
    return this.eventModel.insertMany(events);
  }

  /**
   * Get all events for a specific aggregate
   */
  async getEventsByAggregateId(aggregateId: string): Promise<Event[]> {
    return this.eventModel.find({ aggregateId }).sort({ version: 1 }).exec();
  }

  /**
   * Get events for a specific aggregate type
   */
  async getEventsByAggregateType(aggregateType: string, limit = 100): Promise<Event[]> {
    return this.eventModel.find({ aggregateType }).sort({ createdAt: -1 }).limit(limit).exec();
  }

  /**
   * Get all events after a specific version
   */
  async getEventsAfterVersion(aggregateId: string, version: number): Promise<Event[]> {
    return this.eventModel
      .find({ aggregateId, version: { $gt: version } })
      .sort({ version: 1 })
      .exec();
  }

  /**
   * Get the latest version for an aggregate
   */
  async getLatestVersion(aggregateId: string): Promise<number> {
    const latestEvent = await this.eventModel.findOne({ aggregateId }).sort({ version: -1 }).exec();

    return latestEvent ? latestEvent.version : 0;
  }

  /**
   * Replay all events for an aggregate to rebuild state
   */
  async replayEvents(aggregateId: string): Promise<Event[]> {
    return this.getEventsByAggregateId(aggregateId);
  }

  /**
   * Get events within a date range
   */
  async getEventsByDateRange(startDate: Date, endDate: Date): Promise<Event[]> {
    return this.eventModel
      .find({
        createdAt: {
          $gte: startDate,
          $lte: endDate,
        },
      })
      .sort({ createdAt: 1 })
      .exec();
  }
}
