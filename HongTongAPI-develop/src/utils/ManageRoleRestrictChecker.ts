import { ManageContractorPermissionBodyDto } from '../handler/contractor-permissions/dto/manage-contractor-permission.dto';
import { USER_TYPE } from '../handler/users/enum/user-type.enum';
import { ForbiddenException } from '@nestjs/common';
import { FORBIDDEN_RESPONSE_MESSAGE } from '../constants/ErrorDescriptionConstants';
import {
  AccessAllowedRoleListForCoOwner,
  AccessAllowedRoleListForManager,
  AccessAllowedRoleListForOwner,
  HierarchyStrengthRoleMap,
  RoleHierarchyStrengthMap,
} from '../constants/RoleListForDocsConstants';
import { TRole, TRoleGuardParam } from '../guard/dto/role-guard.dto';
import { CreatePermissionDto } from '../handler/permissions/dto/create-permission.dto';
import { HongTongPermissionEntity } from '../base/hongTongBaseEntity';
import { ManagePartnerCompanyPermissionBodyDto } from '../handler/partner-company-permissions/dto/manage-partner-company-permission.dto';
import { ManageTongPlacePermissionBodyDto } from '../handler/tong-place-permissions/dto/manage-tong-place-permission.dto';

export const isNotAllowedOwnerRestrictCondition = (
  upsertContractorPermissionDto: CreatePermissionDto,
  contractorOwnerPermissionList: HongTongPermissionEntity[],
  body:
    | ManageContractorPermissionBodyDto
    | ManagePartnerCompanyPermissionBodyDto
    | ManageTongPlacePermissionBodyDto,
) => {
  if (contractorOwnerPermissionList.length === 1) {
    if (
      upsertContractorPermissionDto.providerUUID ===
      upsertContractorPermissionDto.userUUID
    ) {
      if (body.role) {
        if (body.role !== USER_TYPE.OWNER)
          throw new ForbiddenException({
            message: `${FORBIDDEN_RESPONSE_MESSAGE} organization resource must have at least one owner permission.`,
          });
        /**
         * Owner 는 한명이상 존재 해야함.
         * role 세팅을 하지만 본인 Owner 롤을 덮어씌우는 경우이므로 상관 없음.
         */

        return false;
      }
      /**
       * Owner 는 한명이상 존재 해야함.
       * role 변경은 하지 않고 단순 정보 변경이므로 상관 없음.
       */
      return false;
    }
    /**
     * Owner 는 한명이상 존재 해야함.
     * 타인에 대한 정보 변경임. 본인이 owner 인경우에 대해서 변경이 일어날 수 없으므로 문제 없음.
     */
    return false;
  } else if (contractorOwnerPermissionList.length > 1) {
    return false;
  }
  return true;
};
export const isBeyondAuthority = (
  permission: HongTongPermissionEntity,
  requesterContractorPermission: string[],
) => {
  const existRequesterPermission = requesterContractorPermission.find(
    (value) => value !== USER_TYPE.VIEWER,
  );
  if (existRequesterPermission) {
    if (!permission) return false;
    const existRequesterPermissionPosition =
      AccessAllowedRoleListForOwner.findIndex(
        (value) => value === existRequesterPermission,
      );
    const targetUserPermissionPosition =
      AccessAllowedRoleListForOwner.findIndex(
        (value) => value === permission.role,
      );
    return targetUserPermissionPosition < existRequesterPermissionPosition;
  }
  return false;
};
export const isIncludeUserRoleFromRoleGuardParam = (
  existUserResourcePermissions: TRole[],
  roleGuardParam: TRoleGuardParam,
) => {
  if (!existUserResourcePermissions || !roleGuardParam) return false;
  return !!existUserResourcePermissions.find((userRole) => {
    return roleGuardParam.roles.find((allowRole) => allowRole === userRole);
  });
};
export const isUserRoleIsGreaterThanRestrictRole = (
  existUserResourcePermissions: TRole[],
  roleGuardParam: TRoleGuardParam,
) => {
  if (!existUserResourcePermissions || !roleGuardParam) return false;
  let isRoleGuardParamMaxHierarchyStrength =
    RoleHierarchyStrengthMap[USER_TYPE.COMMON_MEMBER];
  let isUserMaxHierarchyStrength =
    RoleHierarchyStrengthMap[USER_TYPE.COMMON_MEMBER];
  roleGuardParam.roles.forEach((role) => {
    if (isRoleGuardParamMaxHierarchyStrength < RoleHierarchyStrengthMap[role])
      isRoleGuardParamMaxHierarchyStrength = RoleHierarchyStrengthMap[role];
  });
  existUserResourcePermissions.forEach((role) => {
    if (isUserMaxHierarchyStrength < RoleHierarchyStrengthMap[role])
      isUserMaxHierarchyStrength = RoleHierarchyStrengthMap[role];
  });
  // console.log(
  //   `isRoleGuardParamMaxHierarchyStrength: ${isRoleGuardParamMaxHierarchyStrength} isUserMaxHierarchyStrength: ${isUserMaxHierarchyStrength}`,
  // );
  return isUserMaxHierarchyStrength > isRoleGuardParamMaxHierarchyStrength;
};
export const isManageAllowedRole = (
  permissions: TRole[],
  settingRole: TRole,
) => {
  if (!permissions) return false;
  if (permissions.includes(USER_TYPE.OWNER)) {
    const exist = AccessAllowedRoleListForOwner.find(
      (role) => role === settingRole,
    );
    return !!exist;
  } else if (permissions.includes(USER_TYPE.CO_OWNER)) {
    const exist = AccessAllowedRoleListForCoOwner.find(
      (role) => role === settingRole,
    );
    return !!exist;
  } else if (
    permissions.includes(USER_TYPE.MANAGER) ||
    permissions.includes(USER_TYPE.VIEWER)
  ) {
    const exist = AccessAllowedRoleListForManager.find(
      (role) => role === settingRole,
    );
    return !!exist;
  }
  return false;
};
export const getHighestAuthority = (roles: TRole[]) => {
  let highestAuthority = RoleHierarchyStrengthMap[USER_TYPE.VIEWER];
  roles.forEach((role) => {
    highestAuthority =
      RoleHierarchyStrengthMap[role] >= highestAuthority
        ? RoleHierarchyStrengthMap[role]
        : highestAuthority;
  });
  return HierarchyStrengthRoleMap[highestAuthority];
};
export const createRoleHierarchyStrengthDescendingArrayFromRoles = (
  roles: TRole[],
) => {
  return roles
    .map((role) => RoleHierarchyStrengthMap[role])
    .sort((l, r) => r - l);
};
