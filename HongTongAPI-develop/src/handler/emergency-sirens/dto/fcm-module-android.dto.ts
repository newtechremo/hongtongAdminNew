import {
  AndroidConfig,
  AndroidNotification,
  FcmOptions,
  LightSettings,
} from 'firebase-admin/lib/messaging/messaging-api';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsHexColor,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
  FCMNotificationPriorityEnumForSwagger,
  FCMNotificationProxyEnum,
  FCMNotificationVisibilityEnum,
} from '../enum/fcm-android.enum';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { IsAndroidNotificationData } from '../../../utils/validators/is-android-notification-data.validator';
import { RemoFcmDataBaseDto } from './remo-fcm-base-dto';

const configXml = `${generateLink(
  'config.xml',
  'https://android.googlesource.com/platform/frameworks/base/+/master/core/res/res/values/config.xml',
)}`;
export class FCMAndroidFCMOptions implements FcmOptions {
  @ApiProperty({
    description: `FCM AndroidNotification analyticsLabel.${lineBreakFromMD}
    알림의 분석용 라벨`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  analyticsLabel?: string;
}
export class FCMAndroidNotificationLightSettings implements LightSettings {
  @ApiProperty({
    description: `필수 항목입니다. LED의 color를  ${generateLink(
      'google.type.Color',
      'https://github.com/googleapis/googleapis/blob/master/google/type/color.proto',
    )}로 설정합니다. #rrggbb or #rrggbbaa format`,
    required: false,
    nullable: false,
  })
  @IsHexColor()
  color: string;
  @ApiProperty({
    description: `필수 항목입니다. light_off_duration와 함께 LED 플래시의 깜박임 속도를 정의합니다. proto.Duration에 의해 정의된 해상도
소수점 아래가 최대 9자리까지이고 's'로 끝나는 초 단위 기간입니다. 예를 들면 "3.5s"입니다.`,
    required: false,
    nullable: false,
  })
  @IsNumber()
  lightOnDurationMillis: number;
  @ApiProperty({
    description: `필수 항목입니다. light_on_duration와 함께 LED 플래시의 깜박임 속도를 정의합니다. proto.Duration에 의해 정의된 해상도
소수점 아래가 최대 9자리까지이고 's'로 끝나는 초 단위 기간입니다. 예를 들면 "3.5s"입니다.`,
    required: false,
    nullable: false,
  })
  @IsNumber()
  lightOffDurationMillis: number;
}
export class FCMAndroidNotification implements AndroidNotification {
  @ApiProperty({
    description: `FCM AndroidNotification title.${lineBreakFromMD}
    알림의 제목입니다. 있으면 FCMNotification 의 title 을 재정의 합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  title?: string;
  @ApiProperty({
    description: `FCM AndroidNotification body.${lineBreakFromMD}
    알림의 본문입니다. 있으면 FCMNotification 의 body 을 재정의 합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  body?: string;
  @ApiProperty({
    description: `FCM AndroidNotification icon.${lineBreakFromMD}
    알림 아이콘입니다. 드로어블 리소스 myicon에 대한 알림 아이콘을 myicon으로 설정합니다. 요청에서 이 키를 전송하지 않으면 FCM은 앱 매니페스트에 지정된 런처 아이콘을 표시합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  icon?: string;
  @ApiProperty({
    description: `FCM AndroidNotification color.${lineBreakFromMD}
    #rrggbb 형식으로 표현된 알림 아이콘 색상입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsHexColor()
  color?: string;
  @ApiProperty({
    description: `FCM AndroidNotification sound.${lineBreakFromMD}
    기기가 알림을 수신하면 재생하는 알림음입니다. 'default' 또는 앱에 번들로 포함된 사운드 리소스의 파일 이름을 지원합니다. 사운드 파일은 /res/raw/에 있어야 합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  sound?: string;
  @ApiProperty({
    description: `FCM AndroidNotification tag.${lineBreakFromMD}
    알림 창에서 기존 알림을 대체하는 데 사용되는 식별자입니다. 지정하지 않으면 각 요청이 새 알림을 만듭니다. 지정하면 태그가 동일한 알림이 이미 표시되고 있는 경우 새 알림이 알림 창의 기존 알림을 대체합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  tag?: string;
  @ApiProperty({
    description: `FCM AndroidNotification click_action.${lineBreakFromMD}
    사용자의 알림 클릭과 관련된 작업입니다. 지정하면 사용자가 알림을 클릭할 때 일치하는 인텐트 필터가 있는 활동이 실행됩니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  clickAction?: string;
  @ApiProperty({
    description: `FCM AndroidNotification body_lock_key.${lineBreakFromMD}
    앱의 문자열 리소스에서 본문 텍스트를 사용자의 현재 지역으로 현지화하는 데 사용할 본문 문자열의 키입니다. 자세한 내용은 ${generateLink(
      '문자열 리소스',
      'https://developer.android.com/guide/topics/resources/string-resource?hl=ko',
    )}를 참고하세요.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  bodyLocKey?: string;
  @ApiProperty({
    description: `FCM AndroidNotification body_loc_args.${lineBreakFromMD}
    본문 텍스트를 사용자의 현재 지역으로 현지화하는 데 사용할 body_loc_key의 형식 지정자 대신 사용될 변수 문자열 값입니다. 자세한 내용은 ${generateLink(
      '서식 지정 및 스타일 지정',
      'https://developer.android.com/guide/topics/resources/string-resource?hl=ko#FormattingAndStyling',
    )}을 참고하세요.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  bodyLocArgs?: [string];
  @ApiProperty({
    description: `FCM AndroidNotification title_loc_key.${lineBreakFromMD}
    앱의 문자열 리소스에서 제목 텍스트를 사용자의 현재 지역으로 현지화하는 데 사용할 제목 문자열의 키입니다. 자세한 내용은 ${generateLink(
      '문자열 리소스',
      'https://developer.android.com/guide/topics/resources/string-resource?hl=ko',
    )}를 참고하세요.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  titleLocKey?: string;
  @ApiProperty({
    description: `FCM AndroidNotification title_loc_args.${lineBreakFromMD}
    제목 텍스트를 사용자의 현재 지역으로 현지화하는 데 사용할 title_loc_key의 형식 지정자 대신 사용될 변수 문자열 값입니다. 자세한 내용은 ${generateLink(
      '서식 지정 및 스타일 지정',
      'https://developer.android.com/guide/topics/resources/string-resource?hl=ko#FormattingAndStyling',
    )}을 참고하세요.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  titleLocArgs?: [string];
  @ApiProperty({
    description: `FCM AndroidNotification channel_id.${lineBreakFromMD}
    Android O에서 새로 추가된 ${generateLink(
      '알림의 채널 ID',
      'https://developer.android.com/develop/ui/views/notifications?hl=ko#ManageChannels',
    )}입니다. 이 채널 ID가 있는 알림을 받으려면 앱에서 이 채널 ID로 채널을 만들어야 합니다.${lineBreakFromMD}
    요청에서 이 채널 ID를 보내지 않거나 제공된 채널 ID를 앱에서 아직 만들지 않은 경우 FCM은 앱 매니페스트에 지정된 채널 ID를 사용합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  channelId?: string;
  @ApiProperty({
    description: `FCM AndroidNotification ticker.${lineBreakFromMD}
    접근성 서비스로 전송될 '티커' 텍스트를 설정합니다. API 수준 21 (Lollipop) 이전에는 알림이 처음 도착할 때 상태 표시줄에 표시되는 텍스트를 설정합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  ticker?: string;
  @ApiProperty({
    description: `FCM AndroidNotification sticky.${lineBreakFromMD}
    false로 설정하거나 설정하지 않으면 사용자가 패널에서 알림을 클릭할 때 알림이 자동으로 닫힙니다. true로 설정하면 사용자가 알림을 클릭해도 알림이 유지됩니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  sticky?: boolean;
  @ApiProperty({
    description: `FCM AndroidNotification event_time.${lineBreakFromMD}
    알림에서 이벤트가 발생한 시간을 설정합니다. 패널의 알림이 이 시간순으로 정렬됩니다. 특정 시점은 protobuf.Timestamp를 사용하여 표시됩니다.${lineBreakFromMD}
RFC3339 UTC 'Zulu' 형식의 타임스탬프입니다(나노초 단위, 소수점 이하 9자리). 예를 들면 "2014-10-02T15:01:23Z" 및 "2014-10-02T15:01:23.045123456Z"입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  eventTimestamp?: Date;
  @ApiProperty({
    description: `FCM AndroidNotification sticky.${lineBreakFromMD}
    이 알림이 현재 기기에만 관련이 있는지 여부를 설정합니다. 일부 알림은 원격 디스플레이를 위해 Wear OS 시계와 같은 다른 기기에 브리징될 수 있습니다.${lineBreakFromMD}
    이 힌트는 이 알림을 브리징하지 않도록 권장하도록 설정할 수 있습니다. ${generateLink(
      'Wear OS 가이드',
      'https://developer.android.com/training/wearables/notifications/bridger?hl=ko#existing-method-of-preventing-bridging',
    )}를 참고하세요.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  localOnly?: boolean;
  @ApiProperty({
    description: `FCM AndroidNotification notification_priority.${lineBreakFromMD}
    이 알림에 상대적인 우선순위를 설정합니다. 우선순위는 알림이 얼마나 주의를 기울여야 하는지를 나타냅니다.${lineBreakFromMD}
    특정 상황에서 우선순위가 낮은 알림은 사용자에게 표시되지 않을 수 있지만, 사용자는 더 높은 우선순위의 알림을 받으면 중단될 수 있습니다.${lineBreakFromMD}
    동일한 우선순위를 설정했을 때 미치는 영향은 플랫폼에 따라 약간 다를 수 있습니다. 이 우선순위는 AndroidMessagePriority(우리는 FCMCreateAndroidConfigDto.priority)와 다릅니다.${lineBreakFromMD}
    이 우선순위는 메시지가 전송된 후에 클라이언트에서 처리하는 반면 ${generateLink(
      'AndroidMessagePriority(우리는 FCMCreateAndroidConfigDto.priority)는',
      'https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages?hl=ko&_gl=1*1asv6h5*_up*MQ..*_ga*MTkxOTM0NzQ1NS4xNzIwNjc3NjYy*_ga_CW55HF8NVT*MTcyMDY3OTY2NS4yLjAuMTcyMDY4MDcxMi4wLjAuMA..#androidmessagepriority',
    )} 메시지 전송 시기를 제어하는 FCM 개념입니다.
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(FCMNotificationPriorityEnumForSwagger),
    ])}`,
    required: false,
    nullable: false,
    enum: FCMNotificationPriorityEnum,
  })
  @IsOptional()
  @IsEnum(FCMNotificationPriorityEnum)
  priority?: FCMNotificationPriorityEnum;
  @ApiProperty({
    description: `FCM AndroidNotification default_sound.${lineBreakFromMD}
    true로 설정하면 알림에 Android 프레임워크의 기본 사운드를 사용합니다. 기본값은 ${configXml}에 지정됩니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  defaultSound?: boolean;
  @ApiProperty({
    description: `FCM AndroidNotification default_vibrate_timings.${lineBreakFromMD}
    true로 설정하면 알림에 Android 프레임워크의 기본 진동 패턴을 사용합니다. 기본값은 ${configXml}에 지정됩니다.${lineBreakFromMD}
    default_vibrate_timings가 true로 설정되고 vibrate_timings도 설정되면 사용자가 지정한 vibrate_timings 대신 기본값이 사용됩니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  defaultVibrateTimings?: boolean;
  @ApiProperty({
    description: `FCM AndroidNotification default_light_settings.${lineBreakFromMD}
    true로 설정하면 알림에 Android 프레임워크의 기본 LED 조명 설정을 사용합니다. 기본값은 ${configXml}에 지정됩니다.${lineBreakFromMD}
    default_light_settings가 true로 설정되고 light_settings도 설정되면 기본값 대신 사용자가 지정한 light_settings가 사용됩니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  defaultLightSettings?: boolean;
  @ApiProperty({
    description: `FCM AndroidNotification light_settings.${lineBreakFromMD}
    기기에서 LED를 사용할 수 있는 경우 알림의 LED 깜박임 속도와 색상을 제어하는 설정입니다. 총 깜박임 시간은 OS에서 제어합니다.`,
    required: false,
    nullable: false,
    type: () => FCMAndroidNotificationLightSettings,
  })
  @IsOptional()
  @ValidateNested()
  lightSettings?: FCMAndroidNotificationLightSettings;
  @ApiProperty({
    description: `FCM AndroidNotification vibrate_timings.${lineBreakFromMD}
    사용할 진동 패턴을 설정합니다. protobuf.Duration 배열을 전달하여 진동기를 켜거나 끕니다. 첫 번째 값은 진동을 켜기 전에 기다려야 하는 Duration를 나타냅니다.${lineBreakFromMD}
    다음 값은 진동을 켜진 상태로 유지할 Duration를 나타냅니다. 후속 값은 Duration를 번갈아 가면서 진동을 끄고 진동을 켭니다.${lineBreakFromMD}
    vibrate_timings가 설정되고 default_vibrate_timings가 true로 설정되면 사용자가 지정한 vibrate_timings 대신 기본값이 사용됩니다.
    소수점 아래가 최대 9자리까지이고 's'로 끝나는 초 단위 기간입니다. 예를 들면 "3.5s"입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  vibrateTimingsMillis?: number[];
  @ApiProperty({
    description: `FCM AndroidNotification visibility.${lineBreakFromMD}
    알림의 ${generateLink(
      'Notification.Visibility',
      'https://developer.android.com/reference/android/app/Notification.html?hl=ko#visibility',
    )}를 설정합니다.`,
    required: false,
    nullable: false,
    enum: FCMNotificationVisibilityEnum,
  })
  @IsOptional()
  @IsEnum(FCMNotificationVisibilityEnum)
  visibility?: FCMNotificationVisibilityEnum;
  @ApiProperty({
    description: `FCM AndroidNotification visibility.${lineBreakFromMD}
    이 알림이 나타내는 항목의 수를 설정합니다. 배지 설정을 지원하는 런처에 대해 배지 수로 표시될 수 있습니다.${generateLink(
      '알림 배지',
      'https://developer.android.com/develop/ui/views/notifications/badges?hl=ko',
    )}를 참고하세요.${lineBreakFromMD}
    예를 들어 하나의 알림만 사용하여 여러 개의 새 메시지를 나타내지만 여기에 표시되는 개수가 새 메시지의 총 개수를 나타내려는 경우 유용할 수 있습니다.${lineBreakFromMD}
    0이거나 지정되지 않은 경우 배지 설정을 지원하는 시스템은 기본값을 사용합니다. 즉, 새 알림이 도착할 때마다 길게 누르기 메뉴에 표시되는 숫자가 증가합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsNumber()
  notificationCount?: number;
  @ApiProperty({
    description: `FCM AndroidNotification body.${lineBreakFromMD}
    알림에 표시될 이미지의 URL을 포함합니다. 있는 경우 FCMNotification 의 image 를 재정의합니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  image?: string;
  @ApiProperty({
    description: `FCM AndroidNotification proxy.${lineBreakFromMD}
    알림을 프록시 처리할 수 있는 경우를 제어하기 위한 설정입니다.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(FCMNotificationPriorityEnumForSwagger),
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(FCMNotificationProxyEnum)
  proxy?: FCMNotificationProxyEnum;
}
export class FCMAndroidConfig implements AndroidConfig {
  @ApiProperty({
    description: `FCM Android 플랫폼 Notification 의 축소할 수 있는 메일 그룹의 식별자입니다.${lineBreakFromMD}
    따라서 전송을 재개할 수 있을 때 마지막 메시지만 전송됩니다.${lineBreakFromMD}
    축소 키는 지정된 시간에 최대 4개까지 허용됩니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  collapseKey?: string;
  @ApiProperty({
    description: `FCM Android 플랫폼 Notification 의 메시지 우선순위입니다. '정상' 및 '높음' 값을 취할 수 있습니다. 자세한 내용은 ${generateLink(
      '메시지 우선순위 설정하기',
      'https://firebase.google.com/docs/cloud-messaging/concept-options?hl=ko#setting-the-priority-of-a-message',
    )}를 참고하세요.`,
    required: false,
    nullable: false,
    enum: AndroidMessagePriorityEnum,
  })
  @IsOptional()
  @IsEnum(AndroidMessagePriorityEnum)
  priority?: AndroidMessagePriorityEnum;
  @ApiProperty({
    description: `기기가 오프라인 상태인 경우 FCM 저장소에 메시지를 보관해야 하는 시간 (초)입니다. 지원되는 최대 TTL(수명)은 4주이며, 설정하지 않을 경우 기본값은 4주입니다.${lineBreakFromMD}
    메시지를 즉시 보내려면 0으로 설정합니다. JSON 형식에서 Duration 유형은 객체가 아닌 문자열로 인코딩됩니다.${lineBreakFromMD}
    여기서 문자열은 접미사 's'(초를 나타냄)로 끝나고 앞에 초 수가 나오며(소수 초로 표현됨) 나노초를 사용합니다.${lineBreakFromMD}
    예를 들어 0나노초의 3초는 JSON 형식으로 '3s'로 인코딩해야 하며 3초와 1나노초는 JSON 형식으로 '3.000000001s'로 표현해야 합니다.${lineBreakFromMD}
    ttl은 초 단위로 내림됩니다.소수점 아래가 최대 9자리까지이고 's'로 끝나는 초 단위 기간입니다.${lineBreakFromMD}
    예를 들면 "3.5s"입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  ttl?: number;
  @ApiProperty({
    description: `등록 토큰이 일치해야 메시지를 수신할 수 있는 애플리케이션의 패키지 이름입니다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  restrictedPackageName?: string;
  @ApiProperty({
    description: `입력 전용입니다. 임의의 키/값 페이로드로, UTF-8로 인코딩되어야 합니다.${lineBreakFromMD}
    키는 예약어 ('google.' 또는 'gcm.notification'으로 시작하는 모든 단어 또는 'from', 'message_type')여서는 안 됩니다.${lineBreakFromMD}
    데이터 필드만 포함된 페이로드를 iOS 기기로 전송할 때는 ApnsConfig에서 보통 우선순위 ("apns-priority": "5")만 허용됩니다.${lineBreakFromMD}
    "key": value 쌍 목록을 포함하는 객체입니다. 예: { "name": "wrench", "mass": "1.3kg", "count": "3" }`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsAndroidNotificationData()
  data?:
    | {
        [key: string]: string;
      }
    | RemoFcmDataBaseDto<any>
    | any;
  @ApiProperty({
    description: `입력 전용입니다. 임의의 키/값 페이로드로, UTF-8로 인코딩되어야 합니다.${lineBreakFromMD}
    키는 예약어 ('google.' 또는 'gcm.notification'으로 시작하는 모든 단어 또는 'from', 'message_type')여서는 안 됩니다.${lineBreakFromMD}
    데이터 필드만 포함된 페이로드를 iOS 기기로 전송할 때는 ApnsConfig에서 보통 우선순위 ("apns-priority": "5")만 허용됩니다.${lineBreakFromMD}
    "key": value 쌍 목록을 포함하는 객체입니다. 예: { "name": "wrench", "mass": "1.3kg", "count": "3" }`,
    required: false,
    nullable: false,
    type: () => FCMAndroidNotification,
  })
  @IsOptional()
  @ValidateNested()
  notification?: FCMAndroidNotification;
  @ApiProperty({
    description: `알림의 분석용 라벨`,
    required: false,
    nullable: false,
    type: () => FCMAndroidFCMOptions,
  })
  @IsOptional()
  @ValidateNested()
  fcmOptions?: FCMAndroidFCMOptions;
}
