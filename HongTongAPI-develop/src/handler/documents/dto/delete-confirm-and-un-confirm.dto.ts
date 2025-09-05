import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId } from 'class-validator';
import { RiskAssessmentDocumentDocument } from '../schemas/risk-assessment-document.schema';
import { SafetyEducationDocument } from '../../safety-educations/schemas/safety-education.schema';
import { DocumentsService } from '../documents.service';

export class DeleteConfirmAndUnConfirmDto {
  @ApiProperty({
    description:
      '삭제될 확인자, 미확인자 목록 대상 문서의(RiskAssessment, tbm, safetyEducation,...) _id(ObjectID)',
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description:
      '삭제될 확인자, 미확인자 목록 대상 문서의(RiskAssessment, tbm, safetyEducation,...) 도큐먼트',
    required: true,
    nullable: false,
  })
  document: RiskAssessmentDocumentDocument | SafetyEducationDocument;
  @ApiProperty({
    description: '문서 서비스 인스턴스',
    required: true,
    nullable: false,
  })
  documentsService: DocumentsService;
  constructor(props?: {
    documentId: string;
    document: RiskAssessmentDocumentDocument | SafetyEducationDocument;
    documentsService: DocumentsService;
  }) {
    if (props) {
      this.documentId = props.documentId;
      this.document = props.document;
      this.documentsService = props.documentsService;
    }
  }
}
