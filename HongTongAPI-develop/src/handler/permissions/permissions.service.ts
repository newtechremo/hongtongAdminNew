import { BadRequestException, Injectable } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { Equal, QueryRunner } from 'typeorm';
import { HongTongPermissionProfileEntity } from '../../base/hongTongBaseEntity';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import {
  getTongPlaceUUIDFromHongTongAttendanceEntity,
  getUserUUIDFromHongTongAttendanceEntity,
} from '../../utils/UUIDUtils';
import { AgreementsService } from '../agreements/agreements.service';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermissionsService } from '../contractor-permissions/contractor-permissions.service';
import { UpsertContractorPermissionDto } from '../contractor-permissions/dto/upsert-contractor-permission.dto';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PermissionProfileTypeEnum } from '../documents/schemas/review-item.schema';
import { OrganizationQuotaEnum } from '../organization-quota/enums/organization-quota.enum';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { UpsertPartnerCompanyPermissionDto } from '../partner-company-permissions/dto/upsert-partner-company-permission.dto';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionsService } from '../partner-company-permissions/partner-company-permissions.service';
import { ProfilesService } from '../profiles/profiles.service';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermissionProfilesService } from '../team-permission-profiles/team-permission-profiles.service';
import { UpsertTeamPermissionDto } from '../team-permissions/dto/upsert-team-permission.dto';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionsService } from '../team-permissions/team-permissions.service';
import { Team } from '../teams/entities/team.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { UpsertTongPlacePermissionDto } from '../tong-place-permissions/dto/upsert-tong-place-permission.dto';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { UpdateUserHasPermissionAndPermissionProfileByAdminDto } from '../users/dto/update-user-has-permission-info.dto';
import { User } from '../users/entities/user.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { GetAllMergedPermissionsWithProfiles } from './constants/get-all-merged-permissions';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTeamPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from './dto/create-permission-profile.dto';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTeamPermissionDto,
  CreateTongPlacePermissionDto,
} from './dto/create-permission.dto';
import {
  FindMyContractorPermissionProfileDto,
  FindMyPartnerCompanyPermissionProfileDto,
  FindMyTongPlacePermissionProfileDto,
} from './dto/find-my-permission.dto';
import {
  FindContractorPermissionProfileDto,
  FindPartnerCompanyPermissionProfileDto,
  FindTeamPermissionProfileDto,
  FindTongPlacePermissionProfileDto,
} from './dto/find-permission-profile.dto';
import {
  FindContractorPermissionListWithOutRelationDto,
  FindPartnerCompanyPermissionListWithOutRelationDto,
  FindPermissionWithUserUUIDListAndAnnouncementDto,
  FindTongPlacePermissionListWithOutRelationDto,
} from './dto/find-permission-with-announcement.dto';
import {
  FindContractorPermissionDto,
  FindOneTongPlacePermissionByUserUUIDDto,
  FindPartnerCompanyPermissionDto,
  FindTeamPermissionDto,
  FindTongPlacePermissionDto,
} from './dto/find-permission.dto';
import {
  ISynchronizationProfileScopeDto,
  SynchronizationAllProfileDto,
} from './dto/synchronization-all-profile.dto';
import {
  UpdateAffiliationFromTeamToTeamPermissionProfileDto,
  UpdatePermissionProfileDto,
} from './dto/update-permission-profile.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';

@Injectable()
export class PermissionsService {
  constructor(
    private readonly contractorPermissionsService: ContractorPermissionsService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly teamPermissionsService: TeamPermissionsService,
    private readonly teamPermissionProfilesService: TeamPermissionProfilesService,
  ) {}

  async contractorPermissionAndPermissionProfile(
    permissionParams: CreateContractorPermissionDto,
    permissionProfileParams: CreateContractorPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    contractorPermission: ContractorPermission;
    contractorPermissionProfile: ContractorPermissionProfile;
  }> {
    // contractorPermission
    const findContractorPermission =
      await this.contractorPermissionsService.findOneContractorPermission(
        new FindContractorPermissionDto({
          userUUID: permissionParams.userUUID,
          contractorUUID: permissionParams.contractorUUID,
          role: permissionParams.role ? permissionParams.role : undefined,
          state: permissionParams.state ? permissionParams.state : undefined,
        }),
        true,
        queryRunner,
      );
    let contractorPermission: ContractorPermission;
    if (findContractorPermission) {
      if (findContractorPermission.deletedAt) {
        const recoveredContractorPermission =
          await this.contractorPermissionsService.recoverContractorPermission(
            findContractorPermission,
            queryRunner,
          );
        contractorPermission =
          await this.contractorPermissionsService.updateContractorPermission(
            recoveredContractorPermission,
            new UpdatePermissionDto({
              state: PERMISSION_STATE.REQUESTED,
              role: USER_TYPE.COMMON_MEMBER,
              providerUUID: permissionParams.providerUUID,
              jobTitleUUID: permissionParams.jobTitleUUID,
              teamUUID: permissionParams.teamUUID,
            }),
            queryRunner,
          );
      } else {
        contractorPermission =
          await this.contractorPermissionsService.updateContractorPermission(
            findContractorPermission,
            new UpdatePermissionDto(permissionParams),
            queryRunner,
          );
      }
    } else {
      contractorPermission =
        await this.contractorPermissionsService.createContractorPermission(
          permissionParams,
          queryRunner,
        );
    }

    // contractorPermissionProfile
    const findContractorPermissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        new FindContractorPermissionProfileDto(permissionProfileParams),
        true,
        queryRunner,
      );
    let contractorPermissionProfile: ContractorPermissionProfile;
    if (findContractorPermissionProfile) {
      if (findContractorPermissionProfile.deletedAt) {
        const recoveredContractorPermissionProfile =
          await this.contractorPermissionProfilesService.recoverContractorPermissionProfile(
            findContractorPermissionProfile,
            queryRunner,
          );
        contractorPermissionProfile =
          await this.contractorPermissionProfilesService.updateContractorPermissionProfile(
            recoveredContractorPermissionProfile,
            new UpdatePermissionProfileDto({
              ...permissionProfileParams,
              state: contractorPermission.state,
            }),
            queryRunner,
          );
      } else {
        contractorPermissionProfile =
          await this.contractorPermissionProfilesService.updateContractorPermissionProfile(
            findContractorPermissionProfile,
            new UpdatePermissionProfileDto({
              ...permissionProfileParams,
              state: contractorPermission.state,
            }),
            queryRunner,
          );
      }
    } else {
      contractorPermissionProfile =
        await this.contractorPermissionProfilesService.createContractorPermissionProfile(
          permissionProfileParams,
          queryRunner,
        );
    }
    return { contractorPermission, contractorPermissionProfile };
  }
  async partnerCompanyPermissionAndPermissionProfile(
    permissionParams: CreatePartnerCompanyPermissionDto,
    permissionProfileParams: CreatePartnerCompanyPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    partnerCompanyPermission: PartnerCompanyPermission;
    partnerCompanyPermissionProfile: PartnerCompanyPermissionProfile;
  }> {
    // partnerCompanyPermission
    const findPartnerCompanyPermission =
      await this.partnerCompanyPermissionsService.findOnePartnerCompanyPermission(
        new FindPartnerCompanyPermissionDto({
          userUUID: permissionParams.userUUID,
          partnerCompanyUUID: permissionParams.partnerCompanyUUID,
          role: permissionParams.role ? permissionParams.role : undefined,
          state: permissionParams.state ? permissionParams.state : undefined,
        }),
        true,
        queryRunner,
      );
    let partnerCompanyPermission: PartnerCompanyPermission;
    if (findPartnerCompanyPermission) {
      if (findPartnerCompanyPermission.deletedAt) {
        const recoveredPartnerCompanyPermission =
          await this.partnerCompanyPermissionsService.recoverPartnerCompanyPermission(
            findPartnerCompanyPermission,
            queryRunner,
          );
        partnerCompanyPermission =
          await this.partnerCompanyPermissionsService.updatePartnerCompanyPermission(
            recoveredPartnerCompanyPermission,
            new UpdatePermissionDto({
              state: PERMISSION_STATE.REQUESTED,
              role: USER_TYPE.COMMON_MEMBER,
              providerUUID: permissionParams.providerUUID,
              jobTitleUUID: permissionParams.jobTitleUUID,
              teamUUID: permissionParams.teamUUID,
            }),
            queryRunner,
          );
      } else {
        partnerCompanyPermission =
          await this.partnerCompanyPermissionsService.updatePartnerCompanyPermission(
            findPartnerCompanyPermission,
            new UpdatePermissionDto(permissionParams),
            queryRunner,
          );
      }
    } else {
      partnerCompanyPermission =
        await this.partnerCompanyPermissionsService.createPartnerCompanyPermission(
          permissionParams,
          queryRunner,
        );
    }

    // partnerCompanyPermissionProfile
    const findPartnerCompanyPermissionProfile =
      await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
        new FindPartnerCompanyPermissionProfileDto(permissionProfileParams),
        true,
        queryRunner,
      );
    let partnerCompanyPermissionProfile: PartnerCompanyPermissionProfile;
    if (findPartnerCompanyPermissionProfile) {
      if (findPartnerCompanyPermissionProfile.deletedAt) {
        const recoveredPartnerCompanyPermissionProfile =
          await this.partnerCompanyPermissionProfilesService.recoverPartnerCompanyPermissionProfile(
            findPartnerCompanyPermissionProfile,
            queryRunner,
          );
        partnerCompanyPermissionProfile =
          await this.partnerCompanyPermissionProfilesService.updatePartnerCompanyPermissionProfile(
            recoveredPartnerCompanyPermissionProfile,
            new UpdatePermissionProfileDto({
              ...permissionProfileParams,
              state: partnerCompanyPermission.state,
            }),
            queryRunner,
          );
      } else {
        partnerCompanyPermissionProfile =
          await this.partnerCompanyPermissionProfilesService.updatePartnerCompanyPermissionProfile(
            findPartnerCompanyPermissionProfile,
            new UpdatePermissionProfileDto({
              ...permissionProfileParams,
              state: partnerCompanyPermission.state,
            }),
            queryRunner,
          );
      }
    } else {
      partnerCompanyPermissionProfile =
        await this.partnerCompanyPermissionProfilesService.createPartnerCompanyPermissionProfile(
          permissionProfileParams,
          queryRunner,
        );
    }
    return { partnerCompanyPermission, partnerCompanyPermissionProfile };
  }
  async tongPlacePermissionAndPermissionProfile(
    permissionParams: CreateTongPlacePermissionDto,
    permissionProfileParams: CreateTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    tongPlacePermission: TongPlacePermission;
    tongPlacePermissionProfile: TongPlacePermissionProfile;
  }> {
    // tongPlacePermission
    const findTongPlacePermission =
      await this.tongPlacePermissionsService.findOneTongPlacePermission(
        new FindTongPlacePermissionDto({
          userUUID: permissionParams.userUUID,
          tongPlaceUUID: permissionParams.tongPlaceUUID,
          role: permissionParams.role ? permissionParams.role : undefined,
          state: permissionParams.state ? permissionParams.state : undefined,
        }),
        true,
        queryRunner,
      );
    let tongPlacePermission: TongPlacePermission;
    if (findTongPlacePermission) {
      if (findTongPlacePermission.deletedAt) {
        const recoveredTongPlacePermission =
          await this.tongPlacePermissionsService.recoverTongPlacePermission(
            findTongPlacePermission,
            queryRunner,
          );
        tongPlacePermission =
          await this.tongPlacePermissionsService.updateTongPlacePermission(
            recoveredTongPlacePermission,
            new UpdatePermissionDto({
              state: PERMISSION_STATE.REQUESTED,
              role: USER_TYPE.COMMON_MEMBER,
              providerUUID: permissionParams.providerUUID,
              jobTitleUUID: permissionParams.jobTitleUUID,
              teamUUID: permissionParams.teamUUID,
            }),
            queryRunner,
          );
      } else {
        tongPlacePermission =
          await this.tongPlacePermissionsService.updateTongPlacePermission(
            findTongPlacePermission,
            new UpdatePermissionDto(permissionParams),
            queryRunner,
          );
      }
    } else {
      tongPlacePermission =
        await this.tongPlacePermissionsService.createTongPlacePermission(
          permissionParams,
          queryRunner,
        );
    }

    //tongPlacePermissionProfile
    const findTongPlacePermissionProfile =
      await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
        new FindTongPlacePermissionProfileDto(permissionProfileParams),
        true,
        queryRunner,
      );
    let tongPlacePermissionProfile: TongPlacePermissionProfile;
    if (findTongPlacePermissionProfile) {
      if (findTongPlacePermissionProfile.deletedAt) {
        const recoverTongPlacePermissionProfile =
          await this.tongPlacePermissionProfilesService.recoverTongPlacePermissionProfile(
            findTongPlacePermissionProfile,
            queryRunner,
          );
        tongPlacePermissionProfile =
          await this.tongPlacePermissionProfilesService.updateTongPlacePermissionProfile(
            recoverTongPlacePermissionProfile,
            new UpdatePermissionProfileDto({
              ...permissionProfileParams,
              state: tongPlacePermission.state,
            }),
            permissionProfileParams.contractorUUID,
            permissionProfileParams.partnerCompanyUUID,
            queryRunner,
          );
      } else {
        tongPlacePermissionProfile =
          await this.tongPlacePermissionProfilesService.updateTongPlacePermissionProfile(
            findTongPlacePermissionProfile,
            new UpdatePermissionProfileDto({
              ...permissionProfileParams,
              state: tongPlacePermission.state,
            }),
            permissionProfileParams.contractorUUID,
            permissionProfileParams.partnerCompanyUUID,
            queryRunner,
          );
      }
    } else {
      tongPlacePermissionProfile =
        await this.tongPlacePermissionProfilesService.createTongPlacePermissionProfile(
          new CreateTongPlacePermissionProfileDto({
            ...permissionProfileParams,
            contractorUUID: permissionProfileParams.contractorUUID,
            partnerCompanyUUID: permissionProfileParams.partnerCompanyUUID,
          }),
          queryRunner,
        );
    }
    return { tongPlacePermission, tongPlacePermissionProfile };
  }
  async teamPermissionAndPermissionProfile(
    permissionParams: CreateTeamPermissionDto,
    permissionProfileParams: CreateTeamPermissionProfileDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    teamPermission: TeamPermission;
    teamPermissionProfile: TeamPermissionProfile;
  }> {
    const findTeamPermission =
      await this.teamPermissionsService.findOneTeamPermission(
        new FindTeamPermissionDto({
          userUUID: permissionParams.userUUID,
          teamUUID: permissionParams.teamUUID,
          role: permissionParams.role ? permissionParams.role : undefined,
          state: permissionParams.state ? permissionParams.state : undefined,
        }),
        true,
        queryRunner,
      );
    let teamPermission: TeamPermission;
    if (findTeamPermission) {
      if (findTeamPermission.deletedAt) {
        const recoveredTeamPermission =
          await this.teamPermissionsService.recoverTeamPermission(
            findTeamPermission,
            queryRunner,
          );
        teamPermission = await this.teamPermissionsService.updateTeamPermission(
          recoveredTeamPermission,
          new UpdatePermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            providerUUID: permissionParams.providerUUID,
            jobTitleUUID: permissionParams.jobTitleUUID,
          }),
          queryRunner,
        );
      } else {
        teamPermission = await this.teamPermissionsService.updateTeamPermission(
          findTeamPermission,
          new UpdatePermissionDto(permissionParams),
          queryRunner,
        );
      }
    } else {
      teamPermission = await this.teamPermissionsService.createTeamPermission(
        permissionParams,
        queryRunner,
      );
    }

    // teamPermissionProfile
    const findTeamPermissionProfile =
      await this.teamPermissionProfilesService.findOneTeamPermissionProfile(
        new FindTeamPermissionProfileDto(permissionProfileParams),
        true,
        queryRunner,
      );
    let teamPermissionProfile: TeamPermissionProfile;
    if (findTeamPermissionProfile) {
      if (findTeamPermissionProfile.deletedAt) {
        const recoverTeamPermissionProfile =
          await this.teamPermissionProfilesService.recoverTeamPermissionProfile(
            findTeamPermissionProfile,
            queryRunner,
          );
        teamPermissionProfile =
          await this.teamPermissionProfilesService.updateTeamPermissionProfile(
            recoverTeamPermissionProfile,
            new UpdatePermissionProfileDto({
              ...permissionProfileParams,
              state: teamPermission.state,
            }),
            queryRunner,
          );
      } else {
        teamPermissionProfile =
          await this.teamPermissionProfilesService.updateTeamPermissionProfile(
            findTeamPermissionProfile,
            new UpdatePermissionProfileDto({
              ...permissionProfileParams,
              state: teamPermission.state,
            }),
            queryRunner,
          );
      }
    } else {
      teamPermissionProfile =
        await this.teamPermissionProfilesService.createTeamPermissionProfile(
          permissionProfileParams,
          queryRunner,
        );
    }
    return { teamPermission, teamPermissionProfile };
  }

  async upsertContractorPermissionAndPermissionProfile(
    params: FindContractorPermissionDto,
    upsertParams: UpsertContractorPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    const contractorPermission =
      await this.contractorPermissionsService.findOneContractorPermission(
        params,
        false,
        queryRunner,
      );
    if (contractorPermission) {
      const updateContractorPermission =
        await this.contractorPermissionsService.upsertContractorPermission(
          contractorPermission,
          null,
          upsertParams,
          queryRunner,
        );
      // contractor permission profile
      const findContractorPermissionProfileParams =
        new FindContractorPermissionProfileDto({
          userUUID: params.userUUID,
          contractorUUID: params.contractorUUID,
        });
      const contractorPermissionProfile =
        await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
          findContractorPermissionProfileParams,
          false,
          queryRunner,
        );
      const updateContractorPermissionProfile =
        await this.contractorPermissionProfilesService.upsertContractorPermission(
          contractorPermissionProfile,
          updateContractorPermission,
          upsertParams,
          queryRunner,
        );
      return { updateContractorPermission, updateContractorPermissionProfile };
    } else {
      return;
    }
  }
  async upsertPartnerCompanyPermissionAndPermissionProfile(
    params: FindPartnerCompanyPermissionDto,
    upsertParams: UpsertPartnerCompanyPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    const partnerCompanyPermission =
      await this.partnerCompanyPermissionsService.findOnePartnerCompanyPermission(
        params,
        false,
        queryRunner,
      );
    if (partnerCompanyPermission) {
      const updatePartnerCompanyPermission =
        await this.partnerCompanyPermissionsService.upsertPartnerCompanyPermission(
          partnerCompanyPermission,
          null,
          upsertParams,
          queryRunner,
        );
      // partner company permission profile
      const findPartnerCompanyPermissionProfileParams =
        new FindPartnerCompanyPermissionProfileDto({
          userUUID: params.userUUID,
          partnerCompanyUUID: params.partnerCompanyUUID,
        });
      const partnerCompanyPermissionProfile =
        await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
          findPartnerCompanyPermissionProfileParams,
          false,
          queryRunner,
        );
      const updatePartnerCompanyPermissionProfile =
        await this.partnerCompanyPermissionProfilesService.upsertPartnerCompanyPermission(
          partnerCompanyPermissionProfile,
          updatePartnerCompanyPermission,
          upsertParams,
          queryRunner,
        );
      return {
        updatePartnerCompanyPermission,
        updatePartnerCompanyPermissionProfile,
      };
    } else {
      return;
    }
  }
  async upsertTongPlacePermissionAndPermissionProfile(
    params: FindTongPlacePermissionDto,
    upsertParams: UpsertTongPlacePermissionDto,
    contractorUUID?: string,
    partnerCompanyUUID?: string,
    queryRunner?: QueryRunner,
  ) {
    const tongPlacePermission =
      await this.tongPlacePermissionsService.findOneTongPlacePermission(
        params,
        false,
        queryRunner,
      );
    if (tongPlacePermission) {
      const updateTongPlacePermission =
        await this.tongPlacePermissionsService.upsertTongPlacePermission(
          tongPlacePermission,
          null,
          upsertParams,
          queryRunner,
        );
      // tong place permission profile
      const findTongPlacePermissionProfileParams =
        new FindTongPlacePermissionProfileDto({
          userUUID: params.userUUID,
          tongPlaceUUID: params.tongPlaceUUID,
        });
      const tongPlacePermissionProfile =
        await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
          findTongPlacePermissionProfileParams,
          false,
          queryRunner,
        );
      if (contractorUUID) {
        upsertParams.contractorUUID = contractorUUID;
      }
      if (partnerCompanyUUID) {
        upsertParams.partnerCompanyUUID = partnerCompanyUUID;
      }
      const updateTongPlacePermissionProfile =
        await this.tongPlacePermissionProfilesService.upsertTongPlacePermission(
          tongPlacePermissionProfile,
          updateTongPlacePermission,
          upsertParams,
          queryRunner,
        );
      return { updateTongPlacePermission, updateTongPlacePermissionProfile };
    } else {
      return;
    }
  }
  async upsertTeamPermissionAndPermissionProfile(
    params: FindTeamPermissionDto,
    upsertParams: UpsertTeamPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    const teamPermission =
      await this.teamPermissionsService.findOneTeamPermission(
        params,
        false,
        queryRunner,
      );
    if (teamPermission) {
      const updateTeamPermission =
        await this.teamPermissionsService.upsertTeamPermission(
          teamPermission,
          null,
          upsertParams,
          queryRunner,
        );
      // team permission profile
      const findTeamPermissionProfileParams = new FindTeamPermissionProfileDto({
        userUUID: params.userUUID,
        teamUUID: params.teamUUID,
      });
      const teamPermissionProfile =
        await this.teamPermissionProfilesService.findOneTeamPermissionProfile(
          findTeamPermissionProfileParams,
          false,
          queryRunner,
        );
      const updateTeamPermissionProfile =
        await this.teamPermissionProfilesService.upsertTeamPermission(
          teamPermissionProfile,
          updateTeamPermission,
          upsertParams,
          queryRunner,
        );
      return { updateTeamPermission, updateTeamPermissionProfile };
    } else {
      return;
    }
  }

  async updateContractorPermissionAndPermissionProfile(
    contractorPermission: ContractorPermission,
    updateParams: UpdatePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    const updateContractorPermission =
      await this.contractorPermissionsService.updateContractorPermission(
        contractorPermission,
        updateParams,
        queryRunner,
      );
    // contractor permission profile
    const findContractorPermissionProfileParams =
      new FindContractorPermissionProfileDto({
        userUUID:
          contractorPermission.user instanceof User
            ? (contractorPermission.user as User).uuid
            : contractorPermission.user,
        contractorUUID:
          contractorPermission.contractor instanceof Contractor
            ? (contractorPermission.contractor as Contractor).uuid
            : contractorPermission.contractor,
      });
    const findContractorPermissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        findContractorPermissionProfileParams,
        false,
        queryRunner,
      );
    const updateContractorPermissionProfile =
      await this.contractorPermissionProfilesService.updateContractorPermissionProfile(
        findContractorPermissionProfile,
        new UpdatePermissionProfileDto(updateParams),
        queryRunner,
      );
    return { updateContractorPermission, updateContractorPermissionProfile };
  }
  async updatePartnerCompanyPermissionAndPermissionProfile(
    partnerCompanyPermission: PartnerCompanyPermission,
    updateParams: UpdatePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    const updatePartnerCompanyPermission =
      await this.partnerCompanyPermissionsService.updatePartnerCompanyPermission(
        partnerCompanyPermission,
        updateParams,
        queryRunner,
      );
    // contractor permission profile
    const findPartnerCompanyPermissionProfileParams =
      new FindPartnerCompanyPermissionProfileDto({
        userUUID:
          partnerCompanyPermission.user instanceof User
            ? (partnerCompanyPermission.user as User).uuid
            : partnerCompanyPermission.user,
        partnerCompanyUUID:
          partnerCompanyPermission.partnerCompany instanceof PartnerCompany
            ? (partnerCompanyPermission.partnerCompany as PartnerCompany).uuid
            : partnerCompanyPermission.partnerCompany,
      });
    const findPartnerCompanyPermissionProfile =
      await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
        findPartnerCompanyPermissionProfileParams,
        false,
        queryRunner,
      );
    const updatePartnerCompanyPermissionProfile =
      await this.partnerCompanyPermissionProfilesService.updatePartnerCompanyPermissionProfile(
        findPartnerCompanyPermissionProfile,
        new UpdatePermissionProfileDto(updateParams),
        queryRunner,
      );
    return {
      updatePartnerCompanyPermission,
      updatePartnerCompanyPermissionProfile,
    };
  }
  async updateTongPlacePermissionAndPermissionProfile(
    tongPlacePermission: TongPlacePermission,
    updateParams: UpdatePermissionDto,
    contractorUUID?: string,
    partnerCompanyUUID?: string,
    queryRunner?: QueryRunner,
  ) {
    const updateTongPlacePermission =
      await this.tongPlacePermissionsService.updateTongPlacePermission(
        tongPlacePermission,
        updateParams,
        queryRunner,
      );
    // contractor permission profile
    const findTongPlacePermissionProfileParams =
      new FindTongPlacePermissionProfileDto({
        userUUID:
          tongPlacePermission.user instanceof User
            ? (tongPlacePermission.user as User).uuid
            : tongPlacePermission.user,
        tongPlaceUUID:
          tongPlacePermission.tongPlace instanceof TongPlace
            ? (tongPlacePermission.tongPlace as TongPlace).uuid
            : tongPlacePermission.tongPlace,
      });
    const findTongPlacePermissionProfile =
      await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
        findTongPlacePermissionProfileParams,
        false,
        queryRunner,
      );
    const updateTongPlacePermissionProfile =
      await this.tongPlacePermissionProfilesService.updateTongPlacePermissionProfile(
        findTongPlacePermissionProfile,
        new UpdatePermissionProfileDto(updateParams),
        contractorUUID,
        partnerCompanyUUID,
        queryRunner,
      );
    return {
      updateTongPlacePermission,
      updateTongPlacePermissionProfile,
    };
  }
  async updateTeamPermissionAndPermissionProfile(
    teamPermission: TeamPermission,
    updateParams: UpdatePermissionDto,
    queryRunner?: QueryRunner,
  ) {
    const updateTeamPermission =
      await this.teamPermissionsService.updateTeamPermission(
        teamPermission,
        updateParams,
        queryRunner,
      );
    // contractor permission profile
    const findTeamPermissionProfileParams = new FindTeamPermissionProfileDto({
      userUUID:
        teamPermission.user instanceof User
          ? (teamPermission.user as User).uuid
          : teamPermission.user,
      teamUUID:
        teamPermission.team instanceof Team
          ? (teamPermission.team as Team).uuid
          : teamPermission.team,
    });
    const findTeamPermissionProfile =
      await this.teamPermissionProfilesService.findOneTeamPermissionProfile(
        findTeamPermissionProfileParams,
        false,
        queryRunner,
      );
    const updateTeamPermissionProfile =
      await this.teamPermissionProfilesService.updateTeamPermissionProfile(
        findTeamPermissionProfile,
        new UpdatePermissionProfileDto(updateParams),
        queryRunner,
      );
    return {
      updateTeamPermission,
      updateTeamPermissionProfile,
    };
  }

  async updateTeamPermissionProfileAffiliation(
    params: UpdateAffiliationFromTeamToTeamPermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    const teamPermissionProfile =
      await this.teamPermissionProfilesService.updateTeamPermissionProfileAffiliation(
        params,
        queryRunner,
      );
    return { teamPermissionProfile };
  }

  async removeTeamPermissionAndPermissionProfile(
    params: FindTeamPermissionDto,
    queryRunner?: QueryRunner,
  ) {
    const [removedTeamPermission, removedTeamPermissionProfile] =
      await Promise.all([
        this.teamPermissionsService.removeTeamPermission(params, queryRunner),
        this.teamPermissionProfilesService.removeTeamPermissionProfile(
          new FindTeamPermissionProfileDto(params),
          queryRunner,
        ),
      ]);
    return { removedTeamPermission, removedTeamPermissionProfile };
  }

  async findTongPlacePermissionsByUserUUIDListAndAnnouncement(
    paramsDto: FindPermissionWithUserUUIDListAndAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.tongPlacePermissionsService.findPermissionsByUserUUIDListAndAnnouncement(
      paramsDto,
      queryRunner,
    );
  }
  async findPartnerCompanyPermissionsByUserUUIDListAndAnnouncement(
    paramsDto: FindPermissionWithUserUUIDListAndAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.partnerCompanyPermissionsService.findPermissionsByUserUUIDListAndAnnouncement(
      paramsDto,
      queryRunner,
    );
  }
  async findContractorPermissionsByUserUUIDListAndAnnouncement(
    paramsDto: FindPermissionWithUserUUIDListAndAnnouncementDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.contractorPermissionsService.findPermissionsByUserUUIDListAndAnnouncement(
      paramsDto,
      queryRunner,
    );
  }
  async findContractorPermissionsByContractorUUIDAndRoles(
    paramsDto: FindContractorPermissionListWithOutRelationDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.contractorPermissionsService.findContractorPermissionListWithOutRelation(
      paramsDto,
      queryRunner,
    );
  }
  async findPartnerCompanyPermissionsByContractorUUIDAndRoles(
    paramsDto: FindPartnerCompanyPermissionListWithOutRelationDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.partnerCompanyPermissionsService.findPartnerCompanyPermissionListWithOutRelation(
      paramsDto,
      queryRunner,
    );
  }
  async findTongPlacePermissionsByTongPlaceUUIDAndRoles(
    paramsDto: FindTongPlacePermissionListWithOutRelationDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.tongPlacePermissionsService.findTongPlacePermissionListWithOutRelation(
      paramsDto,
      queryRunner,
    );
  }

  async findMyContractorPermissionProfileWithContractorUUID(
    paramsDto: FindMyContractorPermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.contractorPermissionProfilesService.findMyContractorPermissionProfileWithContractorUUID(
      paramsDto,
      queryRunner,
    );
  }
  async findMyPartnerCompanyPermissionProfileWithPartnerCompanyUUID(
    paramsDto: FindMyPartnerCompanyPermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.partnerCompanyPermissionProfilesService.findMyPartnerCompanyPermissionProfileWithPartnerCompanyUUID(
      paramsDto,
      queryRunner,
    );
  }
  async findMyTongPlacePermissionWithTongPlaceUUID(
    paramsDto: FindMyTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    const params = new FindOneTongPlacePermissionByUserUUIDDto();
    params.tongPlaceUUID = paramsDto.tongPlaceUUID;
    params.userUUID = paramsDto.myUUID;
    params.roles = [
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
      USER_TYPE.VIEWER,
      USER_TYPE.COMMON_MEMBER,
    ];
    return await this.tongPlacePermissionsService.findOneTongPlacePermissionByUserUUID(
      params,
      queryRunner,
    );
  }
  async findMyTongPlacePermissionProfileWithTongPlaceUUID(
    paramsDto: FindMyTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.tongPlacePermissionProfilesService.findMyTongPlacePermissionProfileWithTongPlaceUUID(
      paramsDto,
      queryRunner,
    );
  }
  async findMyALLTongPlacePermissionProfile(
    paramsDto: FindTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.tongPlacePermissionProfilesService.findAllUserTongPlacePermissionProfiles(
      paramsDto,
      queryRunner,
    );
  }
  async findMyALLTongPlacePermissionProfileWithTongPlaceRelation(
    paramsDto: FindTongPlacePermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.tongPlacePermissionProfilesService.findAllUserTongPlacePermissionProfilesWithTongPlace(
      paramsDto,
      queryRunner,
    );
  }

  async findContractorPermissionProfilesByPermissionProfileUUIDList(
    permissionProfileUUIDList: string[],
    queryRunner?: QueryRunner,
  ) {
    return await this.contractorPermissionProfilesService.findContractorPermissionProfileWithPermissionProfileUUIDList(
      permissionProfileUUIDList,
      queryRunner,
    );
  }
  async findPartnerCompanyPermissionProfilesByPermissionProfileUUIDList(
    permissionProfileUUIDList: string[],
    queryRunner?: QueryRunner,
  ) {
    return await this.partnerCompanyPermissionProfilesService.findPartnerCompanyPermissionProfileWithPermissionProfileUUIDList(
      permissionProfileUUIDList,
      queryRunner,
    );
  }
  async findTongPlacePermissionProfilesByPermissionProfileUUIDList(
    permissionProfileUUIDList: string[],
    queryRunner?: QueryRunner,
  ) {
    return await this.tongPlacePermissionProfilesService.findTongPlacePermissionProfileWithPermissionProfileUUIDList(
      permissionProfileUUIDList,
      queryRunner,
    );
  }

  async findAllParticipatedPermissionByOrgUUID(
    uuid: string,
    resourceType: OrganizationQuotaEnum,
    queryRunner?: QueryRunner,
  ) {
    if (resourceType === OrganizationQuotaEnum.Contractor) {
      return this.contractorPermissionsService.findAllContractorPermissionByContractorUUID(
        uuid,
        queryRunner,
      );
    } else if (resourceType === OrganizationQuotaEnum.PartnerCompany) {
      return this.partnerCompanyPermissionsService.findAllPartnerCompanyPermissionByPartnerCompanyUUID(
        uuid,
        queryRunner,
      );
    }
    return this.tongPlacePermissionsService.findAllTongPlacePermissionByTongPlaceUUID(
      uuid,
      queryRunner,
    );
  }

  async findMySpecificContractorPermissions(
    userUUID: string,
    contractorUUID: string,
    queryRunner?: QueryRunner,
  ) {
    return this.contractorPermissionsService.findAllContractorPermission(
      new FindContractorPermissionDto({ userUUID, contractorUUID }),
      false,
      queryRunner,
    );
  }
  async findMyAllPartnerCompanyPermissions(
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    return this.partnerCompanyPermissionsService.findMyAllPartnerCompanyPermissionsByUserUUID(
      userUUID,
      queryRunner,
    );
  }
  async findMyAllPartnerCompanyPermissionProfile(
    paramsDto: FindPartnerCompanyPermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    return this.partnerCompanyPermissionProfilesService.findAllUserPartnerCompanyPermissionProfiles(
      paramsDto,
      queryRunner,
    );
  }

  async findMyAllContractorPermissionProfile(
    paramsDto: FindContractorPermissionProfileDto,
    queryRunner?: QueryRunner,
  ) {
    return this.contractorPermissionProfilesService.findAllUserContractorPermissionProfiles(
      paramsDto,
      queryRunner,
    );
  }

  /**
   * 현장 출근 정보 데이터를 기준으로 최초출근일 때 현장 권한 및 권한 프로필 삭제 함수.
   * @param tongPlaceAttendanceInfo
   * @param queryRunner
   */
  async removeTongPlacePermissionAndPermissionProfile(
    tongPlaceAttendanceInfo: TongPlaceAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    if (!tongPlaceAttendanceInfo.isFirstAttendance) return;
    return Promise.all([
      this.tongPlacePermissionsService.removeTongPlacePermissionByAttendanceInfo(
        tongPlaceAttendanceInfo,
        queryRunner,
      ),
      this.tongPlacePermissionProfilesService.removeTongPlacePermissionByAttendanceInfo(
        tongPlaceAttendanceInfo,
        queryRunner,
      ),
    ]);
  }

  /**
   * 시공사 출근 정보 데이터를 기준으로 최초 출근일 때 시공사 권한 및 권한 프로필 삭제 함수.
   * @param contractorAttendanceInfo
   * @param queryRunner
   */
  removeContractorPermissionAndPermissionProfile(
    contractorAttendanceInfo: ContractorAttendanceInfo,
    queryRunner: QueryRunner,
  ) {
    if (!contractorAttendanceInfo.isFirstAttendance) return;
    return Promise.all([
      this.contractorPermissionsService.removeContractorPermissionByAttendanceInfo(
        contractorAttendanceInfo,
        queryRunner,
      ),
      this.contractorPermissionProfilesService.removeContractorPermissionByAttendanceInfo(
        contractorAttendanceInfo,
        queryRunner,
      ),
    ]);
  }

  /**
   * 협력사 출근 정보 데이터를 기준으로 최초 출근일 때 협력사 권한 및 권한 프로필 삭제 함수.
   * @param partnerCompanyAttendanceInfo
   * @param queryRunner
   */
  removePartnerCompanyPermissionAndPermissionProfile(
    partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo,
    queryRunner?: QueryRunner,
  ) {
    if (!partnerCompanyAttendanceInfo.isFirstAttendance) return;
    return Promise.all([
      this.partnerCompanyPermissionsService.removePartnerCompanyPermissionByAttendanceInfo(
        partnerCompanyAttendanceInfo,
        queryRunner,
      ),
      this.partnerCompanyPermissionProfilesService.removePartnerCompanyPermissionByAttendanceInfo(
        partnerCompanyAttendanceInfo,
        queryRunner,
      ),
    ]);
  }

  findMyAllTongPlacePermissions(userUUID: string, queryRunner: QueryRunner) {
    return this.tongPlacePermissionsService.findTongPlacePermissionByOnlyUserUUID(
      userUUID,
      queryRunner,
    );
  }
  findMyAllContractorPermissions(userUUID: string, queryRunner: QueryRunner) {
    return this.contractorPermissionsService.findOneContractorPermissionByOnlyUserUUID(
      userUUID,
      queryRunner,
    );
  }
  async getAllMergedPermissionsWithProfiles(
    userUUID: string,
    queryRunner: QueryRunner,
  ): Promise<GetAllMergedPermissionsWithProfiles> {
    return await queryRunner.manager.query<GetAllMergedPermissionsWithProfiles>(
      `SELECT mergedPermissions.*, tong_place.name as tongPlaceName FROM (SELECT permissions.type AS permissionType,
permissions.uuid AS permissionUUID, 
permissions.userUUID AS userUUID, 
permissions.role AS role,
permissions.state AS state, 
permissions.resourceUUID AS permissionResourceUUID,
permissionProfiles.permissionProfileType AS permissionProfileType,
permissionProfiles.uuid AS permissionProfileUUID,
permissionProfiles.name AS name,
permissionProfiles.birthDay AS birthDay,
permissionProfiles.gender AS gender,
permissionProfiles.phone AS phone,
permissionProfiles.affiliation AS affiliation
FROM
(
    SELECT 'TongPlacePermission' AS type, uuid, userUUID, role, tongPlaceUUID AS resourceUUID, state 
    FROM tong_place_permission
    WHERE userUUID = ?
    UNION ALL
    SELECT 'PartnerCompanyPermission' AS type, uuid, userUUID, role, partnerCompanyUUID AS resourceUUID, state
    FROM partner_company_permission
    WHERE userUUID = ?
    UNION ALL
    SELECT 'ContractorPermission' AS type, uuid, userUUID, role, contractorUUID AS resourceUUID, state 
    FROM contractor_permission
    WHERE userUUID = ?
) AS permissions
LEFT JOIN
(
    SELECT 'TongPlacePermission' AS type, 'TongPlacePermissionProfile' AS permissionProfileType, uuid, userUUID, tongPlaceUUID AS resourceUUID, name, birthDay, gender, phone, affiliation
    FROM tong_place_permission_profile
    WHERE userUUID = ?
    UNION ALL
    SELECT 'PartnerCompanyPermission' AS type, 'PartnerCompanyPermissionProfile' AS permissionProfileType, uuid, userUUID, partnerCompanyUUID AS resourceUUID, name, birthDay, gender, phone, affiliation
    FROM partner_company_permission_profile
    WHERE userUUID = ?
    UNION ALL
    SELECT 'ContractorPermission' AS type, 'ContractorPermissionProfile' AS permissionProfileType, uuid, userUUID, contractorUUID AS resourceUUID, name, birthDay, gender, phone, affiliation
    FROM contractor_permission_profile
    WHERE userUUID = ?
) AS permissionProfiles
ON permissions.userUUID = permissionProfiles.userUUID
AND permissions.resourceUUID = permissionProfiles.resourceUUID
AND permissions.type = permissionProfiles.type) mergedPermissions LEFT OUTER JOIN tong_place ON mergedPermissions.permissionResourceUUID = tong_place.uuid ;
`,
      [userUUID, userUUID, userUUID, userUUID, userUUID, userUUID],
    );
  }

  async updatePermissionRoleAndStateByAdmin(
    params: UpdateUserHasPermissionAndPermissionProfileByAdminDto,
    queryRunner?: QueryRunner,
  ) {
    const { permissionDto, permissionProfileDto } = params;
    const { permissionUUID, type, userUUID, state, role } = permissionDto;
    const { permissionProfileUUID } = permissionProfileDto;

    const updateData = { state, role };
    const updatePermissionProfileData = { state };
    if (type === 'ContractorPermission') {
      await Promise.all([
        this.contractorPermissionsService.update(
          {
            uuid: Equal(permissionUUID),
            user: Equal(userUUID),
          },
          updateData as { state: PERMISSION_STATE; role: USER_TYPE },
          queryRunner,
        ),
        this.contractorPermissionProfilesService.update(
          {
            uuid: Equal(permissionProfileUUID),
            user: Equal(userUUID),
          },
          updatePermissionProfileData as { state: PERMISSION_STATE },
          queryRunner,
        ),
      ]);
      return this.contractorPermissionsService.findOne({
        where: {
          uuid: Equal(permissionUUID),
          user: Equal(userUUID),
        },
      });
    } else if (type === 'PartnerCompanyPermission') {
      await Promise.all([
        this.partnerCompanyPermissionsService.update(
          {
            uuid: Equal(permissionUUID),
            user: Equal(userUUID),
          },
          updateData as { state: PERMISSION_STATE; role: USER_TYPE },
          queryRunner,
        ),
        this.partnerCompanyPermissionProfilesService.update(
          {
            uuid: Equal(permissionProfileUUID),
            user: Equal(userUUID),
          },
          updatePermissionProfileData as { state: PERMISSION_STATE },
          queryRunner,
        ),
      ]);
      return this.partnerCompanyPermissionsService.findOne({
        where: {
          uuid: Equal(permissionUUID),
          user: Equal(userUUID),
        },
      });
    }
    console.log(
      `userUUID: ${userUUID} permissionUUID: ${permissionUUID} permissionProfileUUID: ${permissionProfileUUID}`,
    );
    const [permissionUpdateResult, permissionProfileUpdateResult] =
      await Promise.all([
        this.tongPlacePermissionsService.update(
          {
            uuid: Equal(permissionUUID),
            user: Equal(userUUID),
          },
          updateData as { state: PERMISSION_STATE; role: USER_TYPE },
          queryRunner,
        ),
        this.tongPlacePermissionProfilesService.update(
          {
            uuid: Equal(permissionProfileUUID),
            userUUID: Equal(userUUID),
          },
          updatePermissionProfileData as { state: PERMISSION_STATE },
          queryRunner,
        ),
      ]);
    console.log(permissionUpdateResult);
    console.log(permissionProfileUpdateResult);
    return this.tongPlacePermissionsService.findOne({
      where: {
        uuid: Equal(permissionUUID),
        user: Equal(userUUID),
      },
    });
  }

  async synchronizeProfilesByScopeForTodayAttendance(
    paramDto: SynchronizationAllProfileDto,
    todayTongPlaceAttendance: TongPlaceAttendance,
    agreementsService: AgreementsService,
    profilesService: ProfilesService,
    queryRunner?: QueryRunner,
  ) {
    const copiedPlainParams = instanceToPlain(paramDto);
    const { tongPlaceUUID, userUUID, scopeParamList } = copiedPlainParams;
    if (
      userUUID !==
        getUserUUIDFromHongTongAttendanceEntity(todayTongPlaceAttendance) ||
      tongPlaceUUID !==
        getTongPlaceUUIDFromHongTongAttendanceEntity(todayTongPlaceAttendance)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid TongPlacePermissionProfile`,
      });
    const organizationUUID =
      this.parseAttendanceCompanyUUIDFromTongPlaceAttendance(
        todayTongPlaceAttendance,
      );
    const findSynchronizationTargetPermissionProfileTasks =
      this.createFindSynchronizationTargetPermissionProfileTasks(
        userUUID,
        tongPlaceUUID,
        organizationUUID,
        scopeParamList[0],
        queryRunner,
      );
    const userProfile = await profilesService.findProfile(
      userUUID,
      false,
      queryRunner,
    );
    const [tongPlacePermissionProfile, otherOrganizationPermissionProfile] =
      await Promise.all(findSynchronizationTargetPermissionProfileTasks);
    if (!tongPlacePermissionProfile)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid access. not found TongPlace Permission Profile`,
      });
    if (!otherOrganizationPermissionProfile) {
      return { tongPlacePermissionProfile, otherOrganizationPermissionProfile };
    }
    if (
      otherOrganizationPermissionProfile instanceof TongPlacePermissionProfile
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid access. not need synchronization Permission Profile`,
      });

    const agreements =
      await agreementsService.findAgreementsByPermissionProfileUUID(
        otherOrganizationPermissionProfile.uuid,
        ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
        queryRunner,
      );
    tongPlacePermissionProfile.name = userProfile.name;
    tongPlacePermissionProfile.address = userProfile.address;
    tongPlacePermissionProfile.addressDetail = userProfile.addressDetail;
    tongPlacePermissionProfile.nationality = userProfile.nationality;
    tongPlacePermissionProfile.birthDay = userProfile.birthDay;
    tongPlacePermissionProfile.gender = userProfile.gender;
    tongPlacePermissionProfile.emergencyContactName =
      userProfile.emergencyContactName;
    tongPlacePermissionProfile.emergencyContactGender =
      userProfile.emergencyContactGender;
    tongPlacePermissionProfile.emergencyContactPhone =
      userProfile.emergencyContactPhone;
    tongPlacePermissionProfile.emergencyContactLocale =
      userProfile.emergencyContactLocale;
    tongPlacePermissionProfile.emergencyContactRelation =
      userProfile.emergencyContactRelation;
    tongPlacePermissionProfile.representativeIndustry =
      userProfile.representativeIndustry;
    tongPlacePermissionProfile.career = userProfile.career;
    tongPlacePermissionProfile.bloodType = userProfile.bloodType;
    tongPlacePermissionProfile.dailySmoking = userProfile.dailySmoking;
    tongPlacePermissionProfile.weeklyDrinking = userProfile.weeklyDrinking;
    tongPlacePermissionProfile.oneTimeAlcoholDrink =
      userProfile.oneTimeAlcoholDrink;
    tongPlacePermissionProfile.highestBloodPressure =
      userProfile.highestBloodPressure;
    tongPlacePermissionProfile.lowestBloodPressure =
      userProfile.lowestBloodPressure;
    tongPlacePermissionProfile.underlyingDiseases =
      userProfile.underlyingDiseases;

    otherOrganizationPermissionProfile.name = userProfile.name;
    otherOrganizationPermissionProfile.address = userProfile.address;
    otherOrganizationPermissionProfile.addressDetail =
      userProfile.addressDetail;
    otherOrganizationPermissionProfile.nationality = userProfile.nationality;
    otherOrganizationPermissionProfile.birthDay = userProfile.birthDay;
    otherOrganizationPermissionProfile.gender = userProfile.gender;
    otherOrganizationPermissionProfile.emergencyContactName =
      userProfile.emergencyContactName;
    otherOrganizationPermissionProfile.emergencyContactGender =
      userProfile.emergencyContactGender;
    otherOrganizationPermissionProfile.emergencyContactPhone =
      userProfile.emergencyContactPhone;
    otherOrganizationPermissionProfile.emergencyContactLocale =
      userProfile.emergencyContactLocale;
    otherOrganizationPermissionProfile.emergencyContactRelation =
      userProfile.emergencyContactRelation;
    otherOrganizationPermissionProfile.representativeIndustry =
      userProfile.representativeIndustry;
    otherOrganizationPermissionProfile.career = userProfile.career;
    otherOrganizationPermissionProfile.bloodType = userProfile.bloodType;
    otherOrganizationPermissionProfile.dailySmoking = userProfile.dailySmoking;
    otherOrganizationPermissionProfile.weeklyDrinking =
      userProfile.weeklyDrinking;
    otherOrganizationPermissionProfile.oneTimeAlcoholDrink =
      userProfile.oneTimeAlcoholDrink;
    otherOrganizationPermissionProfile.highestBloodPressure =
      userProfile.highestBloodPressure;
    otherOrganizationPermissionProfile.lowestBloodPressure =
      userProfile.lowestBloodPressure;
    otherOrganizationPermissionProfile.underlyingDiseases =
      userProfile.underlyingDiseases;
    if (
      otherOrganizationPermissionProfile instanceof ContractorPermissionProfile
    ) {
      await Promise.all([
        this.tongPlacePermissionProfilesService.update(
          { uuid: tongPlacePermissionProfile.uuid },
          tongPlacePermissionProfile,
          queryRunner,
        ),
        this.contractorPermissionProfilesService.update(
          { uuid: otherOrganizationPermissionProfile.uuid },
          otherOrganizationPermissionProfile,
          queryRunner,
        ),
      ]);
      return { tongPlacePermissionProfile, otherOrganizationPermissionProfile };
    }
    await Promise.all([
      this.tongPlacePermissionProfilesService.update(
        { uuid: tongPlacePermissionProfile.uuid },
        tongPlacePermissionProfile,
        queryRunner,
      ),
      this.partnerCompanyPermissionProfilesService.update(
        { uuid: otherOrganizationPermissionProfile.uuid },
        otherOrganizationPermissionProfile,
        queryRunner,
      ),
    ]);
    return {
      tongPlacePermissionProfile,
      otherOrganizationPermissionProfile:
        otherOrganizationPermissionProfile as PartnerCompanyPermissionProfile,
    };
  }

  private createFindSynchronizationTargetPermissionProfileTasks(
    userUUID: string,
    tongPlaceUUID: string,
    organizationUUID: string,
    scopeParam: ISynchronizationProfileScopeDto,
    queryRunner?: QueryRunner,
  ) {
    const tasks: Array<Promise<HongTongPermissionProfileEntity>> = [
      this.tongPlacePermissionProfilesService.findMyTongPlacePermissionProfileWithTongPlaceUUID(
        new FindMyTongPlacePermissionProfileDto({
          myUUID: userUUID,
          tongPlaceUUID,
        }),
        queryRunner,
      ),
    ];
    if (
      scopeParam.scope !==
        PermissionProfileTypeEnum.ContractorPermissionProfile &&
      scopeParam.scope !==
        PermissionProfileTypeEnum.PartnerCompanyPermissionProfile
    )
      return tasks;
    if (
      scopeParam.scope === PermissionProfileTypeEnum.ContractorPermissionProfile
    ) {
      tasks.push(
        this.contractorPermissionProfilesService.findMyContractorPermissionProfileWithContractorUUID(
          new FindMyContractorPermissionProfileDto({
            myUUID: userUUID,
            contractorUUID: organizationUUID,
          }),
          queryRunner,
        ),
      );
      return tasks;
    }
    tasks.push(
      this.partnerCompanyPermissionProfilesService.findMyPartnerCompanyPermissionProfileWithPartnerCompanyUUID(
        new FindMyPartnerCompanyPermissionProfileDto({
          myUUID: userUUID,
          partnerCompanyUUID: organizationUUID,
        }),
        queryRunner,
      ),
    );
    return tasks;
  }

  private parseAttendanceCompanyUUIDFromTongPlaceAttendance(
    todayTongPlaceAttendance: TongPlaceAttendance,
  ) {
    switch (todayTongPlaceAttendance.affiliatedCompanyType) {
      case ATTENDANCE_COMPANY_TYPE.CONTRACTOR:
        return todayTongPlaceAttendance.contractorUUID;
      case ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY:
        return todayTongPlaceAttendance.partnerCompanyUUID;
      case ATTENDANCE_COMPANY_TYPE.TONG_PLACE:
        return getTongPlaceUUIDFromHongTongAttendanceEntity(
          todayTongPlaceAttendance,
        );
    }
  }
}
