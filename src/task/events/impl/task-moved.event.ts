export class TaskMovedEvent {
  constructor(
    public readonly taskId: string,
    public readonly sourceColumnId: string,
    public readonly targetColumnId: string,
    public readonly targetPosition: number,
    public readonly userId: string,
  ) {}
}
