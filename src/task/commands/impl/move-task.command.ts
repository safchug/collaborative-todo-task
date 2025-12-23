export class MoveTaskCommand {
  constructor(
    public readonly taskId: string,
    public readonly targetColumnId: string,
    public readonly targetPosition: number,
    public readonly userId: string,
  ) {}
}
