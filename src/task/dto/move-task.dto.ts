import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class MoveTaskDto {
  @IsString()
  @IsNotEmpty()
  targetColumnId: string;

  @IsNumber()
  targetPosition: number;
}
