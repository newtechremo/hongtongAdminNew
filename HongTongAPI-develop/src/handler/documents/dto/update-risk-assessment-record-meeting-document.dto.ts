import { BadRequestException } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, plainToInstance, Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  isJSON,
  IsMongoId,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import { CreateApprovalLineDocumentDto } from '../../approval-lines/dto/create-approval-line.dto';
import { ApprovalLine } from '../../approval-lines/entities/approval-line.entity';
import { CreateContractorDocumentDto } from '../../contractors/dto/create-contractor.dto';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { DefaultFilePropsType } from '../../files/schemas/default-file.schema';
import { CreatePartnerCompanyDocumentDto } from '../../partner-companies/dto/create-partner-company.dto';
import { PartnerCompanyDocument } from '../../partner-companies/schemas/partner-company.schema';
import { CreateTongPlaceDocumentDto } from '../../tong-places/dto/create-tong-place.dto';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import { RiskAssessmentMeetingRecordDocument } from '../schemas/risk-assessment-meeting-record.schema';
import { CreateDefaultFileDto } from './create-default-file.dto';
import {
  CreateContractorDocumentParamsDto,
  CreatePartnerCompanyDocumentParamsDto,
} from './create-document.dto';
import { CreateNoteItemMongoDto } from './create-optional-information.dto';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';

export class UpdateContractorRiskAssessmentRecordMeetingDocumentParamsDto extends CreateContractorDocumentParamsDto {
  @ApiProperty({
    description: `위험성평가 회의록 document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentRecordMeetingDocumentId: string;

  constructor(
    props?: { contractorUUID: string } & {
      riskAssessmentRecordMeetingDocumentId: string;
    },
  ) {
    super(props);
    if (props) {
      this.riskAssessmentRecordMeetingDocumentId =
        props.riskAssessmentRecordMeetingDocumentId;
    }
  }
}
export class UpdatePartnerCompanyRiskAssessmentRecordMeetingDocumentParamsDto extends CreatePartnerCompanyDocumentParamsDto {
  @ApiProperty({
    description: `위험성평가 회의록 document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentRecordMeetingDocumentId: string;

  constructor(
    props?: { partnerCompanyUUID: string } & {
      riskAssessmentRecordMeetingDocumentId: string;
    },
  ) {
    super(props);
    if (props) {
      this.riskAssessmentRecordMeetingDocumentId =
        props.riskAssessmentRecordMeetingDocumentId;
    }
  }
}
export class AddFileToRiskAssessmentRecordMeetingDocumentDto {
  @ApiProperty({
    description: `위험성평가 회의록 document id`,
    required: true,
    nullable: false,
  })
  riskAssessmentRecordMeetingDocumentId: string;
  filePropsType: DefaultFilePropsType;
  constructor(props?: {
    riskAssessmentRecordMeetingDocumentId: string;
    filePropsType: DefaultFilePropsType;
  }) {
    if (props) {
      this.riskAssessmentRecordMeetingDocumentId =
        props.riskAssessmentRecordMeetingDocumentId;
      this.filePropsType = props.filePropsType;
    }
  }
}
export class AddNoteToRiskAssessmentRecordMeetingDocumentBodyDto {
  @ApiProperty({
    description: '미팅 Note.',
    required: true,
    nullable: false,
    type: CreateNoteItemMongoDto,
  })
  @Type(() => CreateNoteItemMongoDto)
  @ValidateNested()
  note: CreateNoteItemMongoDto;
}
export class AddNoteToRiskAssessmentRecordMeetingDocumentDto {
  @ApiProperty({
    description: `위험성평가 회의록 document id`,
    required: true,
    nullable: false,
  })
  riskAssessmentRecordMeetingDocumentId: string;
  note: CreateNoteItemMongoDto;
  constructor(props?: {
    riskAssessmentRecordMeetingDocumentId: string;
    note: CreateNoteItemMongoDto;
  }) {
    if (props) {
      this.riskAssessmentRecordMeetingDocumentId =
        props.riskAssessmentRecordMeetingDocumentId;
      this.note = props.note;
    }
  }
}
export class RemoveRiskAssessmentRecordMeetingDocumentFileQueryDto {
  @ApiProperty({
    description: `제거할 파일 의 _id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  fileId: string;
  @ApiProperty({
    description: `제거될 파일 url.`,
    required: true,
    nullable: false,
  })
  @IsUrl()
  url: string;
  constructor(props: { fileId: string; url: string }) {
    if (props) {
      this.fileId = props.fileId;
      this.url = props.url;
    }
  }
}
export class RemoveRiskAssessmentRecordMeetingDocumentAttachmentQueryDto {
  @ApiProperty({
    description: `제거할 attachment 의 _id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  fileId: string;
  @ApiProperty({
    description: `제거될 attachment url.`,
    required: true,
    nullable: false,
  })
  @IsString()
  url: string;
  constructor(props: { fileId: string; url: string }) {
    if (props) {
      this.fileId = props.fileId;
      this.url = props.url;
    }
  }
}
export class RemoveNoteToRiskAssessmentRecordMeetingDocumentQueryDto {
  @ApiProperty({
    description: `위험성평가 회의록 비고 id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  noteId: string;
  constructor(props?: { noteId: string }) {
    if (props) {
      this.noteId = props.noteId;
    }
  }
}
export class RemoveNoteToRiskAssessmentRecordMeetingDocumentDto {
  @ApiProperty({
    description: `위험성평가 회의록 document id`,
    required: true,
    nullable: false,
  })
  riskAssessmentRecordMeetingDocumentId: string;
  noteId: string;
  constructor(props?: {
    riskAssessmentRecordMeetingDocumentId: string;
    noteId: string;
  }) {
    if (props) {
      this.riskAssessmentRecordMeetingDocumentId =
        props.riskAssessmentRecordMeetingDocumentId;
      this.noteId = props.noteId;
    }
  }
}
export class RemoveRiskAssessmentRecordMeetingDocumentFileDto {
  riskAssessmentRecordMeetingDocumentId: string;
  fileId: string;
  url: string;
  constructor(props?: {
    riskAssessmentRecordMeetingDocumentId: string;
    fileId: string;
    url: string;
  }) {
    if (props) {
      this.riskAssessmentRecordMeetingDocumentId =
        props.riskAssessmentRecordMeetingDocumentId;
      this.fileId = props.fileId;
      this.url = props.url;
    }
  }
}
export class UpdateRiskAssessmentRecordMeetingDocumentBodyDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<RiskAssessmentMeetingRecordDocument> {
  @ApiProperty({ description: '작성자 이름', required: true, nullable: false })
  authorName: string;
  @ApiProperty({
    description: '작성자 직책 직종',
    required: false,
    nullable: true,
  })
  jobTitle?: string;
  @ApiProperty({
    description: '문서 작성된 현장. JSON String 으로 보내도록 한다.',
    required: true,
    nullable: false,
    type: () => CreateTongPlaceDocumentDto,
  })
  @Transform(({ key, value }) => {
    if (!isJSON(value)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid ${key}. tongPlace must be a json string`,
      });
    }
    return plainToInstance(CreateTongPlaceDocumentDto, JSON.parse(value));
  })
  tongPlace: CreateTongPlaceDocumentDto;
  @ApiProperty({
    description: '문서 작성된 시공사.JSON String 으로 보내도록 한다.',
    required: false,
    nullable: true,
    type: () => CreateContractorDocumentDto,
  })
  @Transform(({ key, value }) => {
    if (!value) return;
    if (!isJSON(value)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid ${key}. contractor must be a json string`,
      });
    }
    return plainToInstance(CreateContractorDocumentDto, JSON.parse(value));
  })
  contractor?: CreateContractorDocumentDto;

  @ApiProperty({
    description: '문서 결제 라인.JSON String 으로 보내도록 한다.',
    required: true,
    nullable: false,
    type: () => CreateApprovalLineDocumentDto,
  })
  @Transform(({ key, value }) => {
    if (!isJSON(value)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid ${key}. approvalLine must be a json string`,
      });
    }
    return plainToInstance(CreateApprovalLineDocumentDto, JSON.parse(value));
  })
  approvalLine: CreateApprovalLineDocumentDto;
  @ApiProperty({
    description: '문서 작성된 협력사.JSON String 으로 보내도록 한다.',
    required: false,
    nullable: true,
    type: () => CreatePartnerCompanyDocumentDto,
  })
  @Transform(({ key, value }) => {
    if (!value) return;
    if (!isJSON(value)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid ${key}. partnerCompany must be a json string`,
      });
    }
    return plainToInstance(CreatePartnerCompanyDocumentDto, JSON.parse(value));
  })
  partnerCompany?: CreatePartnerCompanyDocumentDto;
  @ApiProperty({
    description: '미팅 장소 이름.',
    required: true,
    nullable: false,
  })
  meetingPlaceName: string;
  @ApiProperty({
    description: '미팅 내용.',
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: '미팅 시간.',
    required: true,
    nullable: false,
  })
  meetingDay: Date | string;
  @ApiProperty({
    description: '미팅 대상의 TimeZone.',
    required: false,
    nullable: true,
  })
  timeZone?: TIME_ZONE;
  @ApiProperty({
    description: '미팅 Notes.',
    required: false,
    nullable: false,
    type: [CreateNoteItemMongoDto],
  })
  @IsOptional()
  @Type(() => CreateNoteItemMongoDto)
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH)
  @ValidateNested({ each: true })
  notes?: CreateNoteItemMongoDto[];
  @ApiProperty({
    description: '미팅 Files',
    required: false,
    nullable: false,
    type: () => [CreateDefaultFileDto],
  })
  @IsOptional()
  @Type(() => CreateDefaultFileDto)
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH)
  @ValidateNested({ each: true })
  files?: CreateDefaultFileDto[];
  @ApiProperty({
    description: `위험성평가 회의록에 추가할 파일 리스트`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  add_files?: string[];

  @ApiProperty({
    description: '미팅 첨부파일',
    required: false,
    nullable: false,
    type: () => [CreateDefaultFileDto],
  })
  @IsOptional()
  @Type(() => CreateDefaultFileDto)
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(DOCUMENT_ATTACHMENT_MAX_LENGTH)
  @ValidateNested({ each: true })
  attachments?: CreateDefaultFileDto[];
  @ApiProperty({
    description: `위험성평가 회의록에 추가할 첨부파일 리스트`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  additionalAttachments?: string[];
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      authorName: string;
      jobTitle?: string;
      tongPlace: TongPlaceDocument;
      contractor: ContractorDocument;
      approvalLine: ApprovalLine;
      partnerCompany: PartnerCompanyDocument;
      meetingPlaceName: string;
      description: string;
      meetingDay: Date | string;
      timeZone?: TIME_ZONE;
      notes?: CreateNoteItemMongoDto[];
      files?: CreateDefaultFileDto[];
      add_files?: string[];
      attachments?: CreateDefaultFileDto[];
      additionalAttachments?: string[];
    },
  ) {
    super(props);
    if (props) {
      if (props.add_files) this.add_files = props.add_files;
      if (props.additionalAttachments)
        this.additionalAttachments = props.additionalAttachments;
    }
  }
}
export class AddFileToRiskAssessmentRecordMeetingDocumentBodyDto {
  @ApiProperty({
    description: `위험성평가 회의록에 추가할 파일 리스트`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  files?: string[];
}
export class AddAttachmentToRiskAssessmentRecordMeetingDocumentBodyDto {
  @ApiProperty({
    description: `위험성평가 회의록에 추가할 첨부파일 리스트`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  attachments?: string[];
}
