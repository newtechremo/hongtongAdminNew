import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import {
  RoleGuardBaseDto,
  TResourceRoleKey,
  TRole,
  TRoleGuardCheckNeedItem,
  TRoleGuardConstraint,
  TRoleGuardParam,
  TRoleGuardResourceTypePartnerCompanyAndResourceKeyContractorCheckDBItem,
  TRoleGuardResourceTypePartnerCompanyAndResourceKeyTongPlaceCheckDBItem,
  TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem,
  TRoleGuardResourceTypeTongPlaceAndResourceKeyPartnerCompanyCheckDBItem,
} from './dto/role-guard.dto';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { PartnerCompanyPermissionsService } from '../handler/partner-company-permissions/partner-company-permissions.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE } from '../constants/ErrorDescriptionConstants';
import {
  createRoleHierarchyStrengthDescendingArrayFromRoles,
  getHighestAuthority,
  isIncludeUserRoleFromRoleGuardParam,
  isUserRoleIsGreaterThanRestrictRole,
} from '../utils/ManageRoleRestrictChecker';
import { PartnerCompany } from '../handler/partner-companies/entities/partner-company.entity';
import { Contractor } from '../handler/contractors/entities/contractor.entity';
import { TongPlace } from '../handler/tong-places/entities/tong-place.entity';
import {
  FindPartnerCompanyUsersParticipatedTongPlacePermissionWhenNeedRoleCheckFromRoleCheckGuardDto,
  FindTongPlacePermissionProfilesRelatedContractorDto,
  FindTongPlacePermissionProfilesWhenNeedRoleCheckFromRoleCheckGuardDto,
  FindTongPlacePermissionRelatedPartnerCompanyDto,
  FindUsersContractorPermissionDto,
} from '../handler/permissions/dto/find-permission.dto';
import { TongPlacePermissionProfile } from '../handler/tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { RoleHierarchyStrengthMap } from '../constants/RoleListForDocsConstants';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuardDto } from '../handler/partner-company-join-to-tong-place/dto/find-partner-company-join-to-tong-place.dto';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { FindTongPlaceDto } from '../handler/tong-places/dto/find-tong-place.dto';

@Injectable()
export class RoleGuard implements CanActivate {
  private isRoleGuardIgnore: boolean;
  private reflector: Reflector;

  constructor(
    private readonly tongPlacesService: TongPlacesService,
    private readonly permissionsService: PermissionsService,
    private readonly contractorPermissionsService: ContractorPermissionsService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService,
  ) {
    this.reflector = new Reflector();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.getRequiredRoles(context);
    if (!requiredRoles) {
      return true;
    }

    const request: Request = context.switchToHttp().getRequest();

    if (!request.decodedToken) {
      throw new InternalServerErrorException({
        message: `${RoleGuard.name} must be called after JWTGuard`,
      });
    }
    if (!request.decodedToken.isPassAuthGuard) {
      throw new InternalServerErrorException({
        message: `${RoleGuard.name} must be called after JWTGuard`,
      });
    }
    if (!request.decodedToken.isPassAuthGuard.AuthGuard) {
      throw new InternalServerErrorException({
        message: `${RoleGuard.name} must be called after JWTGuard`,
      });
    }
    if (!request.decodedToken.user) {
      throw new ForbiddenException({
        message: "Verify failed with User's accessToken",
      });
    }
    try {
      requiredRoles.forEach((roleGuardDto) =>
        roleGuardDto.setUUID(
          request[roleGuardDto.in][roleGuardDto.parameterName],
        ),
      );
    } catch (e) {
      /**
       * 필요한 파라미터가 정확한 위치에 없거나 guard 조건 잘못 설정한경우.
       */
      return false;
    }
    const user = request.decodedToken.user.user;
    const permission = request.decodedToken.user.permission;
    if (!user) {
      throw new ForbiddenException({ message: "Invalid User's accessToken" });
    }
    const notAllowed = await this.matchRoles(
      requiredRoles,
      permission,
      user.uuid,
    );

    request.decodedToken.isRoleGuardIgnore = false;
    request.decodedToken.constraints = notAllowed.constraints;
    if (notAllowed.constraints.length === 0) return true;
    throw new ForbiddenException(notAllowed.constraints);
  }

  getRequiredRoles(context: ExecutionContext) {
    return this.reflector.getAllAndOverride<RoleGuardBaseDto[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
  }

  async matchRoles(
    roles: RoleGuardBaseDto[],
    permission: any,
    userUUID: string,
  ) {
    const notAllowed: {
      constraints: Array<TRoleGuardConstraint>;
    } = {
      constraints: [],
    };
    const onlyOneRestrictionTasks: RoleGuardBaseDto[] = [];
    const multipleRestrictionTasks: RoleGuardBaseDto[] = [];
    roles.forEach((roleDto) => {
      const settingAllowedRole = Object.keys(roleDto.role);
      const settingAllowedRoleLength = settingAllowedRole.length;
      if (!settingAllowedRoleLength) {
        throw new InternalServerErrorException({
          message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} wrong setting to RoleGuard parameter`,
        });
      }
      if (settingAllowedRoleLength > 1) {
        /**
         * 여러 리소스에 대해서 허용 Role 지정 되어있으므로
         * 각 리소스 허용 roles 파라미터에 대해서 hierarchyStrength 적용 해서 하위 권한부터 상위 권한까지 체크하도록 한다.
         */
        multipleRestrictionTasks.push(roleDto);
      } else {
        /**
         * 한개 리소스에 대한 허용 Role 만 지정 되어있음.
         * permission 에 무조건 해당 Role 에대한 Permission 이 있어야함.
         */
        onlyOneRestrictionTasks.push(roleDto);
        return;
      }
      // const requiredResourceKey = Object.keys(roleDto.role)[0];
      // const existResource = permission[requiredResourceKey];
      // if (!existResource) return false;
      // const existResourcePermission = existResource[roleDto.uuid];
      // if (!existResourcePermission) return false;
      // const isSuccess =
      //   roleDto.role[requiredResourceKey].roles.filter(
      //     (requiredRole: string) =>
      //       !!existResourcePermission.includes(requiredRole),
      //   ).length !== 0;
      // if (!isSuccess) notAllowed.constraints.push(roleDto.toConstraint());
      // return isSuccess;
    });

    const needCheckFromDatabaseTasks: TRoleGuardCheckNeedItem[] = [];
    onlyOneRestrictionTasks.forEach((roleDto) => {
      const requiredResourceKey = Object.keys(roleDto.role)[0];
      const existResource = permission[requiredResourceKey];
      if (!existResource) return false;
      const existResourcePermission = existResource[roleDto.uuid];
      if (!existResourcePermission) return false;
      const isSuccess =
        roleDto.role[requiredResourceKey].roles.filter(
          (requiredRole: string) =>
            !!existResourcePermission.includes(requiredRole),
        ).length !== 0;
      if (!isSuccess) notAllowed.constraints.push(roleDto.toConstraint());
      return isSuccess;
    });
    const staticCheckResults: boolean[] = [];
    multipleRestrictionTasks.forEach((roleDto: RoleGuardBaseDto) => {
      const sortedTasks = Object.entries(roleDto.role).sort(
        ([lResourceKey, lRoleGuardParam], [rResourceKey, rRoleGuardParam]) => {
          return (
            rRoleGuardParam.hierarchyStrength -
            lRoleGuardParam.hierarchyStrength
          );
        },
      );
      const sortedTasksLastIndex = sortedTasks.length - 1;
      if (!sortedTasksLastIndex) return;
      let isAllowed = false;
      sortedTasks.forEach(
        (
          [resourceKey, roleGuardParam]: [TResourceRoleKey, TRoleGuardParam],
          index,
        ) => {
          if (isAllowed) return;
          const existResource = permission[resourceKey];
          if (!existResource) {
            if (
              !(
                (roleDto.cls === TongPlace && resourceKey === 'TongPlace') ||
                (roleDto.cls === PartnerCompany &&
                  resourceKey === 'PartnerCompany') ||
                (roleDto.cls === Contractor && resourceKey === 'Contractor')
              )
            ) {
              needCheckFromDatabaseTasks.push({
                roleDto,
                resourceKey,
                roleGuardParam,
                isExistUnKnownResourcePermissions: false,
              });
              isAllowed = false;
              staticCheckResults.push(isAllowed);
            }

            return;
          }
          const existUserResourcePermissions: TRole[] =
            existResource[roleDto.uuid];
          if (!existUserResourcePermissions) {
            if (
              !(
                (roleDto.cls === TongPlace && resourceKey === 'TongPlace') ||
                (roleDto.cls === PartnerCompany &&
                  resourceKey === 'PartnerCompany') ||
                (roleDto.cls === Contractor && resourceKey === 'Contractor')
              )
            ) {
              needCheckFromDatabaseTasks.push({
                roleDto,
                resourceKey,
                roleGuardParam,
                isExistUnKnownResourcePermissions: true,
              });
              isAllowed = false;
              staticCheckResults.push(isAllowed);
            }

            return;
          }
          const isInclude = isIncludeUserRoleFromRoleGuardParam(
            existUserResourcePermissions,
            roleGuardParam,
          );
          const userRoleIsGreaterThanRestrictRole =
            isUserRoleIsGreaterThanRestrictRole(
              existUserResourcePermissions,
              roleGuardParam,
            );
          isAllowed = isInclude || userRoleIsGreaterThanRestrictRole;
        },
      );
      staticCheckResults.push(isAllowed);
    });
    if (staticCheckResults.includes(true)) return notAllowed;
    /**
     * needCheckFromDatabaseTasks 아이템 데이터 별 처리.
     * 단 isExistUnKnownResourcePermissions 가 false 이면 바로 실패처리.
     * 또한 파라미터의 리소스 타입이 Contractor 인 경우도 바로 실패처리.
     * *****파라미터의 리소스 타입이 TongPlace 인경우.
     * resourceKey 가 Contractor 이면 가지고 있는 permissions 에서 Contractor uuid 들과 파라미터인 uuid 로
     * TongPlacePermissionProfile 조회해서 있으면 해당 유저의  해당 시공사 ContractorPermission 조회.
     * Contractor 제약조건보다 강한 Role 가졌는지 체크.
     *
     * resourceKey 가 PartnerCompany 이면 가지고 있는 permissions 에서
     * PartnerCompany uuid 들과 User uuid 로 PartnerCompanyPermission 조회 하고 여기서 나온 partnerCompanyUUID 들과 파라미터인
     * tongPlaceUUID 로 PartnerCompanyJointToTongPlace 조회해서 나온 결과에 맞게 PartnerCompanyPermission 을 필터하고 Role 체크.
     * PartnerCompany 제약조건보다 강한 Role 가졌는지 체크.(2024-06-11 강하지 않더라도 제약조건에 해당하는 권한 가지면 통과하도록 수정됨)
     *
     * *****파라미터의 리소스 타입이 PartnerCompany 인경우.
     * resourceKey 가 TongPlace 이면 가지고 있는 permissions 에서 TongPlaceUUID 들과 파라미터인 partnerCompanyUUID 로
     * PartnerCompanyJoinToTongPlace 조회하고 나온 TongPlace 들과 UserUUID 로 연결된 TongPlace 퍼미션 조회해서
     * TongPlace 제약조건보다 강한 Role 가졌는지 체크.
     *
     * resourceKey 가 Contractor 이면 가지고 있는 permissions 에서 ContractorUUID 들과 파라미터인 partnerCompanyUUID 와 userUUID 로
     * TongPlacePermissionProfile 조회해서 나오는 TongPlacePermissionProfile 들에서 나오는 ContractorUUID 가 permissions 에 있는지
     * 체크하고
     * Contractor 제약조건보다 강한 Role 가졌는지 체크.
     *
     * *****파라미터의 리소스 타입이 Contractor 인경우.
     * 이건 없으면 끝.
     */
    const preparedResourceTypeTongPlaceCheckTasks =
      needCheckFromDatabaseTasks.filter(
        ({ roleDto, isExistUnKnownResourcePermissions }) =>
          roleDto.cls === TongPlace && isExistUnKnownResourcePermissions,
      );
    // const preparedResourceTypeTongPlaceCheckTasks = [];
    const preparedResourceTypePartnerCompanyCheckTasks =
      needCheckFromDatabaseTasks.filter(
        ({ roleDto, isExistUnKnownResourcePermissions }) =>
          roleDto.cls === PartnerCompany && isExistUnKnownResourcePermissions,
      );
    const preparedResourceTypeContractorCheckTasks =
      needCheckFromDatabaseTasks.filter(
        ({ roleDto, isExistUnKnownResourcePermissions }) =>
          roleDto.cls === Contractor && isExistUnKnownResourcePermissions,
      );
    /**
     * @TODO 2024-10-17 아예 없고 DB 조회만 필요한 상황은 비정상으로 보고 얼리 리턴 했는데 이부분 토큰 통기화 부분
     * 작업될 때 까지 일단 푸는 걸 고려한다.
     * 2024-10-18 일단 프로덕션 배포해야할 게 있어서 풀지 않고 배포하고
     * 다음 배포에 주석 걸고 배포 고려한다.
     */
    if (
      needCheckFromDatabaseTasks.length &&
      !preparedResourceTypeTongPlaceCheckTasks.length &&
      !preparedResourceTypePartnerCompanyCheckTasks.length &&
      !preparedResourceTypeContractorCheckTasks.length
    ) {
      needCheckFromDatabaseTasks.forEach(({ roleDto, resourceKey }) => {
        notAllowed.constraints.push(roleDto.toConstraint([resourceKey]));
      });
      return notAllowed;
    }

    const resourceTypeTongPlaceCheckData = await Promise.all(
      preparedResourceTypeTongPlaceCheckTasks.map((preparedTask) => {
        if (preparedTask.resourceKey === 'Contractor') {
          const paramsDto =
            new FindTongPlacePermissionProfilesWhenNeedRoleCheckFromRoleCheckGuardDto();
          paramsDto.tongPlaceUUID = preparedTask.roleDto.uuid;
          paramsDto.contractorUUIDList = Object.keys(
            permission[preparedTask.resourceKey],
          );
          paramsDto.preparedTask = preparedTask;
          paramsDto.userUUID = userUUID;
          return this.tongPlacePermissionProfilesService.findTongPlacePermissionProfilesWhenNeedRoleCheckFromRoleCheckGuard(
            paramsDto,
          );
        }
        return this.findPartnerCompanyPermissionsRelatedTongPlace(
          userUUID,
          preparedTask,
          permission,
        );
      }),
    );
    const resourceTypePartnerCompanyCheckData = await Promise.all(
      preparedResourceTypePartnerCompanyCheckTasks.map((preparedTask) => {
        if (preparedTask.resourceKey === 'Contractor') {
          return this.findTongPlacePermissionsRelatedContractor(
            userUUID,
            preparedTask,
            permission,
          );
        }
        return this.findTongPlacePermissionsRelatedPartnerCompany(
          userUUID,
          preparedTask,
          permission,
        );
      }),
    );
    const isOnlyHasContractor = await Promise.all(
      resourceTypeTongPlaceCheckData
        .filter((result) => {
          if (
            result.preparedTask.resourceKey === 'Contractor' &&
            !(
              result as TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem
            ).tongPlacePermissionProfiles.length
          ) {
            /**
             * 현장 권한이 없으나 시공사 권한 있으면 처리 해줘야함.
             */
            return result;
          }
        })
        .map((result) => {
          return this.checkContractorPermissionWithTongPlaceUUID(
            userUUID,
            result as TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem,
          );
        }),
    );
    if (isOnlyHasContractor.length && isOnlyHasContractor.includes(true)) {
      return notAllowed;
    }

    let resourceTypeTongPlaceCheckIsAllow = false;
    let resourceTypePartnerCompanyCheckIsAllow = false;
    let resourceTypeContractorCheckIsAllow = false;
    resourceTypeTongPlaceCheckData.forEach((result) => {
      if (result.preparedTask.resourceKey === 'Contractor') {
        const contractorCheckResult =
          this.checkPermissionWhenResourceTypeTongPlaceAndResourceKeyContractor(
            permission,
            result as TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem,
            notAllowed,
          );
        if (contractorCheckResult.isAllow) {
          resourceTypeTongPlaceCheckIsAllow = contractorCheckResult.isAllow;
          return;
        }
        return;
      }
      if (resourceTypeTongPlaceCheckIsAllow) return;
      const partnerCompanyCheckResult =
        this.checkPermissionWhenResourceTypeTongPlaceAndResourceKeyPartnerCompany(
          permission,
          result as TRoleGuardResourceTypeTongPlaceAndResourceKeyPartnerCompanyCheckDBItem,
          notAllowed,
        );
      if (partnerCompanyCheckResult.isAllow) {
        resourceTypeTongPlaceCheckIsAllow = partnerCompanyCheckResult.isAllow;
        return;
      }
      return;
    });
    resourceTypePartnerCompanyCheckData.forEach((result) => {
      if (result.preparedTask.resourceKey === 'Contractor') {
        const contractorCheckResult =
          this.checkPermissionWhenResourceTypePartnerCompanyAndResourceKeyContractor(
            permission,
            result as TRoleGuardResourceTypePartnerCompanyAndResourceKeyContractorCheckDBItem,
            notAllowed,
          );
        if (contractorCheckResult.isAllow) {
          resourceTypePartnerCompanyCheckIsAllow =
            contractorCheckResult.isAllow;
          return;
        }
        return;
      }

      if (resourceTypePartnerCompanyCheckIsAllow) return;
      const tongPlaceCheckResult =
        this.checkPermissionWhenResourceTypePartnerCompanyAndResourceKeyTongPlace(
          permission,
          result as TRoleGuardResourceTypePartnerCompanyAndResourceKeyTongPlaceCheckDBItem,
          notAllowed,
        );
      if (tongPlaceCheckResult.isAllow) {
        resourceTypePartnerCompanyCheckIsAllow = tongPlaceCheckResult.isAllow;
        return;
      }
      return;
    });

    if (
      resourceTypeTongPlaceCheckIsAllow ||
      resourceTypePartnerCompanyCheckIsAllow ||
      resourceTypeContractorCheckIsAllow
    )
      return notAllowed;
    if (!resourceTypeTongPlaceCheckData.length)
      resourceTypeTongPlaceCheckIsAllow = true;
    if (!resourceTypePartnerCompanyCheckData.length)
      resourceTypePartnerCompanyCheckIsAllow = true;
    if (!preparedResourceTypeContractorCheckTasks.length)
      resourceTypeContractorCheckIsAllow = true;
    /**
     * @TODO 위 선결 체크 로직 수정 고려한다.
     */
    if (
      resourceTypeTongPlaceCheckIsAllow &&
      resourceTypePartnerCompanyCheckIsAllow &&
      resourceTypeContractorCheckIsAllow
    )
      return notAllowed;
    resourceTypeTongPlaceCheckData.forEach((result) => {
      notAllowed.constraints.push(
        result.preparedTask.roleDto.toConstraint([
          result.preparedTask.resourceKey,
        ]),
      );
    });
    resourceTypePartnerCompanyCheckData.forEach((result) => {
      notAllowed.constraints.push(
        result.preparedTask.roleDto.toConstraint([
          result.preparedTask.resourceKey,
        ]),
      );
    });
    preparedResourceTypeContractorCheckTasks.forEach((task) => {
      notAllowed.constraints.push(
        task.roleDto.toConstraint([task.resourceKey]),
      );
    });
    return notAllowed;
  }

  private checkPermissionWhenResourceTypeTongPlaceAndResourceKeyPartnerCompany(
    permission: any,
    result: TRoleGuardResourceTypeTongPlaceAndResourceKeyPartnerCompanyCheckDBItem,
    notAllowed: {
      constraints: Array<TRoleGuardConstraint>;
    },
  ) {
    const userHierarchyStrength =
      RoleHierarchyStrengthMap[
        getHighestAuthority(result.partnerCompanyPermissions)
      ];
    const restrictRoleHierarchyStrengthArray =
      createRoleHierarchyStrengthDescendingArrayFromRoles(
        result.preparedTask.roleGuardParam.roles,
      );
    if (restrictRoleHierarchyStrengthArray.includes(userHierarchyStrength))
      return { notAllowed, preparedTask: result.preparedTask, isAllow: true };
    return { notAllowed, preparedTask: result.preparedTask, isAllow: false };
  }

  private checkPermissionWhenResourceTypeTongPlaceAndResourceKeyContractor(
    permission: any,
    result: TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem,
    notAllowed: {
      constraints: Array<TRoleGuardConstraint>;
    },
  ) {
    const userHasContractorPermissions =
      permission[result.preparedTask.resourceKey];
    const tongPlacePermissionProfilesContractorUUIDList =
      result.tongPlacePermissionProfiles.map(
        (tongPlacePermissionProfile: TongPlacePermissionProfile) =>
          tongPlacePermissionProfile.contractorUUID,
      );
    const existRolesArray: TRole[][] =
      tongPlacePermissionProfilesContractorUUIDList
        .map(
          (contractorUUID: string) =>
            userHasContractorPermissions[contractorUUID],
        )
        .filter((roles: TRole[] | undefined) => roles !== undefined);
    if (!existRolesArray.length) {
      return { notAllowed, preparedTask: result.preparedTask, isAllow: false };
    }
    const contractorRolesRelatedTongPlace: TRole[] = [
      ...new Set(existRolesArray.flat()),
    ];
    const relatedTongPlaceHighestAuthority = getHighestAuthority(
      contractorRolesRelatedTongPlace,
    );
    const userHasContractorRoles =
      userHasContractorPermissions[
        tongPlacePermissionProfilesContractorUUIDList[0]
      ];
    if (userHasContractorRoles && userHasContractorRoles.length) {
      return { notAllowed, preparedTask: result.preparedTask, isAllow: true };
    }
    return { notAllowed, preparedTask: result.preparedTask, isAllow: false };
  }

  private async findPartnerCompanyPermissionsRelatedTongPlace(
    userUUID: string,
    preparedTask: TRoleGuardCheckNeedItem,
    permission: any,
  ): Promise<TRoleGuardResourceTypeTongPlaceAndResourceKeyPartnerCompanyCheckDBItem> {
    const paramsDto =
      new FindPartnerCompanyUsersParticipatedTongPlacePermissionWhenNeedRoleCheckFromRoleCheckGuardDto();
    paramsDto.userUUID = userUUID;
    paramsDto.partnerCompanyUUIDList = Object.keys(
      permission[preparedTask.resourceKey],
    );
    paramsDto.preparedTask = preparedTask;
    const partnerCompanyPermissionsResult =
      await this.partnerCompanyPermissionsService.findPartnerCompanyPermissionsWhenNeedRoleCheckFromRoleCheckGuard(
        paramsDto,
      );
    const { partnerCompanyPermissions, totalCount } =
      partnerCompanyPermissionsResult;
    const existPartnerCompanyUUIDList = partnerCompanyPermissions.map(
      (permission) => permission.partnerCompany as string,
    );
    if (!existPartnerCompanyUUIDList.length)
      return {
        partnerCompanyPermissions: [],
        preparedTask: preparedTask,
        totalCount,
      };
    const userHasPartnerCompanyPermissions = [
      ...new Set(
        existPartnerCompanyUUIDList
          .map(
            (partnerCompanyUUID) =>
              permission[preparedTask.resourceKey][partnerCompanyUUID],
          )
          .flat(),
      ),
    ];
    return {
      partnerCompanyPermissions: userHasPartnerCompanyPermissions,
      preparedTask: preparedTask,
      totalCount,
    };
  }

  private async findTongPlacePermissionsRelatedPartnerCompany(
    userUUID: string,
    preparedTask: TRoleGuardCheckNeedItem,
    permission: any,
  ): Promise<TRoleGuardResourceTypePartnerCompanyAndResourceKeyTongPlaceCheckDBItem> {
    const userHasTongPlacePermissionTongPlaceUUIDList = Object.keys(
      permission[preparedTask.resourceKey],
    );
    const paramsDto =
      new findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuardDto();
    paramsDto.tongPlaceUUIDList = userHasTongPlacePermissionTongPlaceUUIDList;
    paramsDto.partnerCompanyUUID = preparedTask.roleDto.uuid;
    paramsDto.preparedTask = preparedTask;
    const partnerCompanyJoinToTongPlaces =
      await this.partnerCompanyJoinToTongPlacesService.findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuard(
        paramsDto,
      );

    const relatedTongPlaceUUIDList = partnerCompanyJoinToTongPlaces.map(
      (partnerCompanyJoinToTongPlace) =>
        partnerCompanyJoinToTongPlace.tongPlace as string,
    );
    const findTongPlacePermissionDto =
      new FindTongPlacePermissionRelatedPartnerCompanyDto();
    findTongPlacePermissionDto.tongPlaceUUIDList = relatedTongPlaceUUIDList;
    findTongPlacePermissionDto.userUUID = userUUID;
    const relatedTongPlacePermissions =
      await this.tongPlacePermissionsService.findTongPlacePermissionRelatedPartnerCompany(
        findTongPlacePermissionDto,
      );
    const roles = [
      ...new Set(
        relatedTongPlacePermissions.map((permission) => permission.role),
      ),
    ];
    return { tongPlacePermissions: roles, preparedTask };
  }

  private checkPermissionWhenResourceTypePartnerCompanyAndResourceKeyTongPlace(
    permission: any,
    result: TRoleGuardResourceTypePartnerCompanyAndResourceKeyTongPlaceCheckDBItem,
    notAllowed: {
      constraints: Array<TRoleGuardConstraint>;
    },
  ) {
    const userHierarchyStrength =
      RoleHierarchyStrengthMap[
        getHighestAuthority(result.tongPlacePermissions)
      ];
    const restrictRoleHierarchyStrengthArray =
      createRoleHierarchyStrengthDescendingArrayFromRoles(
        result.preparedTask.roleGuardParam.roles,
      );
    if (restrictRoleHierarchyStrengthArray.includes(userHierarchyStrength))
      return { notAllowed, preparedTask: result.preparedTask, isAllow: true };
    return { notAllowed, preparedTask: result.preparedTask, isAllow: false };
  }

  private async findTongPlacePermissionsRelatedContractor(
    userUUID: string,
    preparedTask: TRoleGuardCheckNeedItem,
    permission: any,
  ): Promise<TRoleGuardResourceTypePartnerCompanyAndResourceKeyContractorCheckDBItem> {
    const userHasContractorPermissionContractorUUIDList = Object.keys(
      permission[preparedTask.resourceKey],
    );
    const paramsDto = new FindTongPlacePermissionProfilesRelatedContractorDto();
    paramsDto.contractorUUIDList =
      userHasContractorPermissionContractorUUIDList;
    paramsDto.userUUID = userUUID;
    const relatedTongPlacePermissionProfiles =
      await this.tongPlacePermissionProfilesService.findTongPlacePermissionProfileRelatedContractor(
        paramsDto,
      );
    const relatedContractorUUIDList = relatedTongPlacePermissionProfiles
      .map((permissionProfile) => permissionProfile.contractorUUID)
      .filter((item) => item !== undefined);
    const userHasContractorPermissions: TRole[] = [
      ...new Set(
        relatedContractorUUIDList
          .map(
            (contractorUUID) =>
              permission[preparedTask.resourceKey][contractorUUID],
          )
          .filter((item) => item !== undefined)
          .flat(),
      ),
    ];
    return {
      contractorPermissions: userHasContractorPermissions,
      preparedTask,
    };
  }

  private checkPermissionWhenResourceTypePartnerCompanyAndResourceKeyContractor(
    permission: any,
    result: TRoleGuardResourceTypePartnerCompanyAndResourceKeyContractorCheckDBItem,
    notAllowed: {
      constraints: Array<TRoleGuardConstraint>;
    },
  ) {
    const userHierarchyStrength =
      RoleHierarchyStrengthMap[
        getHighestAuthority(result.contractorPermissions)
      ];
    const restrictRoleHierarchyStrengthArray =
      createRoleHierarchyStrengthDescendingArrayFromRoles(
        result.preparedTask.roleGuardParam.roles,
      );
    if (restrictRoleHierarchyStrengthArray.includes(userHierarchyStrength))
      return { notAllowed, preparedTask: result.preparedTask, isAllow: true };
    return { notAllowed, preparedTask: result.preparedTask, isAllow: false };
  }

  private async checkContractorPermissionWithTongPlaceUUID(
    userUUID: string,
    result: TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem,
  ) {
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceWithContractor(
        new FindTongPlaceDto({
          tongPlaceUUID: result.preparedTask.roleDto.uuid,
        }),
      );
    const contractor = await tongPlace.contractor;
    const isExist =
      await this.contractorPermissionsService.findUsersContractorPermission(
        new FindUsersContractorPermissionDto({
          userUUID: userUUID,
          contractorUUID: contractor.uuid,
          roles: result.preparedTask.roleGuardParam.roles,
        }),
      );
    return isExist.length !== 0;
  }
}
