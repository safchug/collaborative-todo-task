export class TaskAssignedEvent {
  constructor(
    public readonly taskId: string,
    public readonly assigneeId: string,
    public readonly previousAssigneeId: string | undefined,
    public readonly userId: string,
  ) {}
}
