import { FindOptionsSelect } from 'typeorm';
import { TongPlaceAttendanceInfo } from '../entities/tong-place-attendance-info.entity';
import { TongPlaceAttendanceInfoDefaultSelect } from './tong-place-attendance-info.default-select';
import { TeamDefaultSelect } from '../../teams/constants/team.default-select';
import { JobTitleDefaultSelect } from '../../job-titles/constants/job-title.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';

export const TongPlaceAttendanceInfoWithTeamAndJobTitleSelect: FindOptionsSelect<TongPlaceAttendanceInfo> =
  {
    ...TongPlaceAttendanceInfoDefaultSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };

export const TongPlaceAttendanceInfoWithUserProfileRelationSelect: FindOptionsSelect<TongPlaceAttendanceInfo> =
  {
    ...TongPlaceAttendanceInfoDefaultSelect,
    user: UserWithProfileWithOutPasswordSelect,
    team: TeamDefaultSelect,
    jobTitle: JobTitleDefaultSelect,
  };
