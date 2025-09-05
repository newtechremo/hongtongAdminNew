import { FindOptionsSelect } from 'typeorm';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { ContractorTeam } from '../entities/contractor-team.entity';

export const ContractorTeamWithTeamSelect: FindOptionsSelect<ContractorTeam> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  team: TeamDefaultSelect,
};
