import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import {
  HongTongAttendanceEntity,
  HongTongAttendanceInfoEntity,
} from '../../../base/hongTongBaseEntity';
import { RiskAssessmentDocumentDocument } from '../schemas/risk-assessment-document.schema';
import {
  FindAttendancesForSafetyEducationInitConfirmListDto,
  FindContractorTongPlaceAttendanceForInitConfirmListDto,
  FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto,
  FindTongPlaceAttendanceForInitConfirmListDto,
} from '../../attendances/dto/find-attendance-for-init-confirm-list.dto';
import { AttendancesService } from '../../attendances/attendances.service';
import { DocumentsService } from '../documents.service';
import { SafetyEducationDocument } from '../../safety-educations/schemas/safety-education.schema';

export class InitConfirmListWithAttendanceHistoryDto {
  @ApiProperty({
    description: `확인,미확인 리스트 초기화 작업 진행할 위험성평가,TBM, 안전교육 문서
    위험성평가&TBM 문서의 경우는 동일하게 만드나 안전교육문서의 경우는 전달시 내부적으로 별도로 처리된다..`,
    required: true,
    nullable: false,
  })
  document: RiskAssessmentDocumentDocument | SafetyEducationDocument;
  @ApiProperty({
    description:
      '확인,미확인 리스트 초기화 작업 진행할 위험성평가,TBM, 안전교육 문서의 대상 현장',
    required: true,
    nullable: false,
  })
  tongPlace: TongPlace;
  @ApiProperty({
    description: `확인,미확인 리스트 초기화 작업 진행할 위험성평가,TBM, 안전교육 문서의 대상 현장의 출근자 정보리스트${lineBreakFromMD}
      현장 타임존 기준 00:00:000 ~ 23:59:59:999 까지 출근한 사람(퇴근자도 포함)${lineBreakFromMD}
      예를 들어서 서울이면 서울시간을 UTC 0 로 변경한 15:00:000 ~ 14:59:59:999 까지 출근한사람.`,
    required: true,
    nullable: false,
  })
  attendances: Array<HongTongAttendanceEntity>;
  @ApiProperty({
    description: `확인,미확인 리스트 초기화 작업 진행할 위험성평가,TBM, 안전교육 문서의 대상 현장의 출근자 출근 정보리스트${lineBreakFromMD}
      현장 타임존 기준 00:00:000 ~ 23:59:59:999 까지 출근한 사람(퇴근자도 포함)${lineBreakFromMD}
      예를 들어서 서울이면 서울시간을 UTC 0 로 변경한 15:00:000 ~ 14:59:59:999 까지 출근한사람.`,
    required: true,
    nullable: false,
  })
  attendanceInfos: Array<HongTongAttendanceInfoEntity>;
  constructor(params?: {
    document: RiskAssessmentDocumentDocument | SafetyEducationDocument;
    tongPlace: TongPlace;
    attendances: Array<HongTongAttendanceEntity>;
    attendanceInfos: Array<HongTongAttendanceInfoEntity>;
  }) {
    if (params) {
      this.document = params.document;
      this.tongPlace = params.tongPlace;
      this.attendances = params.attendances;
      this.attendanceInfos = params.attendanceInfos;
    }
  }
}

export class CallInitConfirmAndUnConfirmListWithAttendanceHistoryBaseDto {
  @ApiProperty({
    description: `확인,미확인 리스트 초기화 작업 진행에 사용될 출근 데이터(조직별 파라미터 다름)
    시공사는 FindContractorTongPlaceAttendanceForInitConfirmListDto
    협력사는 FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto
    현장은 FindTongPlaceAttendanceForInitConfirmListDto
    
    ***안전교육은*** 특별히 FindAttendancesForSafetyEducationInitConfirmListDto
    
    로 전달하도록한다. 인스턴스 타입에 따라 동작이 다르다.
    
    안전교육만 파라미터가 따로 나눠지는 이유는 안전교육은 시공사만 만들 수 있으며 시공사,협력사 따로 확인하는게 아니라 현장에 모두를 대상으로 한다.`,
    required: true,
    nullable: false,
  })
  findAttendanceForInitConfirmListDto:
    | FindTongPlaceAttendanceForInitConfirmListDto
    | FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto
    | FindContractorTongPlaceAttendanceForInitConfirmListDto
    | FindAttendancesForSafetyEducationInitConfirmListDto;
  @ApiProperty({
    description: `AttendancesService 인스턴스.`,
    required: true,
    nullable: false,
  })
  attendancesService: AttendancesService;
  @ApiProperty({
    description: `DocumentsService 인스턴스.`,
    required: true,
    nullable: false,
  })
  documentsService: DocumentsService;
  @ApiProperty({
    description: `확인, 미확인 리스트 초기화 진행될 대상 문서 인스턴스.`,
    required: true,
    nullable: false,
  })
  document: RiskAssessmentDocumentDocument | SafetyEducationDocument;
  @ApiProperty({
    description: `확인, 미확인 리스트 초기화 진행될 대상 문서 TongPlace.`,
    required: true,
    nullable: false,
  })
  tongPlaceEntity: TongPlace;
  @ApiProperty({
    description: `협력사 UUID. findAttendanceForInitConfirmListDto 가
     FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto 의 인스턴스일 때 세팅하도록 한다.`,
    required: false,
    nullable: false,
  })
  partnerCompanyUUID?: string;
  constructor(params?: {
    findAttendanceForInitConfirmListDto:
      | FindTongPlaceAttendanceForInitConfirmListDto
      | FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto
      | FindContractorTongPlaceAttendanceForInitConfirmListDto
      | FindAttendancesForSafetyEducationInitConfirmListDto;
    attendancesService: AttendancesService;
    documentsService: DocumentsService;
    tongPlaceEntity: TongPlace;
    partnerCompanyUUID?: string;
  }) {
    if (params) {
      this.findAttendanceForInitConfirmListDto =
        params.findAttendanceForInitConfirmListDto;
      this.attendancesService = params.attendancesService;
      this.documentsService = params.documentsService;
      this.tongPlaceEntity = params.tongPlaceEntity;
      if (params.partnerCompanyUUID)
        this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto extends CallInitConfirmAndUnConfirmListWithAttendanceHistoryBaseDto {
  @ApiProperty({
    description: `확인, 미확인 리스트 초기화 진행될 대상 문서(위험성평가, TBM) 인스턴스.`,
    required: true,
    nullable: false,
  })
  document: RiskAssessmentDocumentDocument;
  constructor(params?: {
    findAttendanceForInitConfirmListDto:
      | FindTongPlaceAttendanceForInitConfirmListDto
      | FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto
      | FindContractorTongPlaceAttendanceForInitConfirmListDto
      | FindAttendancesForSafetyEducationInitConfirmListDto;
    attendancesService: AttendancesService;
    documentsService: DocumentsService;
    tongPlaceEntity: TongPlace;
    document: RiskAssessmentDocumentDocument;
    partnerCompanyUUID?: string;
  }) {
    super(params);
    if (params) {
      this.document = params.document;
    }
  }
}
export class CallInitSafetyEducationConfirmAndUnConfirmListWithAttendanceHistoryDto extends CallInitConfirmAndUnConfirmListWithAttendanceHistoryBaseDto {
  @ApiProperty({
    description: `확인, 미확인 리스트 초기화 진행될 대상 안전교육 인스턴스.`,
    required: true,
    nullable: false,
  })
  document: SafetyEducationDocument;
  constructor(params?: {
    findAttendanceForInitConfirmListDto:
      | FindTongPlaceAttendanceForInitConfirmListDto
      | FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto
      | FindContractorTongPlaceAttendanceForInitConfirmListDto
      | FindAttendancesForSafetyEducationInitConfirmListDto;
    attendancesService: AttendancesService;
    documentsService: DocumentsService;
    tongPlaceEntity: TongPlace;
    document: SafetyEducationDocument;
    partnerCompanyUUID?: string;
  }) {
    super(params);
    if (params) {
      this.document = params.document;
    }
  }
}
