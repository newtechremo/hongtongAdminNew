import {
  ConnectPlatform,
  ConnectPlatformEnum,
} from '../enum/connect-type.enum';
import { IsEnum, IsUUID } from 'class-validator';

export class SignOutUserParamsDto {
  @IsEnum(ConnectPlatformEnum)
  connectPlatform: ConnectPlatform;

  constructor(props?: { connectPlatform: ConnectPlatform }) {
    if (props) {
      this.connectPlatform = props.connectPlatform;
    }
  }
}
export class SignOutUserDto {
  @IsUUID(4)
  userUUID: string;
  @IsEnum(ConnectPlatformEnum)
  connectPlatform: ConnectPlatform;
  constructor(props?: { userUUID: string; connectPlatform: ConnectPlatform }) {
    if (props) {
      this.userUUID = props.userUUID;
      this.connectPlatform = props.connectPlatform;
    }
  }
}
