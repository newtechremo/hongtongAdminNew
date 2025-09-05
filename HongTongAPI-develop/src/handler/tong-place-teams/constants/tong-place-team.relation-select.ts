import { FindOptionsSelect } from 'typeorm';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { TongPlaceTeam } from '../entities/tong-place-team.entity';

export const TongPlaceTeamWithTeamSelect: FindOptionsSelect<TongPlaceTeam> = {
  id: true,
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  team: TeamDefaultSelect,
};
