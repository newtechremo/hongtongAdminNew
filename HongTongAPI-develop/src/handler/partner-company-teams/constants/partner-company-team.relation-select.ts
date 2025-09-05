import { FindOptionsSelect } from 'typeorm';
import { PartnerCompanyTeam } from '../entities/partner-company-team.entity';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';

export const PartnerCompanyTeamWithTeamSelect: FindOptionsSelect<PartnerCompanyTeam> =
  {
    id: true,
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    team: TeamDefaultSelect,
  };
