import { IsString, Matches, MaxLength, MinLength } from 'class-validator'

export class VillainDraftDto {
  @IsString()
  @Matches(/\S/)
  @MinLength(10)
  @MaxLength(600)
  description: string
}
