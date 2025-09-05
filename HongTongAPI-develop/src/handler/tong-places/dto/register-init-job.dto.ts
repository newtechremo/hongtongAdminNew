import { InitializationTypeEnum } from '../../scehdule-queue/initialization.processor';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsIn, IsUUID } from 'class-validator';

export class RegisterInitJobParamsDto {
  @ApiProperty({
    description: '작업 종류',
    required: true,
    nullable: false,
    enum: InitializationTypeEnum,
  })
  @IsEnum(InitializationTypeEnum)
  jobType: keyof typeof InitializationTypeEnum;
  @ApiProperty({
    description:
      '등록할 작업 대상 리소스 UUID(Contractor 면 Contractor.uuid TongPlace 면 TongPlace.uuid)',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  resourceUUID: string;
  constructor(params?: {
    jobType: keyof typeof InitializationTypeEnum;
    resourceUUID: string;
  }) {
    if (params) {
      this.jobType = params.jobType;
      this.resourceUUID = params.resourceUUID;
    }
  }
}
