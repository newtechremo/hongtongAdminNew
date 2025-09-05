import { Inject, Injectable } from '@nestjs/common';
import { USERS_REPOSITORY } from '../../constants/ProvideConstants';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { RemoLogger } from '../../logger/RemoLogger';
import { ConfigService } from '@nestjs/config';
import { LocationActionsDto } from './dto/actions/location-actions-payload.dto';
import { ClientSession } from 'mongoose';
import { AddLocationsToEscapeTargetUserDto } from '../emergency-sirens/dto/target-user.dto';
import { EscapeTargetUsersDto } from './dto/actions/escape-target-users-payload.dto';

@Injectable()
export class UserLocationGateWayService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    private readonly logger: RemoLogger,
    private readonly configService: ConfigService,
  ) {}
  async addAttendanceApprovedUsersInTongPlace(params: any) {
    return null;
  }
  async addGeolocationPointsToTargetUser(
    actionsDto: LocationActionsDto,
    ack?: (args?: any) => void,
    session?: ClientSession,
  ) {
    const { points, emergencySirenTargetUsersService, emergencySirenId } =
      actionsDto;
    const { client } = actionsDto.client;
    const userUUID = client.decodedToken.user.uuid;
    /**
     * 파라미터로 받은 emergencySirensService 로 client.decodedToken.user.user 로 전달받은 유저의 UUID 와 points 넘겨서
     * 대상유저의 위치 정보리스트에 업데이트 하도록 한다.
     * 업데이트 완료 후 client 에게 ack 보낸다.
     * 그리고 server.room('현장 uuid') 로 해당 유저 마지막 point broadcast 한다.
     * 마지막으로 업데이트 된 결과를 return 한다.
     */
    const updatedEscapeTargetDocument =
      await emergencySirenTargetUsersService.addLocationHistoryToUser(
        new AddLocationsToEscapeTargetUserDto({
          points,
          userUUID,
          emergencySirenId,
        }),
        session,
      );
    return updatedEscapeTargetDocument;
  }

  async getEscapeTargetUsersByEmergencySirenId(
    params: EscapeTargetUsersDto,
    session?: ClientSession,
  ) {
    const { emergencySirenId, emergencySirenTargetUsersService } = params;
    return await emergencySirenTargetUsersService.findEscapeTargetUserByEmergencySirenId(
      emergencySirenId,
      session,
    );
  }
}
