import {
  WebpushConfig,
  WebpushFcmOptions,
  WebpushNotification,
} from 'firebase-admin/lib/messaging/messaging-api';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { FCMDirEnum } from '../enum/fcm-web.enum';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import ValidatorJS from 'validator';
import { RemoFcmDataBaseDto } from './remo-fcm-base-dto';

export class FCMWebPushFcmOptions implements WebpushFcmOptions {
  @ApiProperty({
    description: `사용자가 알림을 클릭할 때 열릴 link url. HTTPS 여야한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  /**
   * The link to open when the user clicks on the notification.
   * For all URL values, HTTPS is required.
   */
  link?: string;
}
export class FCMWebPushNotificationAction {
  @ApiProperty({
    description: `FCM WebPushNotification action.${lineBreakFromMD}
알림이 표시될 때 사용자가 사용할 수 있는 동작`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  action: string;
  @ApiProperty({
    description: `FCM WebPushNotification icon.${lineBreakFromMD}
동작과 함께 표시할 아이콘의 URL을 포함하는 문자열.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUrl()
  icon?: string;
  @ApiProperty({
    description: `FCM WebPushNotification title.${lineBreakFromMD}
사용자에게 표시할 동작 텍스트를 포함하는 문자열.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  title: string;
}
export class FCMWebPushNotification implements WebpushNotification {
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 타이틀.${lineBreakFromMD}
    알림의 제목입니다. FCMNotification.title 보다 우선 적용 됩니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  title?: string;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 actions.${lineBreakFromMD}
    알림의 액션 배열.`,
    required: false,
    nullable: false,
    type: () => FCMWebPushNotificationAction,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  actions?: Array<FCMWebPushNotificationAction>;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 badge.${lineBreakFromMD}
    알림을 나타낼 충분한 여유 공간이 없을 때에 알림을 표시하는 이미지의 URL입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  badge?: string;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 body.${lineBreakFromMD}
    알림의 본문입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  body?: string;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 data.${lineBreakFromMD}
    알림 데이타의 구조화된 복사본을 반환합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  data?: any;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 dir.${lineBreakFromMD}
    알림 글의 방향입니다.`,
    required: false,
    nullable: false,
    enum: FCMDirEnum,
  })
  @IsOptional()
  @IsEnum(FCMDirEnum)
  dir?: FCMDirEnum;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 icon.${lineBreakFromMD}
    알림의 아이콘으로 사용될 이미지의 URL입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  icon?: string;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 image.${lineBreakFromMD}
    알림의 일부분으로 표시될 이미지의 URL입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  image?: string;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 lang.${lineBreakFromMD}
    알림의 언어 코드입니다. example en-US, ko-KR`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsLocaleMobile()
  lang?: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 renotify.${lineBreakFromMD}
    새 알림이 이전 알림을 대체한 후 사용자에게 알릴지 여부를 지정하는 부울 값입니다. 기본값은 false입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  renotify?: boolean;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 requireInteraction.${lineBreakFromMD}
    자동으로 닫히지 않고 사용자가 클릭할 때 까지 활성화 된 채로 남아 있어야 함을 나타내는 Boolean 값입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  requireInteraction?: boolean;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 silent.${lineBreakFromMD}
    기기의 설정과 상관없이 소리가 없거나 진동이 울려야 한다는 등 알림이 조용해야 하는지를 나타냅니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  silent?: boolean;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 tag.${lineBreakFromMD}
    생성자의 옵션 파라메터 안에 명시된 경우 알림의 ID입니다`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  tag?: string;
  /**
   * Timestamp of the notification. Refer to
   * https://developer.mozilla.org/en-US/docs/Web/API/notification/timestamp
   * for details.
   */
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 timestamp.${lineBreakFromMD}
    알림이 생성되었거나 적용 가능한(과거, 현재, 미래) 시간을 나타냅니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsNumber()
  timestamp?: number;
  @ApiProperty({
    description: `FCM WebPushNotification 페이로드 timestamp.${lineBreakFromMD}
    진동기가 있는 기기가 나타내야할 진동 패턴을 나타냅니다. example [200, 100, 200]`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  vibrate?: number | number[];
  [key: string]: any;
}
export class FcmWebPushConfig implements WebpushConfig {
  @ApiProperty({
    description: `웹 푸시 프로토콜에 정의된 HTTP 헤더입니다. 지원되는 헤더(예: 'TTL': '15')는 ${generateLink(
      '웹푸시 프로토콜',
      'https://tools.ietf.org/html/rfc8030#section-5',
    )}을 참고하세요.${lineBreakFromMD}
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
    description: `임의의 키/값 페이로드. 있는 경우 FCMBaseMessage.data 를 재정의합니다.${lineBreakFromMD}
    "key": value 쌍 목록을 포함하는 객체입니다. 예: { "name": "wrench", "mass": "1.3kg", "count": "3" }`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsObject()
  data?:
    | {
        [key: string]: string;
      }
    | RemoFcmDataBaseDto<any>
    | any;
  @ApiProperty({
    description: `JSON 객체로 표현된 웹 알림 옵션입니다. ${generateLink(
      'Web Notification API',
      'https://developer.mozilla.org/ko/docs/Web/API/Notification#instance_properties',
    )}에 정의된 알림 인스턴스 속성을 지원합니다.${lineBreakFromMD}
    'title' 및 'body' 필드가 있는 경우 FCMNotification.title 및 FCMNotification.body보다 우선 적용됩니다.`,
    required: false,
    nullable: false,
    type: () => FCMWebPushNotification,
  })
  @IsOptional()
  @ValidateNested()
  notification?: FCMWebPushNotification;
  /**
   * Options for features provided by the FCM SDK for Web.
   */
  fcmOptions?: FCMWebPushFcmOptions;
}
