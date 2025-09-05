import {
  FCMAndroidConfig,
  FCMAndroidFCMOptions,
  FCMAndroidNotification,
  FCMAndroidNotificationLightSettings,
} from './fcm-module-android.dto';
import {
  FCMApnsAps,
  FcmApnsConfig,
  FCMApnsFCMOptions,
  FCMApnsPayload,
  FCMApsAlert,
  FCMCriticalSound,
} from './fcm-module-ios.dto';
import {
  FcmWebPushConfig,
  FCMWebPushFcmOptions,
  FCMWebPushNotification,
  FCMWebPushNotificationAction,
} from './fcm-module-web-push.dto';
import { FCMNotification } from './fcm-module-base.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { FcmMessageTypeEnum } from '../enum/fcm-message.enum';

export class CreateFCMNotificationDto extends FCMNotification {}

export class CreateFCMWebPushConfigDto extends FcmWebPushConfig {}
export class CreateFCMWebPushNotificationDto extends FCMWebPushNotification {}
export class CreateFCMWebPushNotificationActionDto extends FCMWebPushNotificationAction {}
export class CreateFCMWebPushFcmOptionsDto extends FCMWebPushFcmOptions {}

/**
 * Android FCM Android Config related dto
 */
export class CreateFCMAndroidConfigDto extends FCMAndroidConfig {}
export class CreateFCMAndroidNotificationDto extends FCMAndroidNotification {}
export class CreateFCMAndroidFCMOptionsDto extends FCMAndroidFCMOptions {}

export class CreateFCMAndroidNotificationLightSettings extends FCMAndroidNotificationLightSettings {}

/**
 * IOS FCM Apns Config related dto
 */

export class CreateFCMApnsConfigDto extends FcmApnsConfig {}
export class CreateFCMApnsPayloadDto extends FCMApnsPayload {}
export class CreateFCMApnsFCMOptionsDto extends FCMApnsFCMOptions {}
export class CreateFCMApsDto extends FCMApnsAps {}
export class CreateFCMApsAlertDto extends FCMApsAlert {}
export class CreateFCMApsCriticalSoundDto extends FCMCriticalSound {}

export class CreateFCMMessageTypeDto {
  @ApiProperty({
    description: `메시지를 전송할 등록 토큰입니다(type 이 ${FcmMessageTypeEnum.SINGLE} 일 떄 세팅).${lineBreakFromMD}
    token, topic, condition, tokens 중 한가지 파라미터는 세팅 되어 있어야합니다.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  token?: string;
  @ApiProperty({
    description: `메시지를 보낼 주제 이름입니다(예: '날씨')(type 이 ${FcmMessageTypeEnum.TOPIC} 일 떄 세팅). 참고: '/topics/' 접두사는 입력하지 않아야 합니다.${lineBreakFromMD}
    token, topic, condition, tokens 중 한가지 파라미터는 세팅 되어 있어야합니다.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  topic?: string;
  @ApiProperty({
    description: `메시지를 보낼 조건입니다(예: ''foo' in topics && 'bar' in topics')(type 이 ${FcmMessageTypeEnum.CONDITIONAL} 일 떄 세팅).${lineBreakFromMD}
    token, topic, condition, tokens 중 한가지 파라미터는 세팅 되어 있어야합니다.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  condition?: string;
  @ApiProperty({
    description: `메시지를 전송할 등록 토큰 리스트 입니다(type 이 ${FcmMessageTypeEnum.MULTICAST} 일 떄 세팅).${lineBreakFromMD}
    token, topic, condition, tokens 중 한가지 파라미터는 세팅 되어 있어야합니다.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  tokens?: string[];

  constructor(params?: {
    token?: string;
    topic?: string;
    condition?: string;
    tokens?: Array<string>;
  }) {
    if (params) {
      if (params.token) {
        this.token = params.token;
        return;
      }
      if (params.topic) {
        this.topic = params.topic;
        return;
      }
      if (params.condition) {
        this.condition = params.condition;
        return;
      }
      if (params.tokens) {
        this.tokens = params.tokens;
        return;
      }
    }
  }
}
