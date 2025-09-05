import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import {
  RiskType,
  RiskTypeEnum,
  RiskTypeForSwaggerEnum,
} from '../enum/risk-type.enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { User } from '../../users/entities/user.entity';
import { PermissionProfileAndAttendanceInfoType } from '../../documents/schemas/review-item.schema';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { File } from '../../files/entities/file.entity';

@Entity()
export class EmployeeFeedback extends RemoBaseParanoidEntity {
  @ApiProperty({
    description:
      '종사자 의견청취 공개 여부. true 면 Public, false 면 NonPublic',
    required: true,
    nullable: false,
  })
  @Column({ default: false, nullable: false })
  isPublic: boolean;
  @ApiProperty({
    description: `종사자 의견청취 처리 전, 후 상태. true 면 처리 전, false 면 처리 후${lineBreakFromMD}
      현재 종사자 처리가 처리 후가 되려면 다른 종사자 의견청취의 처리전 종사자 의견청취로 세팅도 같이 되어야 한다.(beforeFeedBackUUID)
      또한 현재 종사자 의견청취의 afterFeedBackUUID 또한 세팅 되어야한다.`,
    required: true,
    nullable: false,
  })
  @Column({ default: true, nullable: false })
  isProcessing: boolean;
  @ApiProperty({
    description: `종사자 의견청취 내용. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @Column({
    default: '',
    length: EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT,
  })
  content: string;

  @ApiProperty({
    description: `종사자 의견청취 위치 텍스트. ${EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @Column({
    default: '',
    length: EMPLOYEE_FEEDBACK_DESCRIPTION_LENGTH_CONSTANT,
  })
  place: string;

  @ApiProperty({
    description: `종사자 의견청취 위험 형태${lineBreakFromMD}
    0 ~ 10 까지의 상수이며 의미는 아래와 같다.${lineBreakFromMD}
    
    ${generateGFMTable([
      ['설명', '값'],
      ...getKenAndValueArrayFromEnum(RiskTypeForSwaggerEnum),
    ])}`,
    required: true,
    nullable: false,
    enum: RiskTypeEnum,
  })
  @Column({
    default: RiskTypeEnum.OTHERS,
    nullable: false,
  })
  riskType: RiskType;

  @ApiProperty({
    description: `작성자 권한 프로필 UUID.${lineBreakFromMD}
    ContractorPermissionProfile, PartnerCompanyPermissionProfile, TongPlacePermissionProfile 중 하나의 UUID${lineBreakFromMD}
    permissionProfileType 에 따라 구분하도록 한다.${lineBreakFromMD}
    검색시에는 종사자 의견청취 검색 -> 검색결과에서 permissionProfileUUID 를 타입별로 분리해서 각 PermissionProfile 에 대해서 조회 후 결과 병합하여 사용한다.`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `작성자 권한 프로필 의 종류(현장,협력사,시공사).${lineBreakFromMD}
    ContractorPermissionProfile, PartnerCompanyPermissionProfile, TongPlacePermissionProfile 중 하나${lineBreakFromMD}
    permissionProfileUUID 에 세팅된 프로필 uuid 가 어떤 권한 프로필인지 나타내는 값.${lineBreakFromMD}
    검색시에는 종사자 의견청취 검색 -> 검색결과에서 permissionProfileUUID 를 타입별로 분리해서 각 PermissionProfile 에 대해서 조회 후 결과 병합하여 사용한다.`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  permissionProfileType: PermissionProfileAndAttendanceInfoType;

  // relations
  @ApiProperty({
    description: `작성자 user.UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  authorUUID: string;
  @ApiProperty({
    description: `작성 현장 UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `작성 시공사 UUID`,
    required: true,
    nullable: true,
  })
  @Column({ type: 'uuid', nullable: true })
  contractorUUID: string | null;
  @ApiProperty({
    description: `작성 협력사 UUID`,
    required: true,
    nullable: true,
  })
  @Column({ type: 'uuid', nullable: true })
  partnerCompanyUUID: string | null;
  @ApiProperty({
    description: `처리 전 종사자 의견 청취 UUID. 세팅이 되어있으면 해당 종사자 의견청취는 처리 후 종사자 의견청취임.`,
    required: true,
    nullable: true,
  })
  @Column({ type: 'uuid', nullable: true })
  beforeFeedBackUUID: string | null;
  @ApiProperty({
    description: `처리 후 종사자 의견 청취 UUID. 세팅이 되어있으면 해당 종사자 의견청취는 처리 전 종사자 의견청취임.`,
    required: true,
    nullable: true,
  })
  @Column({ type: 'uuid', nullable: true })
  afterFeedBackUUID: string | null;
  @ApiProperty({
    description: '작성자. User',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'authorUUID' })
  author: User | (User & string) | string;
  @ApiProperty({
    description: '작성된 현장. TongPlace',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace | (TongPlace & string) | string;
  @ApiProperty({
    description: '작성된 시공사. Contractor',
    required: true,
    nullable: true,
    type: () => Contractor,
  })
  @ManyToOne(() => Contractor)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Contractor | (Contractor & string) | string | null;
  @ApiProperty({
    description: '작성된 협력사. PartnerCompany',
    required: true,
    nullable: true,
    type: () => PartnerCompany,
  })
  @ManyToOne(() => PartnerCompany)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  partnerCompany: PartnerCompany | (PartnerCompany & string) | string | null;

  @ApiProperty({
    description:
      '처리전 종사자 의견청취. 세팅이 되어있으면 처리 후 종사자 의견청취임. EmployeeFeedback',
    required: true,
    nullable: true,
    type: () => EmployeeFeedback,
  })
  @OneToOne(() => EmployeeFeedback)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'beforeFeedBackUUID' })
  beforeFeedBack: EmployeeFeedback | null;
  @ApiProperty({
    description:
      '처리후 종사자 의견청취. 세팅이 되어있으면 처리 전 종사자 의견청취임. EmployeeFeedback',
    required: true,
    nullable: true,
    type: () => EmployeeFeedback,
  })
  @OneToOne(() => EmployeeFeedback)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'afterFeedBackUUID' })
  afterFeedBack: EmployeeFeedback | null;
  @ApiProperty({
    description: '이미지 파일리스트',
    required: true,
    nullable: false,
    type: () => [File],
  })
  @OneToMany(() => File, (file) => file.employeeFeedBack)
  images: File[];
}
