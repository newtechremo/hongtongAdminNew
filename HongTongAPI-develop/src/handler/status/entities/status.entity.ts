import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Relation,
} from 'typeorm';

import { ApiProperty } from '@nestjs/swagger';
import { HealthStatusEnum } from '../enums/health-status-enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { NullableJsonTransformer } from '../../../base/typeorm-transformer';
import { STATUS_DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';

export type StatusFileType = {
  name: string;
  srcURL: string;
  distURL: string;
};
export type StatusFilesType = Array<StatusFileType>;
@Entity()
export class Status extends RemoBaseParanoidEntity {
  @ApiProperty({
    description: `점검내용 작성자 이름(백오피스 계정 이름)`,
    required: true,
    nullable: false,
  })
  @Column({
    nullable: false,
  })
  authorName: string;
  @ApiProperty({
    description: `제목. optional`,
    required: false,
    nullable: true,
  })
  @Column({
    nullable: true,
  })
  title?: string | null;
  @ApiProperty({
    description: `서버 상태 설명 내용.(점검중이면 점검내용 등)`,
    required: false,
    nullable: true,
  })
  @Column({
    type: 'varchar',
    length: STATUS_DESCRIPTION_LENGTH_CONSTANT,
    nullable: true,
  })
  description: string | null;
  @ApiProperty({
    description: `점검인지 아니면 현장통 시스템 일반 공지인지 여부. 일반공지 일 때 true 이며 default 는 true.
    그리고 이 값이 true 일 때 healthStatus 는 null 이다.`,
    required: true,
    nullable: false,
  })
  @Column({
    nullable: false,
    default: true,
  })
  isNormalAnnouncement: boolean;
  @ApiProperty({
    description: `서버 작업 완료 여부(정상운영중: ${HealthStatusEnum.OperatingNormally} 인 경우 새로 작업 등록시 닫힌다)`,
    required: true,
    nullable: false,
  })
  @Column({
    nullable: false,
    default: false,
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
  })
  @Column({
    nullable: true,
  })
  healthStatus: HealthStatusEnum | null;
  @ApiProperty({
    description: '핫픽스, 정기 점검등 작업 시작 시간',
    required: false,
    nullable: false,
    format: 'date-time',
  })
  @Index({ unique: false })
  @Column({ type: 'timestamp', precision: 6, nullable: true })
  issuedAt: Date | null;
  @ApiProperty({
    description: '핫픽스, 정기 점검등 작업 종료 시간',
    required: false,
    nullable: false,
    format: 'date-time',
  })
  @Index({ unique: false })
  @Column({ type: 'timestamp', precision: 6, nullable: true })
  closedAt: Date | null;
  @ApiProperty({
    description: '핫픽스, 정기 점검등 작업 종료 얘정 시간',
    required: false,
    nullable: false,
    format: 'date-time',
  })
  @Column({ type: 'timestamp', precision: 6, nullable: true })
  estimatedCompletionTime: Date | null;
  @ApiProperty({
    description: '현장통 일반공지 일 때 파일 업로드',
    required: false,
    nullable: true,
  })
  @Column({
    nullable: true,
    type: 'simple-json',
    transformer: new NullableJsonTransformer<StatusFilesType>(),
  })
  files: StatusFilesType | string | string[] | null;
  @ApiProperty({
    description: `루트 상태 UUID.(점검(${HealthStatusEnum.InMaintenanceMode})이나 핫픽스(${HealthStatusEnum.ApplyingHotfix}) 연장 상태가 아니면 null)`,
    required: false,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: true })
  parentStatusUUID: string | null;

  // relation

  @ApiProperty({
    description: `루트 상태(점검(${HealthStatusEnum.InMaintenanceMode})이나 핫픽스(${HealthStatusEnum.ApplyingHotfix}) 연장 상태가 아니면 null)`,
    required: false,
    nullable: true,
    type: () => Status,
  })
  @ManyToOne(() => Status, (status) => status.childStatusHistoryList, {
    nullable: true,
  })
  @JoinColumn({ name: 'parentStatusUUID', referencedColumnName: 'uuid' })
  parentStatus: Relation<Status> | null;
  @ApiProperty({
    description: `자식 상태 리스트(점검(${HealthStatusEnum.InMaintenanceMode})이나 핫픽스(${HealthStatusEnum.ApplyingHotfix}) 상태가 류투 성태이고 연장이 있으면 존재)`,
    type: () => [Status],
    required: false,
    nullable: true,
  })
  @OneToMany(() => Status, (status) => status.parentStatus, { nullable: true })
  childStatusHistoryList: Relation<Status[]> | null;
}
