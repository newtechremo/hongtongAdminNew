import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { Team } from '../../handler/teams/entities/team.entity';
import { TeamDefaultSelect } from '../../handler/teams/constants/team.default-select';

export const findTeam = async (
  teamUUID: string,
  teamsRepository: Repository<Team>,
  queryRunner?: QueryRunner,
): Promise<Team> => {
  const findOneOption: FindOneOptions<Team> = {
    select: TeamDefaultSelect,
    where: { uuid: teamUUID },
  };
  let team: Team;
  if (queryRunner) {
    team = await queryRunner.manager.findOne<Team>(Team, findOneOption);
  } else {
    team = await teamsRepository.findOne(findOneOption);
  }
  if (!team) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} team.`,
    });
  }
  return team;
};
