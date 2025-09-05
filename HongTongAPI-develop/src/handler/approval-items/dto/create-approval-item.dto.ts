import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from '../../documents/dto/update-document.dto';
import { ApprovalItemDocument } from '../schemas/approval-item.schema';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';

export class CreateApprovalItemDto {
  @ApiProperty({
    description: `결재 라인 정렬 순서`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  sequenceNo: number;
  @ApiProperty({
    description: `결재 라인 직책`,
    required: true,
    nullable: false,
  })
  @IsString()
  approvalItemPosition: string;
  @ApiProperty({
    description: `근로자 대표 여부`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  workersRepresentationStatus: boolean;
  @ApiProperty({
    description: `user uuid`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  userUUID: string;
  @ApiProperty({
    description: `결재 라인 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  approvalLineUUID?: string;

  constructor(params?: {
    sequenceNo: number;
    approvalItemPosition: string;
    workersRepresentationStatus: boolean;
    userUUID: string;
    approvalLineUUID?: string;
  }) {
    if (params) {
      this.sequenceNo = params.sequenceNo;
      this.approvalItemPosition = params.approvalItemPosition;
      this.workersRepresentationStatus = params.workersRepresentationStatus;
      this.userUUID = params.userUUID;
      this.approvalLineUUID = params.approvalLineUUID;
    }
  }
}

export class CreateApprovalItemWithLineDto extends OmitType(
  CreateApprovalItemDto,
  ['approvalLineUUID'],
) {}

export class CreateApprovalItemDocumentDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<ApprovalItemDocument> {
  @ApiProperty({
    description: '세팅한 결제라인 아이템 엔티티의 uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '세팅한 결제라인 아이템 엔티티의 소유자 User.uuid',
    required: true,
    nullable: false,
  })
  ownerUUID: string;
  @ApiProperty({
    description: `결재 라인 정렬 순서`,
    required: true,
    nullable: false,
  })
  sequenceNo: number;
  @ApiProperty({
    description: `결재 유저 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `결재 여부`,
    required: true,
    nullable: false,
  })
  approvalState: boolean;
  @ApiProperty({
    description: `결재 라인 직책`,
    required: true,
    nullable: false,
  })
  approvalItemPosition: string;
  @ApiProperty({
    description: `근로자 대표 여부`,
    required: true,
    nullable: false,
  })
  workersRepresentationStatus: boolean;
  @ApiProperty({
    description: `결제자 Profile UUID(User.Profile.uuid)`,
    required: true,
    nullable: false,
  })
  profileUUID: string;
  @ApiProperty({
    description: `결제자 서명 파일 url`,
    required: true,
    nullable: false,
  })
  signImageURL: string;

  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      uuid: string;
      ownerUUID: string;
      sequenceNo: number;
      name: string;
      approvalState: boolean;
      approvalItemPosition: string;
      workersRepresentationStatus: boolean;
      profileUUID: string;
      signImageURL: string;
    },
  ) {
    super(props);
    if (props) {
      this.uuid = props.uuid;
      this.ownerUUID = props.ownerUUID;
      this.sequenceNo = props.sequenceNo;
      this.name = props.name;
      this.approvalState = props.approvalState;
      this.approvalItemPosition = props.approvalItemPosition;
      this.workersRepresentationStatus = props.workersRepresentationStatus;
      this.profileUUID = props.profileUUID;
      this.signImageURL = props.signImageURL;
    }
  }
}
