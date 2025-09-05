import { IsUUID } from 'class-validator';

export class DeleteStatusDto {
  @IsUUID(4)
  statusUUID: string;
}
