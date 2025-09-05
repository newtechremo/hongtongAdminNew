import {
  ContractorAttendanceWithPKSelect,
  ContractorAttendanceDefaultSelect,
} from './contractor-attendance.default-select';
import { FindOptionsSelect } from 'typeorm';
import { ContractorAttendance } from '../entities/contractor-attendance.entity';
import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { ContractorDefaultSelect } from '../../contractors/constants/contractor.default-select';
import { TongPlaceDefaultSelect } from '../../tong-places/constants/tong-place.default-select';

export const ContractorAttendanceWithRelationSelect: FindOptionsSelect<ContractorAttendance> =
  {
    ...ContractorAttendanceDefaultSelect,
    contractor: ContractorDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
    tongPlace: TongPlaceDefaultSelect,
  };

export const ContractorAttendanceWithUserTeamSelect: FindOptionsSelect<ContractorAttendance> =
  {
    ...ContractorAttendanceWithPKSelect,
    user: UserWithoutPasswordSelect,
    team: TeamDefaultSelect,
  };
