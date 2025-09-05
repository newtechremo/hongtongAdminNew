import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsString } from 'class-validator';

export class RemoveUserDto {
  constructor(params?: { userUUID: string; phone: string }) {
    if (params) {
      this.userUUID = params.userUUID;
      this.phone = params.phone;
    }
  }
  @ApiProperty({
    description: `user uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `user phone`,
    required: false,
    nullable: true,
  })
  @IsString()
  phone: string;
}
