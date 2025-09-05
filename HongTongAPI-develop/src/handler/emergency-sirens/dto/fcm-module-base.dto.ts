import {
  BaseMessage,
  FcmOptions,
  Notification,
} from 'firebase-admin/lib/messaging/messaging-api';
import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { FCMAndroidConfig } from './fcm-module-android.dto';
import { FcmWebPushConfig } from './fcm-module-web-push.dto';
import { FcmApnsConfig } from './fcm-module-ios.dto';
import { RemoFcmDataBaseDto } from './remo-fcm-base-dto';

export class FCMBaseFCMOptions implements FcmOptions {
  @ApiProperty({
    description: `FCM analyticsLabel.${lineBreakFromMD}
    알림의 분석용 라벨`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  analyticsLabel?: string;
}
export class FCMNotification implements Notification {
  @ApiProperty({
    description: `FCM Notification 페이로드 타이틀.${lineBreakFromMD}
    알림의 제목입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  title?: string;
  @ApiProperty({
    description: `FCM Notification 페이로드 바디.${lineBreakFromMD}
    알림의 본문입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  body?: string;
  @ApiProperty({
    description: `FCM Notification 페이로드 타이틀.${lineBreakFromMD}
    기기에 다운로드되어 알림에 표시될 이미지의 URL이 포함됩니다.${lineBreakFromMD}
    JPEG, PNG, BMP는 여러 플랫폼에서 완벽하게 지원됩니다.${lineBreakFromMD}
    애니메이션 GIF 및 동영상은 iOS에서만 작동합니다. WebP와 HEIF는 플랫폼과 플랫폼 버전에 따라 다양한 수준의 지원을 제공합니다.${lineBreakFromMD}
    Android의 이미지 크기 제한은 1MB입니다.${lineBreakFromMD}
    ${generateLink(
      'Firebase 스토리지에서 이미지를 호스팅하기 위한 할당량 사용량 및 영향/비용',
      'https://firebase.google.com/pricing',
    )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}
export class FCMBaseMessage<T> implements BaseMessage {
  @ApiProperty({
    description: `임의의 키/값 페이로드로, UTF-8로 인코딩되어야 합니다. 키는 예약어 ('google.' 또는 'gcm.notification'으로 시작하는 모든 단어 또는 'from', 'message_type')여서는 안 됩니다.${lineBreakFromMD}
    데이터 필드만 포함된 페이로드를 iOS 기기로 전송할 때는 FcmApnsConfig 에서 보통 우선순위 ("apns-priority": "5")만 허용됩니다.${lineBreakFromMD}
    "key": value 쌍 목록을 포함하는 객체입니다. 예: { "name": "wrench", "mass": "1.3kg", "count": "3" }`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsObject()
  data?: RemoFcmDataBaseDto<T> & {
    [key: string]: string;
  } & any;
  @ApiProperty({
    description: `모든 플랫폼에서 사용할 기본 알림 템플릿입니다.`,
    required: false,
    nullable: false,
    type: () => FCMNotification,
  })
  @IsOptional()
  @ValidateNested()
  notification?: FCMNotification;
  @ApiProperty({
    description: `${generateLink(
      'FCM 연결 서버',
      'https://firebase.google.com/docs/cloud-messaging/server?hl=ko',
    )}를 통해 전송되는 메시지에 대한 Android 전용 옵션입니다.`,
    required: false,
    nullable: false,
    type: () => FCMAndroidConfig,
  })
  @IsOptional()
  @ValidateNested()
  android?: FCMAndroidConfig;
  @ApiProperty({
    description: `Webpush 프로토콜 옵션`,
    required: false,
    nullable: false,
    type: () => FcmWebPushConfig,
  })
  @IsOptional()
  @ValidateNested()
  webpush?: FcmWebPushConfig;
  @ApiProperty({
    description: `Apple 푸시 알림 서비스 관련 옵션`,
    required: false,
    nullable: false,
    type: () => FcmApnsConfig,
  })
  @IsOptional()
  @ValidateNested()
  apns?: FcmApnsConfig;
  @ApiProperty({
    description: `모든 플랫폼에서 사용할 FCM SDK 기능 옵션 템플릿입니다.`,
    required: false,
    nullable: false,
    type: () => FCMBaseFCMOptions,
  })
  @IsOptional()
  @ValidateNested()
  fcmOptions?: FCMBaseFCMOptions;
}

export class FCMTokenMessage<T> extends FCMBaseMessage<T> {
  @ApiProperty({
    description: `메시지를 전송할 등록 토큰입니다.`,
    required: true,
    nullable: false,
  })
  @IsString()
  token: string;
}
export class FCMTopicMessage<T> extends FCMBaseMessage<T> {
  @ApiProperty({
    description: `메시지를 보낼 주제 이름입니다(예: '날씨'). 참고: '/topics/' 접두사는 입력하지 않아야 합니다.`,
    required: true,
    nullable: false,
  })
  @IsString()
  topic: string;
}
export class FCMConditionMessage<T> extends FCMBaseMessage<T> {
  @ApiProperty({
    description: `메시지를 보낼 조건입니다(예: ''foo' in topics && 'bar' in topics').`,
    required: true,
    nullable: false,
  })
  @IsString()
  condition: string;
}
export class FCMMulticastMessage<T> extends FCMBaseMessage<T> {
  @ApiProperty({
    description: `메시지를 전송할 등록 토큰 리스트 입니다..`,
    required: true,
    nullable: false,
  })
  @IsArray()
  @IsString({ each: true })
  tokens: string[];
}
/**
 * FCM Message related dto
 */
export class CreateFCMMessageDto<T> extends FCMBaseMessage<T> {}
export class CreateFCMOptionDto extends FCMBaseFCMOptions {}
