export class AssignTaskCommand {
  constructor(
    public readonly taskId: string,
    public readonly assigneeId: string,
    public readonly userId: string,
  ) {}
}
