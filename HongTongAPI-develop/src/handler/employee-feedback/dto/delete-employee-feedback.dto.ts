import { ToggleEmployeeFeedBackPublicStateParamsDto } from './update-employee-feedback.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class DeleteEmployeeFeedbackParamsDto extends ToggleEmployeeFeedBackPublicStateParamsDto {}

export class DeleteEmployeeFeedbackDto {
  @ApiProperty({
    description: '종사자 의견청취작성 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '종사자 의견청취 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  employeeFeedBackUUID: string;
}
