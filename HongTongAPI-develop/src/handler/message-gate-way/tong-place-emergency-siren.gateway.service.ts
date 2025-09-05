import { Inject, Injectable } from '@nestjs/common';
import {
  TONG_PLACE_ATTENDANCES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { RemoLogger } from '../../logger/RemoLogger';
import { ConfigService } from '@nestjs/config';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import {
  BroadCastIsEscapeUpdatedSingleEscapeTargetDto,
  BroadCastLocationUpdatedSingleEscapeTargetDto,
  sendEmergencySirenDto,
} from './dto/actions/tong-place-attendances-action.dto';
import { SendMessagesEvents } from './events/send/tong-places.events';
import { RootGateway } from './root.gateway';
import { platformRoomIdGenerator } from './utils/platform-room-id-generator';
import { WsException } from '@nestjs/websockets';
import { SendLocationsEvents } from './events/send/locations.events';
import { instanceToPlain } from 'class-transformer';
import { MongoDocumentToJson } from '../../utils/mongo-document-to-json';
import {
  AccidentState,
  AccidentStateName,
} from '../emergency-sirens/enum/emergency-siren.enum';
import { EscapeTargetDocument } from '../emergency-sirens/schemas/escape-target.schema';
import { MessageBaseDto } from './dto/message.dto';
import { EmergencySirenDocument } from '../emergency-sirens/schemas/emergency-siren.schema';
import { EmergencySirenSettingsEntity } from '../emergency-sirens/entities/emergency-siren-setting.entity';

@Injectable()
export class TongPlaceEmergencySirenGateWayService {
  constructor(
    private readonly rootGateWay: RootGateway,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    private readonly logger: RemoLogger,
    private readonly configService: ConfigService,
    @Inject(TONG_PLACE_ATTENDANCES_REPOSITORY)
    private tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>,
  ) {}

  async sendEmergencySirenIssued(param: sendEmergencySirenDto): Promise<
    | {
        emergencySiren: EmergencySirenDocument;
        message: MessageBaseDto;
      }
    | undefined
  > {
    const { server } = param.server;
    if (
      param.emergencySiren.accidentState !== AccidentState.Activating ||
      param.emergencySiren.accidentStateName !== AccidentStateName.Activating
    )
      return;
    const tongPlaceUUID = param.emergencySiren.tongPlaceUUID;
    const payload = {
      emergencySiren: MongoDocumentToJson(param.emergencySiren),
      message: param.message,
    };
    try {
      server
        .in(platformRoomIdGenerator(tongPlaceUUID))
        .emit(SendMessagesEvents['EmergencySiren:Activate'], payload);
      return payload;
    } catch (e) {
      this.logger.error(e);
      throw new WsException(e);
    }
  }
  async sendEmergencySirenDeactivate(param: sendEmergencySirenDto): Promise<
    | {
        emergencySiren: EmergencySirenDocument;
        message: MessageBaseDto;
      }
    | undefined
  > {
    const { server } = param.server;
    if (
      param.emergencySiren.accidentState !== AccidentState.DeActivated ||
      param.emergencySiren.accidentStateName !== AccidentStateName.DeActivated
    )
      return;
    const tongPlaceUUID = param.emergencySiren.tongPlaceUUID;
    const payload = {
      emergencySiren: MongoDocumentToJson(param.emergencySiren),
      message: param.message,
    };
    try {
      server
        .in(platformRoomIdGenerator(tongPlaceUUID))
        .emit(SendMessagesEvents['EmergencySiren:DeActivate'], payload);
      return payload;
    } catch (e) {
      this.logger.error(e);
      throw new WsException(e);
    }
  }

  async broadCastLocationUpdatedSingleEscapeTargetInfo(
    param: BroadCastLocationUpdatedSingleEscapeTargetDto,
  ): Promise<
    { escapeTarget: EscapeTargetDocument; message: MessageBaseDto } | undefined
  > {
    const { server } = param.server;
    const tongPlaceUUID = param.escapeTarget.tongPlaceUUID;
    const payload = {
      escapeTarget: MongoDocumentToJson(param.escapeTarget),
      message: param.message,
    };
    try {
      server
        .in(platformRoomIdGenerator(tongPlaceUUID))
        .emit(SendLocationsEvents['Locations:BroadCastSingle'], payload);
      return payload;
    } catch (e) {
      this.logger.error(e);
      throw new WsException(e);
    }
  }
  async broadCastIsEscapeUpdatedSingleEscapeTargetInfo(
    param: BroadCastIsEscapeUpdatedSingleEscapeTargetDto,
  ):
    | Promise<{
        escapeTarget: EscapeTargetDocument;
        emergencySirenDocument: EmergencySirenDocument;
        emergencySirenSetting: EmergencySirenSettingsEntity | Record<any, any>;
        message: MessageBaseDto;
      }>
    | undefined {
    const { server } = param.server;
    const tongPlaceUUID = param.escapeTarget.tongPlaceUUID;
    const payload = {
      escapeTarget: MongoDocumentToJson(param.escapeTarget),
      emergencySirenDocument: MongoDocumentToJson(param.emergencySirenDocument),
      emergencySirenSetting: instanceToPlain(param.emergencySirenSetting),
      message: param.message,
    };
    try {
      server
        .in(platformRoomIdGenerator(tongPlaceUUID))
        .emit(SendMessagesEvents['IsEscape:BroadCastSingle'], payload);
      return payload;
    } catch (e) {
      this.logger.error(e);
      throw new WsException(e);
    }
  }
}
