import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import { Column, Entity, Generated, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { generateLink } from '../../../utils/MarkDownUtils';

@Entity()
export class NationalHoliday extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @ApiProperty({
    description: `해당 휴일의 일자 시작 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  @PrimaryColumn({ type: 'timestamp', nullable: false })
  holyDayUTC0: Date;
  @ApiProperty({
    description: `PK. ${generateLink(
      '언어코드',
      'https://ko.wikipedia.org/wiki/ISO_639-1_%EC%BD%94%EB%93%9C_%EB%AA%A9%EB%A1%9D',
    )}-${generateLink(
      '국가코드',
      'https://localizely.com/iso-3166-1-alpha-2-list/',
    )} 로 이루어진 MobilePhoneLocale.`,
    required: true,
    nullable: false,
  })
  @PrimaryColumn({ type: 'varchar', nullable: false })
  nationalCode: string;
  @ApiProperty({
    description: `해당 국가의 ${generateLink(
      'TimeZone',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )} 반영된 해당 휴일의 일자 시작 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  @PrimaryColumn({
    type: 'varchar',
    nullable: false,
    length: NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT,
  })
  name: string;
  @ApiProperty({
    description: 'Unique id',
    required: true,
    nullable: false,
  })
  @Column({ unique: true })
  @Generated('uuid')
  uuid: string;
  @ApiProperty({
    description: `해당 국가의 ${generateLink(
      'TimeZone',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )} 반영된 해당 휴일의 일자 시작 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'timestamp', nullable: false })
  holyDayLocalUTC0: Date;
  @ApiProperty({
    description: `휴일에 반영된 ${generateLink(
      'TimeZone',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )}`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
  timeZoneLocale: TIME_ZONE;
  @ApiProperty({
    description: `해당국가 이름`,
    required: true,
    nullable: false,
  })
  @Column({
    type: 'varchar',
    nullable: false,
    length: NATIONAL_HOLIDAY_NAME_LENGTH_CONSTANT,
  })
  nationalName: string;
}
