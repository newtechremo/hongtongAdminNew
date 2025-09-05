import { USER_TYPE } from '../handler/users/enum/user-type.enum';

export const AccessAllowedRoleListForOwner = [
  USER_TYPE.OWNER,
  USER_TYPE.CO_OWNER,
  USER_TYPE.MANAGER,
  USER_TYPE.COMMON_MEMBER,
  USER_TYPE.VIEWER,
];
export const AccessAllowedRoleListForCoOwner =
  AccessAllowedRoleListForOwner.slice(1, AccessAllowedRoleListForOwner.length);
export const AccessAllowedRoleListForManager =
  AccessAllowedRoleListForOwner.slice(2, AccessAllowedRoleListForOwner.length);
export const AccessAllowedRoleListForCommonMember =
  AccessAllowedRoleListForOwner.slice(3, AccessAllowedRoleListForOwner.length);
export const AccessAllowedRoleListForViewer =
  AccessAllowedRoleListForOwner.slice(4, AccessAllowedRoleListForOwner.length);
export const AccessAllowedRoleMap = {
  [USER_TYPE.OWNER]: AccessAllowedRoleListForOwner,
  [USER_TYPE.CO_OWNER]: AccessAllowedRoleListForCoOwner,
  [USER_TYPE.MANAGER]: AccessAllowedRoleListForManager,
  [USER_TYPE.COMMON_MEMBER]: AccessAllowedRoleListForCommonMember,
  [USER_TYPE.VIEWER]: AccessAllowedRoleListForViewer,
} as const;

export const RoleHierarchyStrengthMap = {
  [USER_TYPE.OWNER]: 4,
  [USER_TYPE.CO_OWNER]: 3,
  [USER_TYPE.MANAGER]: 2,
  [USER_TYPE.COMMON_MEMBER]: 1,
  [USER_TYPE.VIEWER]: 0,
} as const;
export const HierarchyStrengthRoleMap = {
  4: USER_TYPE.OWNER,
  3: USER_TYPE.CO_OWNER,
  2: USER_TYPE.MANAGER,
  1: USER_TYPE.COMMON_MEMBER,
  0: USER_TYPE.VIEWER,
} as const;
