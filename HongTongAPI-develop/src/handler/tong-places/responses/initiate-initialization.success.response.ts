import { InitializationJobType } from '../../scehdule-queue/initialization.processor';
import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { TongPlaceDefaultSuccessResponse } from './tong-place.success.response';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';

export class InitiateInitializationSuccessBaseResponse {
  @ApiProperty({
    description:
      '등록된 초기화 작업 Id. 등록이 필요치 않은 경우(이미 등록되었거나 작업이 필요 없는 경우) null 일 수 있다.',
    required: true,
    nullable: true,
  })
  jobId: string | null;
  @ApiProperty({
    description: `작업이 등록되어서 실행중인지 여부.(true 면 실행중, false 면 미실행중)${lineBreakFromMD}
       작업등록시 이미 실행중인 작업이 존재하여 실패하여도 true 이다.`,
    required: true,
    nullable: false,
  })
  isActive: boolean;
}
export class InitiateInitializationTongPlaceSuccessBaseResponse extends InitiateInitializationSuccessBaseResponse {
  @ApiProperty({
    description: `작업 대상 현장. 작업 요청 시점의 현장으로 initializationState 화면에서 업데이트 해주도록 한다.`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
export class InitiateInitializationContractorSuccessBaseResponse extends InitiateInitializationSuccessBaseResponse {
  @ApiProperty({
    description: `작업 대상 시공사. 작업 요청 시점의 시공사로 initializationState 화면에서 업데이트 해주도록 한다.`,
    required: true,
    nullable: false,
  })
  contractor: ContractorDefaultSuccessResponse;
}
