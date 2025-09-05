import { ApiProperty } from '@nestjs/swagger';
import { HealthStatusEnum } from '../enums/health-status-enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

export class StatusBaseResponse {
  @ApiProperty({
    description: `점검내용 작성자 이름(백오피스 계정 이름)`,
    required: true,
    nullable: false,
  })
  authorName: string;
  @ApiProperty({
    description: `서버 상태 설명 내용.(점검중이면 점검내용 등)`,
    required: false,
    nullable: true,
  })
  description: string | null;
  @ApiProperty({
    description: `점검인지 아니면 현장통 시스템 일반 공지인지 여부. 일반공지 일 때 true 이며 default 는 true.
    그리고 이 값이 true 일 때 healthStatus 는 null 이다.`,
    required: true,
    nullable: false,
  })
  isNormalAnnouncement: boolean;
  @ApiProperty({
    description: `서버 작업 완료 여부(정상운영중: ${HealthStatusEnum.OperatingNormally} 인 경우 새로 작업 등록시 닫힌다)`,
    required: true,
    nullable: false,
  })
  isClosed: boolean;
  @ApiProperty({
    description: `서버 상태${lineBreakFromMD}${generateGFMTable(
      [['key', 'description']].concat(
        getKenAndValueArrayFromEnum(HealthStatusEnum),
      ),
    )}`,
    required: false,
    nullable: true,
    enum: HealthStatusEnum,
  })
  healthStatus: HealthStatusEnum | null;
  @ApiProperty({
    description: '핫픽스, 정기 점검등 작업 시작 시간',
    required: false,
    nullable: false,
    format: 'date-time',
  })
  issuedAt: Date | null;
  @ApiProperty({
    description: '핫픽스, 정기 점검등 작업 종료 시간',
    required: false,
    nullable: false,
    format: 'date-time',
  })
  closedAt: Date | null;
  @ApiProperty({
    description: '핫픽스, 정기 점검등 작업 종료 얘정 시간',
    required: false,
    nullable: false,
    format: 'date-time',
  })
  estimatedCompletionTime: Date | null;
  @ApiProperty({
    description: `루트 상태 UUID.(점검(${HealthStatusEnum.InMaintenanceMode})이나 핫픽스(${HealthStatusEnum.ApplyingHotfix}) 연장 상태가 아니면 null)`,
    required: false,
    nullable: false,
  })
  parentStatusUUID: string | null;
}
export class SystemStatusBaseResponse extends StatusBaseResponse {
  @ApiProperty({
    description: `루트 상태(점검(${HealthStatusEnum.InMaintenanceMode})이나 핫픽스(${HealthStatusEnum.ApplyingHotfix}) 연장 상태가 아니면 null)`,
    required: false,
    nullable: true,
    type: () => SystemStatusBaseResponse,
  })
  parentStatus: SystemStatusBaseResponse | null;
  @ApiProperty({
    description: `자식 상태 리스트(점검(${HealthStatusEnum.InMaintenanceMode})이나 핫픽스(${HealthStatusEnum.ApplyingHotfix}) 상태가 류투 성태이고 연장이 있으면 존재)`,
    type: () => [SystemStatusBaseResponse],
    required: false,
    nullable: true,
  })
  childStatusHistoryList: SystemStatusBaseResponse[] | null;
}
export class CreateStatusResponse {
  @ApiProperty({
    description: 'Status',
    required: true,
    nullable: false,
    type: () => StatusBaseResponse,
  })
  status: StatusBaseResponse;
}
export class StatusesResponse {
  @ApiProperty({
    description: 'Status 리스트',
    required: true,
    nullable: false,
    type: () => [StatusBaseResponse],
  })
  statuses: StatusBaseResponse[];
}
export class SystemStatusesResponse {
  @ApiProperty({
    description: 'Status 리스트',
    required: true,
    nullable: false,
    type: () => [SystemStatusBaseResponse],
  })
  statuses: SystemStatusBaseResponse[];
}
export class StatusesWithCountResponse extends StatusesResponse {
  @ApiProperty({
    description: '총 갯수',
    required: true,
    nullable: false,
  })
  totalCount: number;
}
export class SystemStatusesWithCountResponse extends SystemStatusesResponse {
  @ApiProperty({
    description: '총 갯수',
    required: true,
    nullable: false,
  })
  totalCount: number;
}
