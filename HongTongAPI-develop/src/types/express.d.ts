import { Socket } from 'socket.io';
import { TRoleGuardDecodedToken } from '../guard/dto/role-guard.dto';
import { TongPlaceAttendance } from '../handler/tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlacePermission } from '../handler/tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlace } from '../handler/tong-places/entities/tong-place.entity';
import { ConnectPlatform } from '../handler/users/enum/connect-type.enum';
import { ServerHealthStatusInfo } from '../middleware/StatusMiddleware';
import {
  TAuthGuardDataTypes,
  TAuthGuardSocketDataTypes,
  TPermissionGuardDataTypes,
  TTemporaryAuthGuardType,
} from './AuthGuardDataTypes';

declare global {
  namespace Express {
    export interface Request {
      decodedToken?: TAuthGuardDataTypes &
        TTemporaryAuthGuardType &
        TPermissionGuardDataTypes &
        TRoleGuardDecodedToken;
      isOperatingNormallyInfo: ServerHealthStatusInfo;
      filesTotalSizeMap?: Map<string, number>;
    }
  }
}
export type SocketId = string;
export type NameSpace = string | RegExp;
export type Room = string;
export interface RemoSocket extends Socket {
  decodedToken?: TAuthGuardSocketDataTypes;
  platform?: ConnectPlatform;
  tongPlaceData?: {
    tongPlace?: TongPlace;
    permission?: TongPlacePermission;
    attendance?: TongPlaceAttendance;
  };
}
