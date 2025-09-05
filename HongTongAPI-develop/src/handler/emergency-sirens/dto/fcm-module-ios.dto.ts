import {
  ApnsConfig,
  ApnsFcmOptions,
  ApnsPayload,
  Aps,
  ApsAlert,
  CriticalSound,
} from 'firebase-admin/lib/messaging/messaging-api';
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class FCMApnsFCMOptions implements ApnsFcmOptions {
  /**
   * 메시지의 분석 데이터와 연관된 라벨입니다.
   */
  @ApiProperty({
    description: '메시지의 분석 데이터와 연관된 라벨입니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  analyticsLabel?: string;

  /**
   * 알림에 표시될 이미지의 URL입니다.
   */
  @ApiProperty({
    description: '알림에 표시될 이미지의 URL입니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}
export class FCMApsAlert implements ApsAlert {
  @ApiProperty({
    description:
      '알림의 제목입니다. Apple Watch는 이 문자열을 짧은 알림 인터페이스에서 표시합니다. 사용자가 빠르게 이해할 수 있는 문자열을 지정하세요.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: '알림의 목적을 설명하는 추가 정보입니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiProperty({
    description: '알림 메시지의 내용입니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  body?: string;

  @ApiProperty({
    description:
      '로컬라이즈된 메시지 문자열의 키입니다. body 키 대신 이 키를 사용하여 앱의 Localizable.strings 파일에서 메시지 텍스트를 검색합니다. 값은 strings 파일의 키 이름을 포함해야 합니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  locKey?: string;

  @ApiProperty({
    description:
      '메시지 텍스트의 변수에 대한 대체 값을 포함하는 문자열 배열입니다. loc-key로 지정된 문자열의 각 %@ 문자는 이 배열의 값으로 대체됩니다. 배열의 첫 번째 항목은 문자열의 첫 번째 %@ 문자를 대체하고, 두 번째 항목은 두 번째 %@ 문자를 대체하는 식입니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  locArgs?: string[];

  @ApiProperty({
    description:
      '로컬라이즈된 제목 문자열의 키입니다. 제목 키 대신 이 키를 지정하여 앱의 Localizable.strings 파일에서 제목을 검색합니다. 값은 strings 파일의 키 이름을 포함해야 합니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  titleLocKey?: string;

  @ApiProperty({
    description:
      '제목 문자열의 변수에 대한 대체 값을 포함하는 문자열 배열입니다. title-loc-key로 지정된 문자열의 각 %@ 문자는 이 배열의 값으로 대체됩니다. 배열의 첫 번째 항목은 문자열의 첫 번째 %@ 문자를 대체하고, 두 번째 항목은 두 번째 %@ 문자를 대체하는 식입니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  titleLocArgs?: string[];

  @ApiProperty({
    description:
      '로컬라이즈된 부제 문자열의 키입니다. 부제 키 대신 이 키를 사용하여 앱의 Localizable.strings 파일에서 부제를 검색합니다. 값은 strings 파일의 키 이름을 포함해야 합니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  subtitleLocKey?: string;

  @ApiProperty({
    description:
      '부제 문자열의 변수에 대한 대체 값을 포함하는 문자열 배열입니다. subtitle-loc-key로 지정된 문자열의 각 %@ 문자는 이 배열의 값으로 대체됩니다. 배열의 첫 번째 항목은 문자열의 첫 번째 %@ 문자를 대체하고, 두 번째 항목은 두 번째 %@ 문자를 대체하는 식입니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  subtitleLocArgs?: string[];

  @ApiProperty({ description: '알 수 없음', required: false, nullable: false })
  @IsOptional()
  @IsString()
  actionLocKey?: string;

  @ApiProperty({
    description:
      '표시할 시작 이미지 파일의 이름입니다. 사용자가 앱을 실행하기로 선택하면 지정된 이미지 또는 스토리보드 파일의 내용이 앱의 기본 시작 이미지 대신 표시됩니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  launchImage?: string;
}
export class FCMCriticalSound implements CriticalSound {
  @ApiProperty({
    description:
      '중요한 알림 플래그입니다. 중요한 알림을 활성화하려면 `true`로 설정하세요.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  critical?: boolean;

  @ApiProperty({
    description:
      '앱의 메인 번들 또는 앱의 컨테이너 디렉토리의 `Library/Sounds` 폴더에 있는 사운드 파일의 이름입니다. 시스템 사운드를 재생하려면 문자열 "default"를 지정하세요.',
    required: false,
    nullable: false,
  })
  @IsString()
  name: string;

  @ApiProperty({
    description:
      '중요한 알림 사운드의 볼륨입니다. 0.0 (무음)에서 1.0 (최대 볼륨) 사이의 값이어야 합니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.0)
  @Max(1.0)
  volume?: number;
}
export class FCMApnsAps implements Aps {
  @ApiProperty({
    description: `메시지에 포함될 알림. 이는 문자열이거나 FCMApnsAps 객체`,
    required: false,
    nullable: false,
    oneOf: [
      { type: 'string' },
      { type: 'object', $ref: getSchemaPath(FCMApsAlert) },
    ],
  })
  @IsOptional()
  alert?: string | FCMApsAlert;
  @ApiProperty({
    description: `메시지와 함께 표시될 배지입니다. 배지를 제거하려면 0으로 설정하세요. 지정하지 않으면 배지는 변경되지 않습니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsNumber()
  badge?: number;
  @ApiProperty({
    description: `메시지와 함께 재생될 음악. 이는 문자열이거나 FCMCriticalSound 객체`,
    required: false,
    nullable: false,
    oneOf: [
      { type: 'string' },
      { type: 'object', $ref: getSchemaPath(FCMCriticalSound) },
    ],
  })
  @IsOptional()
  sound?: string | FCMCriticalSound;
  @ApiProperty({
    description: '백그라운드 업데이트 알림을 구성할지 여부를 지정합니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  contentAvailable?: boolean;
  @ApiProperty({
    description:
      '클라이언트가 앱 확장을 통해 알림을 수정할 수 있도록 메시지에 `mutable-content` 속성을 설정할지 여부를 지정합니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  mutableContent?: boolean;
  @ApiProperty({
    description: '알림의 유형입니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  category?: string;
  @ApiProperty({
    description: '알림을 그룹화하기 위한 앱 고유의 식별자입니다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  threadId?: string;
  [customData: string]: any;
}
export class FCMApnsPayload implements ApnsPayload {
  @ApiProperty({
    description: `메시지에 포함될 aps 딕셔너리.`,
    required: false,
    nullable: false,
    type: () => FCMApnsAps,
  })
  @ValidateNested()
  aps: FCMApnsAps;
  [customData: string]: any;
}
export class FcmApnsConfig implements ApnsConfig {
  @ApiProperty({
    description: `Apple 푸시 알림 서비스에 정의된 HTTP 요청 헤더입니다. apns-expiration 및 apns-priority 등 지원되는 헤더는 ${generateLink(
      'APN 요청 헤더',
      'https://developer.apple.com/documentation/usernotifications/sending-notification-requests-to-apns',
    )}를 참고하세요.${lineBreakFromMD}
명시적으로 설정하지 않으면 백엔드는 apns-expiration에 30일의 기본값을 설정하고 apns-priority의 기본값은 10으로 설정합니다.${lineBreakFromMD}
"key": value 쌍 목록을 포함하는 객체입니다. 예: { "name": "wrench", "mass": "1.3kg", "count": "3" }`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsObject()
  headers?: {
    [key: string]: string;
  };
  @ApiProperty({
    description: `JSON 객체인 APN 페이로드(aps 사전 및 커스텀 페이로드 모두 포함) 페이로드 키 참조를 확인하세요.${lineBreakFromMD}
    있는 경우 FCMNotification.title 및 FCMNotification.body를 재정의합니다.`,
    required: false,
    nullable: false,
    type: () => FCMApnsPayload,
  })
  @IsOptional()
  @ValidateNested()
  payload?: FCMApnsPayload;
  @ApiProperty({
    description: `iOS용 FCM SDK에서 제공하는 기능의 옵션입니다.`,
    required: false,
    nullable: false,
    type: () => FCMApnsFCMOptions,
  })
  @IsOptional()
  @ValidateNested()
  fcmOptions?: FCMApnsFCMOptions;
}
