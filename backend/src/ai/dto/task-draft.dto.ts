import { IsString, MaxLength, MinLength } from 'class-validator'

export class TaskDraftDto {
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  description!: string
}
