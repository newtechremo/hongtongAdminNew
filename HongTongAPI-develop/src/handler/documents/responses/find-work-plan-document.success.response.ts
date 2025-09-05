import { WorkPlanDocumentBaseResponse } from './create-work-plan-document.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class FindAllWorkPlanDocumentSuccessResponse {
  @ApiProperty({
    description: '작업계획서 리스트',
    required: true,
    nullable: false,
    type: () => [WorkPlanDocumentBaseResponse],
  })
  documents: WorkPlanDocumentBaseResponse[];
  @ApiProperty({
    description: '작업계획서 갯수',
    required: true,
    nullable: false,
  })
  totalCount: number;
}
export class GetWorkPlanGuideDataSuccessResponse {}
