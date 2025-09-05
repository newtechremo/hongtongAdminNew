import { ApiProperty } from '@nestjs/swagger';
import {
  BiDirectionalActionsBaseDto,
  UniDirectionalToServerActionsBaseDto,
} from './actions-base.dto';
import { TongPlace } from '../../../tong-places/entities/tong-place.entity';
import { TongPlacePermission } from '../../../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlaceAttendance } from '../../../tong-place-attendances/entities/tong-place-attendance.entity';
import { EmergencySirenDocument } from '../../../emergency-sirens/schemas/emergency-siren.schema';
import { MessageBaseDto } from '../message.dto';
import { EscapeTargetDocument } from '../../../emergency-sirens/schemas/escape-target.schema';
import { findEmergencySirenDocumentsReturnType } from '../../../emergency-sirens/interface/emergency-siren-service-method-return-type';
import { EmergencySirenSettingsEntity } from '../../../emergency-sirens/entities/emergency-siren-setting.entity';

export class ApproveAttendanceDto extends BiDirectionalActionsBaseDto {
  @ApiProperty({
    description: `위급사이렌 설정 적용 현장`,
    required: true,
    nullable: false,
  })
  tongPlace?: TongPlace;
  @ApiProperty({
    description: `위급사이렌 설정 적용 현장`,
    required: true,
    nullable: false,
  })
  tongPlacePermission?: TongPlacePermission;
  @ApiProperty({
    description: `위급사이렌 설정 적용 현장`,
    required: true,
    nullable: false,
  })
  tongPlaceAttendance?: TongPlaceAttendance;
}

export class sendEmergencySirenDto extends UniDirectionalToServerActionsBaseDto {
  @ApiProperty({
    description: `발동된 위급 사이렌 식별자 or Document`,
    required: true,
    nullable: false,
  })
  emergencySiren: EmergencySirenDocument;
  @ApiProperty({
    description: `메시지 내용`,
    required: true,
    nullable: false,
  })
  message: MessageBaseDto;
}
export class BroadCastLocationUpdatedSingleEscapeTargetDto extends UniDirectionalToServerActionsBaseDto {
  @ApiProperty({
    description: `위치정보 업데이트 된 위급사이렌 대피 대상자 Document`,
    required: true,
    nullable: false,
  })
  escapeTarget: EscapeTargetDocument;
  @ApiProperty({
    description: `메시지 내용`,
    required: true,
    nullable: false,
  })
  message: MessageBaseDto;
}
export class BroadCastIsEscapeUpdatedSingleEscapeTargetDto extends UniDirectionalToServerActionsBaseDto {
  @ApiProperty({
    description: `대피상태 업데이트 된 위급사이렌 대피 대상자 Document`,
    required: true,
    nullable: false,
  })
  escapeTarget: EscapeTargetDocument;
  @ApiProperty({
    description: `업데이트 된 위급사이렌`,
    required: true,
    nullable: false,
  })
  emergencySirenDocument: findEmergencySirenDocumentsReturnType;
  @ApiProperty({
    description: `위급사이렌 설정 정보`,
    required: true,
    nullable: false,
  })
  emergencySirenSetting: EmergencySirenSettingsEntity;
  @ApiProperty({
    description: `메시지 내용`,
    required: true,
    nullable: false,
  })
  message: MessageBaseDto;
}
