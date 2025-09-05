import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  TEAMS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlaceTeam } from './entities/tong-place-team.entity';
import { FindManyOptions, QueryRunner, Repository } from 'typeorm';
import { Team } from '../teams/entities/team.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { CreateTongPlaceTeamDto } from './dto/create-tong-place-team.dto';

@Injectable()
export class TongPlaceTeamsService {
  constructor(
    @Inject(TONG_PLACE_TEAMS_REPOSITORY)
    private tongPlaceTeamsRepository: Repository<TongPlaceTeam>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
  ) {}

  async findRelation(
    teamUUID: string,
    tongPlaceUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<{
    team: Team;
    tongPlace: TongPlace;
  }> {
    let team: Team;
    let tongPlace: TongPlace;
    if (queryRunner) {
      [team, tongPlace] = await Promise.all([
        queryRunner.manager.findOne<Team>(Team, {
          where: {
            uuid: teamUUID,
          },
        }),
        queryRunner.manager.findOne<TongPlace>(TongPlace, {
          where: {
            uuid: tongPlaceUUID,
          },
        }),
      ]);
    } else {
      [team, tongPlace] = await Promise.all([
        this.teamsRepository.findOne({
          where: {
            uuid: teamUUID,
          },
        }),
        this.tongPlacesRepository.findOne({
          where: {
            uuid: tongPlaceUUID,
          },
        }),
      ]);
    }
    if (!team) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} team.`,
      });
    }
    if (!tongPlace) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
      });
    }
    return { team, tongPlace };
  }

  async createTongPlaceTeam(
    params: CreateTongPlaceTeamDto,
    queryRunner?: QueryRunner,
  ) {
    const { team, tongPlace } = await this.findRelation(
      params.teamUUID,
      params.tongPlaceUUID,
      queryRunner,
    );
    if (queryRunner) {
      const tongPlaceTeam = queryRunner.manager.create(TongPlaceTeam);
      tongPlaceTeam.team = team;
      tongPlaceTeam.tongPlace = Promise.resolve(tongPlace);
      await queryRunner.manager.save(TongPlaceTeam, tongPlaceTeam);
      return tongPlaceTeam;
    } else {
      const tongPlaceTeam = this.tongPlaceTeamsRepository.create();
      tongPlaceTeam.team = team;
      tongPlaceTeam.tongPlace = Promise.resolve(tongPlace);
      await tongPlaceTeam.save();
      return tongPlaceTeam;
    }
  }

  async getTeamCount(tongPlaceUUID: string, queryRunner?: QueryRunner) {
    const findManyOptions: FindManyOptions<TongPlaceTeam> = {
      select: {
        uuid: true,
        tongPlaceUUID: true,
        tongPlace: true,
      },
      where: {
        tongPlaceUUID,
      },
      withDeleted: false,
    };
    if (queryRunner) {
      return await queryRunner.manager.count(TongPlaceTeam, findManyOptions);
    }
    return await this.tongPlaceTeamsRepository.count(findManyOptions);
  }
}
