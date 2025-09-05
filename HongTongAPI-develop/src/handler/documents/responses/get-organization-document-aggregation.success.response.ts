import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class GetOrganizationDocumentAggregationCountResponse {
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 uuid${lineBreakFromMD}
    - 시공사 모드: 시공사 UUID
    - 협력사 모드: 협력사 UUID
    - 단독현장 모드: 현장 UUID`,
    required: true,
    nullable: false,
  })
  _id: string;
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 이름${lineBreakFromMD}`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 작업중 문서 갯수.${lineBreakFromMD}
    작업시작시간 <= 조회시점 시간 <= 작업종료시간.`,
    required: true,
    nullable: false,
  })
  operatingCount: number;
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 미결제 문서 갯수.${lineBreakFromMD}`,
    required: true,
    nullable: false,
  })
  notApprovedCount: number;
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 대기중 문서 갯수.${lineBreakFromMD}
    조회시점 시간 < 작업시작시간.`,
    required: true,
    nullable: false,
  })
  waitingCount: number;
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 작업종료 문서 갯수.${lineBreakFromMD}
    조회시점 시간 > 작업종료시간.`,
    required: true,
    nullable: false,
  })
  operatingEndCount: number;
}

export class GetOrganizationTBMDocumentAggregationCountResponse {
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 uuid${lineBreakFromMD}
    - 시공사 모드: 시공사 UUID
    - 협력사 모드: 협력사 UUID
    - 단독현장 모드: 현장 UUID`,
    required: true,
    nullable: false,
  })
  _id: string;
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 이름${lineBreakFromMD}`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `각 조직 미결제 총 문서 갯수.${lineBreakFromMD}`,
    required: true,
    nullable: false,
  })
  notApprovedCount: number;
  @ApiProperty({
    description: `총 작성 문서 갯수.${lineBreakFromMD}`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}

export class GetOrganizationDocumentAggregationSuccessResponse {
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 문서 갯수 데이터.${lineBreakFromMD}
    - 시공사 모드: 시공사 문서 갯수.
    - 협력사 모드: 협력사 문서 갯수.
    - 단독현장 모드: 현장 문서 갯수.`,
    required: true,
    nullable: false,
    type: () => GetOrganizationDocumentAggregationCountResponse,
  })
  count: GetOrganizationDocumentAggregationCountResponse;
  @ApiProperty({
    description: `시공사 모드 조회(파라미터에 시공사 uuid 세팅된 경우)에만 포함되는${lineBreakFromMD}
    협력사들 문서 갯수 데이터 리스트(페이지네이션된).`,
    required: false,
    nullable: false,
    type: () => [GetOrganizationDocumentAggregationCountResponse],
  })
  partnerCompanyCountList?: GetOrganizationDocumentAggregationCountResponse[];
  @ApiProperty({
    description: `시공사 모드 조회(파라미터에 시공사 uuid 세팅된 경우)에만 포함되는${lineBreakFromMD}
    협력사 전체 리스트 갯수.`,
    required: false,
    nullable: false,
  })
  partnerCompanyTotalCount?: number;
}

export class GetOrganizationTBMDocumentAggregationSuccessResponse {
  @ApiProperty({
    description: `조회 방법에 따라 달라지는 각 조직 문서 갯수 데이터.${lineBreakFromMD}
    - 시공사 모드: 시공사 문서 갯수.
    - 협력사 모드: 협력사 문서 갯수.
    - 단독현장 모드: 현장 문서 갯수.`,
    required: true,
    nullable: false,
    type: () => GetOrganizationTBMDocumentAggregationCountResponse,
  })
  count: GetOrganizationTBMDocumentAggregationCountResponse;
  @ApiProperty({
    description: `시공사 모드 조회(파라미터에 시공사 uuid 세팅된 경우)에만 포함되는${lineBreakFromMD}
    협력사들 문서 갯수 데이터 리스트(페이지네이션된).`,
    required: false,
    nullable: false,
    type: () => [GetOrganizationTBMDocumentAggregationCountResponse],
  })
  partnerCompanyCountList?: GetOrganizationTBMDocumentAggregationCountResponse[];
  @ApiProperty({
    description: `시공사 모드 조회(파라미터에 시공사 uuid 세팅된 경우)에만 포함되는${lineBreakFromMD}
    협력사 전체 리스트 갯수.`,
    required: false,
    nullable: false,
  })
  partnerCompanyTotalCount?: number;
}
