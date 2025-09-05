import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { AllResourceType } from '../../../types/message-resource-type';
import { FcmService } from '../../emergency-sirens/fcm.service';
import { ConfigService } from '@nestjs/config';
import { FindApprovalLineDto } from '../../approval-lines/dto/find-approval-line.dto';
import { ApprovalLinesService } from '../../approval-lines/approval-lines.service';
import { UsersService } from '../../users/users.service';
import {
  HongTongAttendanceEntity,
  HongTongAttendanceInfoEntity,
} from '../../../base/hongTongBaseEntity';
import { OrganizationQuotaEnum } from '../../organization-quota/enums/organization-quota.enum';
import { TongPlaceAttendance } from '../../tong-place-attendances/entities/tong-place-attendance.entity';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';

export type NotifyDocumentBasePropsType = {
  document: any;
  resourceType: AllResourceType;
  fcmService: FcmService;
  configService: ConfigService;
};
export type NotifyDocumentsBasePropsType = Omit<
  NotifyDocumentBasePropsType,
  'document'
>;
export class NotifyDocumentBaseDto {
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 toJSON() 혹은 Json 객체`,
    required: true,
    nullable: false,
  })
  document: any;
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 종류.${lineBreakFromMD}
        일반적으로 DocumentSchema.getCollectionName() 으로 하되${lineBreakFromMD}
        RemoFcmDataBaseDto 규칙과 프론트와 약속에 따라 정하도록 한다.`,
    required: true,
    nullable: false,
  })
  resourceType: AllResourceType;
  @ApiProperty({
    description: `FCM 관련 작업 수행에 사용될 FCMService 인스턴스`,
    required: true,
    nullable: false,
  })
  fcmService: FcmService;
  @ApiProperty({
    description: `FCM 관련 작업 수행에 사용될 ConfigService 인스턴스`,
    required: true,
    nullable: false,
  })
  configService: ConfigService;
  constructor(props?: NotifyDocumentBasePropsType) {
    if (props) {
      this.document = props.document;
      this.resourceType = props.resourceType;
      this.fcmService = props.fcmService;
      this.configService = props.configService;
    }
  }
}
export class NotifyDocumentToApproversDTO extends NotifyDocumentBaseDto {
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 결제라인 검색용 파라미터 DTO`,
    required: true,
    nullable: false,
  })
  findApprovalLineDto: FindApprovalLineDto;
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 결제라인 검색에 사용될 ApprovalLinesService 인스턴스`,
    required: true,
    nullable: false,
  })
  approvalLinesService: ApprovalLinesService;
  constructor(
    props?: NotifyDocumentBasePropsType & {
      findApprovalLineDto: FindApprovalLineDto;
      approvalLinesService: ApprovalLinesService;
    },
  ) {
    super(props);
    if (props) {
      this.findApprovalLineDto = props.findApprovalLineDto;
      this.approvalLinesService = props.approvalLinesService;
    }
  }
}
export class NotifyDocumentToUnConfirmUsersDTO extends NotifyDocumentBaseDto {
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 미확인자 리스트 Document 혹은 Json Object`,
    required: true,
    nullable: false,
  })
  unConfirmUserList: any;
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 미확인자 리스트 유저의 토큰 조회에 사용될 UsersService 인스턴스`,
    required: true,
    nullable: false,
  })
  usersService: UsersService;

  constructor(
    props?: NotifyDocumentBasePropsType & {
      unConfirmUserList: any;
      usersService: UsersService;
    },
  ) {
    super(props);
    if (props) {
      this.unConfirmUserList = props.unConfirmUserList;
      this.usersService = props.usersService;
    }
  }
}
export class NotifyDocumentsToUUnConfirmUsersDTO {
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 toJSON() 혹은 Json 객체 Array 이다.${lineBreakFromMD}
    주의할 점은 document 의 종류는 resourceType 과 일치하는 한가지여야 한다.`,
    required: true,
    nullable: false,
  })
  documents: Array<any>;
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 종류.${lineBreakFromMD}
        일반적으로 DocumentSchema.getCollectionName() 으로 하되${lineBreakFromMD}
        RemoFcmDataBaseDto 규칙과 프론트와 약속에 따라 정하도록 한다.`,
    required: true,
    nullable: false,
  })
  resourceType: AllResourceType;
  @ApiProperty({
    description: `FCM 관련 작업 수행에 사용될 FCMService 인스턴스`,
    required: true,
    nullable: false,
  })
  fcmService: FcmService;
  @ApiProperty({
    description: `FCM 관련 작업 수행에 사용될 ConfigService 인스턴스`,
    required: true,
    nullable: false,
  })
  configService: ConfigService;
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 확인알림 전송할 대상 조직을 나타내며${lineBreakFromMD}
    대상자들의 해당 조직 출근 정보 담고 있는 Map 객체${lineBreakFromMD}
    해당 데이터가 없으면 메시지 전송하지 않는다.`,
    required: false,
    nullable: false,
  })
  orgResourceMap?: Map<
    string,
    {
      updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
      updatedAttendance: HongTongAttendanceEntity[];
    }
  >;
  @ApiProperty({
    description: `orgResourceMap 데이터가 어떤 조직리소스 데이터인지 나타내는 조직 Class.${lineBreakFromMD}
    단 인스턴스가 아니라 Class 이다.`,
    required: true,
    nullable: false,
  })
  organizationResource: OrganizationQuotaEnum;

  constructor(props?: {
    orgResourceMap: Map<
      string,
      {
        updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
        updatedAttendance: HongTongAttendanceEntity[];
      }
    >;
    organizationResource: OrganizationQuotaEnum;
    configService: ConfigService<Record<string, unknown>, false>;
    fcmService: FcmService;
    documents: any;
    resourceType: AllResourceType;
  }) {
    if (props) {
      this.documents = props.documents;
      this.resourceType = props.resourceType;
      this.fcmService = props.fcmService;
      this.configService = props.configService;
      this.orgResourceMap = props.orgResourceMap;
      this.organizationResource = props.organizationResource;
    }
  }
}
export class NotifyDocumentsToUUnConfirmSpecificResourceUsersDto {
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 toJSON() 혹은 Json 객체 Array 이다.${lineBreakFromMD}
    주의할 점은 document 의 종류는 resourceType 과 일치하는 한가지여야 한다.`,
    required: true,
    nullable: false,
  })
  documents: Array<any>;
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 종류.${lineBreakFromMD}
        일반적으로 DocumentSchema.getCollectionName() 으로 하되${lineBreakFromMD}
        RemoFcmDataBaseDto 규칙과 프론트와 약속에 따라 정하도록 한다.`,
    required: true,
    nullable: false,
  })
  resourceType: AllResourceType;
  @ApiProperty({
    description: `FCM 관련 작업 수행에 사용될 FCMService 인스턴스`,
    required: true,
    nullable: false,
  })
  fcmService: FcmService;
  @ApiProperty({
    description: `FCM 관련 작업 수행에 사용될 ConfigService 인스턴스`,
    required: true,
    nullable: false,
  })
  configService: ConfigService;
  @ApiProperty({
    description: `위험성평가,TBM,안전교육 등 문서의 확인알림 전송할 대상들의 현장 출근 데이터.`,
    required: false,
    nullable: false,
  })
  tongPlaceAttendances?: TongPlaceAttendance[];

  @ApiProperty({
    description: `orgResourceMap 데이터가 중에 처리하길 원하는 출근 회사 타입.`,
    required: true,
    nullable: false,
  })
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;

  constructor(props?: {
    tongPlaceAttendances: TongPlaceAttendance[];
    affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
    configService: ConfigService<Record<string, unknown>, false>;
    fcmService: FcmService;
    documents: any;
    resourceType: AllResourceType;
  }) {
    if (props) {
      this.documents = props.documents;
      this.resourceType = props.resourceType;
      this.fcmService = props.fcmService;
      this.configService = props.configService;
      this.tongPlaceAttendances = props.tongPlaceAttendances;
      this.affiliatedCompanyType = props.affiliatedCompanyType;
    }
  }
}
