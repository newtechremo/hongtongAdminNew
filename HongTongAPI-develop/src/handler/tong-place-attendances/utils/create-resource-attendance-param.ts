import { Request } from 'express';
import {
  CreateContractorAttendanceBodyDto,
  CreateContractorAttendanceDto,
  CreatePartnerCompanyAttendanceBodyDto,
  CreatePartnerCompanyAttendanceDto,
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../../attendances/dto/create-attendance.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { QueryRunner } from 'typeorm';
import { ContractorAttendancesService } from '../../contractor-attendances/contractor-attendances.service';
import { PartnerCompanyAttendancesService } from '../../partner-company-attendances/partner-company-attendances.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances.service';
import {
  FindContractorAttendanceDto,
  FindPartnerCompanyAttendanceDto,
  FindTongPlaceAttendanceDto,
} from '../../attendances/dto/find-attendance.dto';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { ContractorPermission } from '../../contractor-permissions/entities/contractor-permission.entity';
import { TongPlacePermission } from '../../tong-place-permissions/entities/tong-place-permission.entity';
import { PartnerCompanyPermission } from '../../partner-company-permissions/entities/partner-company-permission.entity';
import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import { TRole } from '../../../guard/dto/role-guard.dto';
import { PermissionsService } from '../../permissions/permissions.service';
import { uniq } from 'lodash';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';

// 아직 사용하는곳 없음 (혹시 몰라서 남겨둠)
export const createTemplateResourceAttendanceParam = async (
  body: CreateTongPlaceAttendanceBodyDto,
  req: Request,
  contractor: Contractor | null,
) => {
  const userUUID = req.decodedToken.user.user.uuid;

  const contractorAttendanceBody = new CreateContractorAttendanceBodyDto(
    body as CreateContractorAttendanceBodyDto,
  );
  const contractorAttendanceParams = new CreateContractorAttendanceDto();
  contractorAttendanceParams.body = contractorAttendanceBody;
  contractorAttendanceParams.userUUID = userUUID;

  const partnerCompanyAttendanceBody =
    new CreatePartnerCompanyAttendanceBodyDto(
      body as CreatePartnerCompanyAttendanceBodyDto,
    );
  const partnerCompanyAttendanceParams =
    new CreatePartnerCompanyAttendanceDto();
  partnerCompanyAttendanceParams.body = partnerCompanyAttendanceBody;
  partnerCompanyAttendanceParams.userUUID = userUUID;

  const tongPlaceAttendanceBody = new CreateTongPlaceAttendanceBodyDto(body);
  const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
  tongPlaceAttendanceParams.body = tongPlaceAttendanceBody;
  tongPlaceAttendanceParams.userUUID = userUUID;

  if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
    return {
      contractorAttendanceParams,
      partnerCompanyAttendanceParams: null,
      tongPlaceAttendanceParams,
    };
  } else if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
  ) {
    if (body.contractorUUID) {
      contractorAttendanceParams.body.affiliatedCompany = contractor.name;
    }
    // accessible tong place에서 latest attendance 에 있는 partnerCompanyUUID로 출근 params를 보내기 때문에
    // 따로 partner company를 검색할 필요가 없음
    // 현장에 연결된 협력사 에서 user permission에 있는 partner company uuid를 추린 후,
    // 매칭되는 partner company uuid마다 협력사 출근 생성
    // const userPartnerCompanyPermission = Object.keys(
    //   req.decodedToken.user.permission.PartnerCompany,
    // );
    // const findParams = new FindPartnerCompanyJoinToTongPlaceDto({
    //   tongPlaceUUID: body.tongPlaceUUID,
    // });
    // const partnerCompanyJoinToTongPlace =
    //   await partnerCompanyJoinToTongPlacesService.findPartnerCompanyJoinedTongPlace(
    //     findParams,
    //     queryRunner,
    //   );
    // const userPartnerCompanyList = partnerCompanyJoinToTongPlace.filter(
    //   (item: TongPlace) => userPartnerCompanyPermission.includes(item.uuid),
    // );
    // const partnerCompanyAttendanceParamList = userPartnerCompanyList.map(
    //   (item: TongPlace) => {
    //     const partnerCompanyAttendanceBody =
    //       new CreatePartnerCompanyAttendanceBodyDto({
    //         ...(body as CreatePartnerCompanyAttendanceBodyDto),
    //         affiliatedCompany: item.name,
    //         partnerCompanyUUID: item.uuid,
    //       });
    //     const partnerCompanyAttendanceParams =
    //       new CreatePartnerCompanyAttendanceDto();
    //     partnerCompanyAttendanceParams.body = partnerCompanyAttendanceBody;
    //     partnerCompanyAttendanceParams.userUUID = userUUID;
    //     return partnerCompanyAttendanceParams;
    //   },
    // );
    return {
      contractorAttendanceParams: body.contractorUUID
        ? contractorAttendanceParams
        : null,
      partnerCompanyAttendanceParams,
      tongPlaceAttendanceParams,
    };
  } else if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.TONG_PLACE
  ) {
    return {
      contractorAttendanceParams: null,
      partnerCompanyAttendanceParams: null,
      tongPlaceAttendanceParams,
    };
  }
};

// QR출근에서 사용
export const createQRTemplateResourceAttendanceParam = async (
  body: CreateTongPlaceAttendanceBodyDto,
  userUUID: string,
  contractor: Contractor | null,
) => {
  const contractorAttendanceBody = new CreateContractorAttendanceBodyDto({
    ...(body as CreateContractorAttendanceBodyDto),
    role: body.contractorRole as TRole,
  });
  const contractorAttendanceParams = new CreateContractorAttendanceDto();
  contractorAttendanceParams.body = contractorAttendanceBody;
  contractorAttendanceParams.userUUID = userUUID;

  const partnerCompanyAttendanceBody =
    new CreatePartnerCompanyAttendanceBodyDto({
      ...(body as CreatePartnerCompanyAttendanceBodyDto),
      role: body.partnerCompanyRole as TRole,
    });
  const partnerCompanyAttendanceParams =
    new CreatePartnerCompanyAttendanceDto();
  partnerCompanyAttendanceParams.body = partnerCompanyAttendanceBody;
  partnerCompanyAttendanceParams.userUUID = userUUID;

  const tongPlaceAttendanceBody = new CreateTongPlaceAttendanceBodyDto(body);
  const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
  tongPlaceAttendanceParams.body = tongPlaceAttendanceBody;
  tongPlaceAttendanceParams.userUUID = userUUID;

  if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
    return {
      contractorAttendanceParams,
      partnerCompanyAttendanceParams: null,
      tongPlaceAttendanceParams,
    };
  } else if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
  ) {
    if (body.contractorUUID) {
      contractorAttendanceParams.body.affiliatedCompany = contractor.name;
    }
    return {
      contractorAttendanceParams: body.contractorUUID
        ? contractorAttendanceParams
        : null,
      partnerCompanyAttendanceParams,
      tongPlaceAttendanceParams,
    };
  } else if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.TONG_PLACE
  ) {
    return {
      contractorAttendanceParams: null,
      partnerCompanyAttendanceParams: null,
      tongPlaceAttendanceParams,
    };
  }
};

/**
 * 현장찾아 출근하기에서 사용
 */
export const createResourceAttendanceParam = async (
  body: CreateTongPlaceAttendanceBodyDto,
  req: Request,
  contractorAttendancesService: ContractorAttendancesService,
  partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
  tongPlaceAttendancesService: TongPlaceAttendancesService,
  permissionsService: PermissionsService,
  contractorPermission: ContractorPermission | null,
  partnerCompanyPermission: PartnerCompanyPermission | null,
  tongPlacePermission: TongPlacePermission,
  contractor: Contractor | null,
  partnerCompany: PartnerCompany | null,
  queryRunner?: QueryRunner,
): Promise<{
  contractorAttendanceParams: CreateContractorAttendanceDto;
  partnerCompanyAttendanceParams: CreatePartnerCompanyAttendanceDto;
  tongPlaceAttendanceParams: CreateTongPlaceAttendanceDto;
}> => {
  const userUUID = req.decodedToken.user.user.uuid;
  const permission = req.decodedToken.user.permission;
  if (body.contractorUUID) {
    const contractorPermissions =
      await permissionsService.findMySpecificContractorPermissions(
        userUUID,
        body.contractorUUID,
        queryRunner,
      );
    contractorPermissions.forEach((contractorPermission) => {
      if (permission.Contractor) {
        if (permission.Contractor[contractorPermission.contractor.toString()]) {
          permission.Contractor[contractorPermission.contractor.toString()] =
            uniq([
              ...permission.Contractor[
                contractorPermission.contractor.toString()
              ],
              contractorPermission.role,
            ]);
          return;
        }
        permission.Contractor[contractorPermission.contractor.toString()] = [
          contractorPermission.role,
        ];
        return;
      }
      permission.Contractor = {};
      permission.Contractor[contractorPermission.contractor.toString()] = [
        contractorPermission.role,
      ];
    });
  } else if (body.partnerCompanyUUID) {
    const partnerCompanyPermissions =
      await permissionsService.findMyAllPartnerCompanyPermissions(
        userUUID,
        queryRunner,
      );
    partnerCompanyPermissions.permissions.forEach(
      (partnerCompanyPermission) => {
        if (permission.PartnerCompany) {
          if (
            permission.PartnerCompany[
              partnerCompanyPermission.partnerCompany.toString()
            ]
          ) {
            permission.PartnerCompany[
              partnerCompanyPermission.partnerCompany.toString()
            ] = uniq([
              ...permission.PartnerCompany[
                partnerCompanyPermission.partnerCompany.toString()
              ],
              partnerCompanyPermission.role,
            ]);
            return;
          }
          permission.PartnerCompany[
            partnerCompanyPermission.partnerCompany.toString()
          ] = [partnerCompanyPermission.role];
          return;
        }
        permission.PartnerCompany = {};
        permission.PartnerCompany[
          partnerCompanyPermission.partnerCompany.toString()
        ] = [partnerCompanyPermission.role];
      },
    );
  }

  body.attendanceApproved = false;
  body.isFirstAttendance = true; // attendanceApproved: true 조건으로 마지막 출근을 검색했을 때 출근 결과가 나오면 false로 변경된다.

  const contractorAttendanceBody = new CreateContractorAttendanceBodyDto(
    body as CreateContractorAttendanceBodyDto,
  );
  const contractorAttendanceParams = new CreateContractorAttendanceDto();
  contractorAttendanceParams.body = contractorAttendanceBody;
  contractorAttendanceParams.userUUID = userUUID;

  const partnerCompanyAttendanceBody =
    new CreatePartnerCompanyAttendanceBodyDto(
      body as CreatePartnerCompanyAttendanceBodyDto,
    );
  const partnerCompanyAttendanceParams =
    new CreatePartnerCompanyAttendanceDto();
  partnerCompanyAttendanceParams.body = partnerCompanyAttendanceBody;
  partnerCompanyAttendanceParams.userUUID = userUUID;

  const tongPlaceAttendanceBody = new CreateTongPlaceAttendanceBodyDto(body);
  const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
  tongPlaceAttendanceParams.body = tongPlaceAttendanceBody;
  tongPlaceAttendanceParams.userUUID = userUUID;
  const [
    contractorLatestAttendance,
    partnerCompanyLatestAttendance,
    tongPlaceLatestAttendance,
  ] = await Promise.all([
    contractorAttendancesService.findLatestContractorAttendance(
      new FindContractorAttendanceDto({
        userUUID: userUUID,
        contractorUUID: body.contractorUUID ? body.contractorUUID : null,
        tongPlaceUUID: body.tongPlaceUUID,
        attendanceApproved: true,
      }),
      false,
      queryRunner,
    ),
    partnerCompanyAttendancesService.findLatestPartnerCompanyAttendance(
      new FindPartnerCompanyAttendanceDto({
        userUUID: userUUID,
        partnerCompanyUUID: body.partnerCompanyUUID
          ? body.partnerCompanyUUID
          : null,
        tongPlaceUUID: body.tongPlaceUUID,
        attendanceApproved: true,
      }),
      false,
      queryRunner,
    ),
    tongPlaceAttendancesService.findLatestTongPlaceAttendance(
      new FindTongPlaceAttendanceDto({
        userUUID: userUUID,
        tongPlaceUUID: body.tongPlaceUUID,
        attendanceApproved: true,
      }),
      false,
      queryRunner,
    ),
  ]);

  // contractor role
  if (permission.Contractor && permission.Contractor[body.contractorUUID]) {
    if (permission.Contractor[body.contractorUUID].includes(USER_TYPE.VIEWER)) {
      contractorAttendanceBody.role = USER_TYPE.VIEWER;
    } else {
      contractorAttendanceBody.role =
        permission.Contractor[body.contractorUUID][0];
    }
  } else {
    contractorAttendanceBody.role = contractorPermission
      ? contractorPermission.role
      : USER_TYPE.COMMON_MEMBER;
  }
  // contractor isFirstAttendance
  if (
    contractorLatestAttendance &&
    contractorLatestAttendance.attendanceApproved === true
  ) {
    contractorAttendanceBody.isFirstAttendance = false;
  }
  // contractor attendanceApproved
  if (
    contractorAttendanceBody.role === USER_TYPE.ADMIN ||
    contractorAttendanceBody.role === USER_TYPE.OWNER ||
    contractorAttendanceBody.role === USER_TYPE.CO_OWNER ||
    contractorAttendanceBody.role === USER_TYPE.MANAGER ||
    contractorAttendanceBody.role === USER_TYPE.VIEWER
  ) {
    contractorAttendanceBody.attendanceApproved = true;
    partnerCompanyAttendanceBody.attendanceApproved = true;
    tongPlaceAttendanceBody.attendanceApproved = true;
  }

  // partner company role
  if (
    permission.PartnerCompany &&
    permission.PartnerCompany[body.partnerCompanyUUID]
  ) {
    if (
      permission.PartnerCompany[body.partnerCompanyUUID].includes(
        USER_TYPE.VIEWER,
      )
    ) {
      partnerCompanyAttendanceBody.role = USER_TYPE.VIEWER;
    } else {
      partnerCompanyAttendanceBody.role =
        permission.PartnerCompany[body.partnerCompanyUUID][0];
    }
  } else {
    partnerCompanyAttendanceBody.role = partnerCompanyPermission
      ? partnerCompanyPermission.role
      : USER_TYPE.COMMON_MEMBER;
  }
  // partner company isFirstAttendance
  if (
    partnerCompanyLatestAttendance &&
    partnerCompanyLatestAttendance.attendanceApproved === true
  ) {
    partnerCompanyAttendanceBody.isFirstAttendance = false;
  }
  // partner company attendanceApproved
  if (
    partnerCompanyAttendanceBody.role === USER_TYPE.ADMIN ||
    partnerCompanyAttendanceBody.role === USER_TYPE.OWNER ||
    partnerCompanyAttendanceBody.role === USER_TYPE.CO_OWNER ||
    partnerCompanyAttendanceBody.role === USER_TYPE.MANAGER ||
    partnerCompanyAttendanceBody.role === USER_TYPE.VIEWER
  ) {
    contractorAttendanceBody.attendanceApproved = true;
    partnerCompanyAttendanceBody.attendanceApproved = true;
    tongPlaceAttendanceBody.attendanceApproved = true;
  }

  // tong place role
  if (permission.TongPlace && permission.TongPlace[body.tongPlaceUUID]) {
    if (permission.TongPlace[body.tongPlaceUUID].includes(USER_TYPE.VIEWER)) {
      tongPlaceAttendanceBody.role = USER_TYPE.VIEWER;
    } else {
      tongPlaceAttendanceBody.role =
        permission.TongPlace[body.tongPlaceUUID][0];
    }
  } else {
    tongPlaceAttendanceBody.role = tongPlacePermission
      ? tongPlacePermission.role
      : USER_TYPE.COMMON_MEMBER;
  }
  // tong place isFirstAttendance
  if (
    tongPlaceLatestAttendance &&
    tongPlaceLatestAttendance.attendanceApproved === true
  ) {
    tongPlaceAttendanceBody.isFirstAttendance = false;
  }
  // tong place attendanceApproved
  // 현장 권한이 관리자라서 자동적으로 출근이 승인될 때, 다른 resource들은 권한 role 상관없이 똑같이 승인된 출근으로 만들어준다.
  if (
    tongPlaceAttendanceBody.role === USER_TYPE.ADMIN ||
    tongPlaceAttendanceBody.role === USER_TYPE.OWNER ||
    tongPlaceAttendanceBody.role === USER_TYPE.CO_OWNER ||
    tongPlaceAttendanceBody.role === USER_TYPE.MANAGER ||
    tongPlaceAttendanceBody.role === USER_TYPE.VIEWER
  ) {
    contractorAttendanceBody.attendanceApproved = true;
    partnerCompanyAttendanceBody.attendanceApproved = true;
    tongPlaceAttendanceBody.attendanceApproved = true;
  }

  // 신규 등록 당일 출근 승인의 경우 모든 출근의 attendanceApproved를 true로 변경해준다.
  if (body.isAttendanceApprovedForceTrue === true) {
    contractorAttendanceParams.body.attendanceApproved = true;
    partnerCompanyAttendanceParams.body.attendanceApproved = true;
    tongPlaceAttendanceParams.body.attendanceApproved = true;
  }

  // 마지막으로 tong place attendance body에 contractor, partnerCompany role을 세팅해준다.
  if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
    tongPlaceAttendanceBody.contractorRole = contractorAttendanceBody.role;
    return {
      contractorAttendanceParams,
      partnerCompanyAttendanceParams: null,
      tongPlaceAttendanceParams,
    };
  } else if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
  ) {
    if (body.contractorUUID) {
      contractorAttendanceBody.affiliatedCompany = contractor.name;
      tongPlaceAttendanceBody.contractorRole = contractorAttendanceBody.role;
    }
    tongPlaceAttendanceBody.partnerCompanyRole =
      partnerCompanyAttendanceBody.role;
    return {
      contractorAttendanceParams: body.contractorUUID
        ? contractorAttendanceParams
        : null,
      partnerCompanyAttendanceParams,
      tongPlaceAttendanceParams,
    };
  } else {
    return {
      contractorAttendanceParams: null,
      partnerCompanyAttendanceParams: null,
      tongPlaceAttendanceParams,
    };
  }
};

/**
 * 내 현장 출근에서 사용
 * affiliatedCompanyType별로 각 resource의 마지막 출근이 없다면 BadRequest
 */
export const createHistoryResourceAttendanceParam = async (
  body: CreateTongPlaceAttendanceBodyDto,
  req: Request,
  contractorAttendancesService: ContractorAttendancesService,
  partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
  tongPlaceAttendancesService: TongPlaceAttendancesService,
  permissionsService: PermissionsService,
  contractorPermission: ContractorPermission | null,
  partnerCompanyPermission: PartnerCompanyPermission | null,
  tongPlacePermission: TongPlacePermission,
  contractor: Contractor | null,
  queryRunner?: QueryRunner,
): Promise<{
  contractorAttendanceParams: CreateContractorAttendanceDto;
  partnerCompanyAttendanceParams: CreatePartnerCompanyAttendanceDto;
  tongPlaceAttendanceParams: CreateTongPlaceAttendanceDto;
}> => {
  const userUUID = req.decodedToken.user.user.uuid;
  const permission = req.decodedToken.user.permission;
  if (body.contractorUUID) {
    const contractorPermissions =
      await permissionsService.findMySpecificContractorPermissions(
        userUUID,
        body.contractorUUID,
        queryRunner,
      );
    contractorPermissions.forEach((contractorPermission) => {
      if (permission.Contractor) {
        if (permission.Contractor[contractorPermission.contractor.toString()]) {
          permission.Contractor[contractorPermission.contractor.toString()] =
            uniq([
              ...permission.Contractor[
                contractorPermission.contractor.toString()
              ],
              contractorPermission.role,
            ]);
          return;
        }
        permission.Contractor[contractorPermission.contractor.toString()] = [
          contractorPermission.role,
        ];
        return;
      }
      permission.Contractor = {};
      permission.Contractor[contractorPermission.contractor.toString()] = [
        contractorPermission.role,
      ];
    });
  } else if (body.partnerCompanyUUID) {
    const partnerCompanyPermissions =
      await permissionsService.findMyAllPartnerCompanyPermissions(
        userUUID,
        queryRunner,
      );
    partnerCompanyPermissions.permissions.forEach(
      (partnerCompanyPermission) => {
        if (permission.PartnerCompany) {
          if (
            permission.PartnerCompany[
              partnerCompanyPermission.partnerCompany.toString()
            ]
          ) {
            permission.PartnerCompany[
              partnerCompanyPermission.partnerCompany.toString()
            ] = uniq([
              ...permission.PartnerCompany[
                partnerCompanyPermission.partnerCompany.toString()
              ],
              partnerCompanyPermission.role,
            ]);
            return;
          }
          permission.PartnerCompany[
            partnerCompanyPermission.partnerCompany.toString()
          ] = [partnerCompanyPermission.role];
          return;
        }
        permission.PartnerCompany = {};
        permission.PartnerCompany[
          partnerCompanyPermission.partnerCompany.toString()
        ] = [partnerCompanyPermission.role];
      },
    );
  }
  body.attendanceApproved = false;
  body.isFirstAttendance = false; // 내 현장 출근은 기존 출근 이력이 있는 사람들만 출근신청을 하기 때문에 첫 출근은 아니다

  const contractorAttendanceBody = new CreateContractorAttendanceBodyDto(
    body as CreateContractorAttendanceBodyDto,
  );
  const contractorAttendanceParams = new CreateContractorAttendanceDto();
  contractorAttendanceParams.body = contractorAttendanceBody;
  contractorAttendanceParams.userUUID = userUUID;

  const partnerCompanyAttendanceBody =
    new CreatePartnerCompanyAttendanceBodyDto(
      body as CreatePartnerCompanyAttendanceBodyDto,
    );
  const partnerCompanyAttendanceParams =
    new CreatePartnerCompanyAttendanceDto();
  partnerCompanyAttendanceParams.body = partnerCompanyAttendanceBody;
  partnerCompanyAttendanceParams.userUUID = userUUID;

  const tongPlaceAttendanceBody = new CreateTongPlaceAttendanceBodyDto(body);
  const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
  tongPlaceAttendanceParams.body = tongPlaceAttendanceBody;
  tongPlaceAttendanceParams.userUUID = userUUID;
  const [
    contractorLatestAttendance,
    partnerCompanyLatestAttendance,
    tongPlaceLatestAttendance,
  ] = await Promise.all([
    contractorAttendancesService.findLatestContractorAttendance(
      new FindContractorAttendanceDto({
        userUUID: userUUID,
        contractorUUID: body.contractorUUID ? body.contractorUUID : null,
        tongPlaceUUID: body.tongPlaceUUID,
      }),
      false,
      queryRunner,
    ),
    partnerCompanyAttendancesService.findLatestPartnerCompanyAttendance(
      new FindPartnerCompanyAttendanceDto({
        userUUID: userUUID,
        partnerCompanyUUID: body.partnerCompanyUUID
          ? body.partnerCompanyUUID
          : null,
        tongPlaceUUID: body.tongPlaceUUID,
      }),
      false,
      queryRunner,
    ),
    tongPlaceAttendancesService.findLatestTongPlaceAttendance(
      new FindTongPlaceAttendanceDto({
        userUUID: userUUID,
        tongPlaceUUID: body.tongPlaceUUID,
      }),
      false,
      queryRunner,
    ),
  ]);
  if (!tongPlaceLatestAttendance) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist latest tong place attendance.`,
    });
  }

  // contractor role
  if (permission.Contractor && permission.Contractor[body.contractorUUID]) {
    if (permission.Contractor[body.contractorUUID].includes(USER_TYPE.VIEWER)) {
      contractorAttendanceBody.role = USER_TYPE.VIEWER;
    } else {
      contractorAttendanceBody.role =
        permission.Contractor[body.contractorUUID][0];
    }
  } else {
    contractorAttendanceBody.role = contractorPermission
      ? contractorPermission.role
      : USER_TYPE.COMMON_MEMBER;
  }
  // contractor attendanceApproved
  if (
    contractorAttendanceBody.role === USER_TYPE.ADMIN ||
    contractorAttendanceBody.role === USER_TYPE.OWNER ||
    contractorAttendanceBody.role === USER_TYPE.CO_OWNER ||
    contractorAttendanceBody.role === USER_TYPE.MANAGER ||
    contractorAttendanceBody.role === USER_TYPE.VIEWER
  ) {
    contractorAttendanceBody.attendanceApproved = true;
    partnerCompanyAttendanceBody.attendanceApproved = true;
    tongPlaceAttendanceBody.attendanceApproved = true;
  }

  // partner company role
  if (
    permission.PartnerCompany &&
    permission.PartnerCompany[body.partnerCompanyUUID]
  ) {
    if (
      permission.PartnerCompany[body.partnerCompanyUUID].includes(
        USER_TYPE.VIEWER,
      )
    ) {
      partnerCompanyAttendanceBody.role = USER_TYPE.VIEWER;
    } else {
      partnerCompanyAttendanceBody.role =
        permission.PartnerCompany[body.partnerCompanyUUID][0];
    }
  } else {
    partnerCompanyAttendanceBody.role = partnerCompanyPermission
      ? partnerCompanyPermission.role
      : USER_TYPE.COMMON_MEMBER;
  }
  // partner company attendanceApproved
  if (
    partnerCompanyAttendanceBody.role === USER_TYPE.ADMIN ||
    partnerCompanyAttendanceBody.role === USER_TYPE.OWNER ||
    partnerCompanyAttendanceBody.role === USER_TYPE.CO_OWNER ||
    partnerCompanyAttendanceBody.role === USER_TYPE.MANAGER ||
    partnerCompanyAttendanceBody.role === USER_TYPE.VIEWER
  ) {
    contractorAttendanceBody.attendanceApproved = true;
    partnerCompanyAttendanceBody.attendanceApproved = true;
    tongPlaceAttendanceBody.attendanceApproved = true;
  }

  // tong place role
  if (permission.TongPlace && permission.TongPlace[body.tongPlaceUUID]) {
    if (permission.TongPlace[body.tongPlaceUUID].includes(USER_TYPE.VIEWER)) {
      tongPlaceAttendanceBody.role = USER_TYPE.VIEWER;
    } else {
      tongPlaceAttendanceBody.role =
        permission.TongPlace[body.tongPlaceUUID][0];
    }
  } else {
    tongPlaceAttendanceBody.role = tongPlacePermission
      ? tongPlacePermission.role
      : USER_TYPE.COMMON_MEMBER;
  }
  // tong place attendanceApproved
  // 현장 권한이 관리자라서 자동적으로 출근이 승인될 때, 다른 resource들은 권한 role 상관없이 똑같이 승인된 출근으로 만들어준다.
  if (
    tongPlaceAttendanceBody.role === USER_TYPE.ADMIN ||
    tongPlaceAttendanceBody.role === USER_TYPE.OWNER ||
    tongPlaceAttendanceBody.role === USER_TYPE.CO_OWNER ||
    tongPlaceAttendanceBody.role === USER_TYPE.MANAGER ||
    tongPlaceAttendanceBody.role === USER_TYPE.VIEWER
  ) {
    contractorAttendanceBody.attendanceApproved = true;
    partnerCompanyAttendanceBody.attendanceApproved = true;
    tongPlaceAttendanceBody.attendanceApproved = true;
  }

  // 신규 등록 당일 출근 승인의 경우 모든 출근의 attendanceApproved를 true로 변경해준다.
  if (body.isAttendanceApprovedForceTrue === true) {
    contractorAttendanceParams.body.attendanceApproved = true;
    partnerCompanyAttendanceParams.body.attendanceApproved = true;
    tongPlaceAttendanceParams.body.attendanceApproved = true;
  }

  // 마지막으로 tong place attendance body에 contractor, partnerCompany role을 세팅해준다.
  // affiliatedCompanyType별로 마지막 출근이 없으면 BadRequest
  if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
    if (!contractorLatestAttendance) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist latest tong place attendance.`,
      });
    }
    tongPlaceAttendanceBody.contractorRole = contractorAttendanceBody.role;
    return {
      contractorAttendanceParams,
      partnerCompanyAttendanceParams: null,
      tongPlaceAttendanceParams,
    };
  } else if (
    body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
  ) {
    if (body.contractorUUID) {
      if (!contractorLatestAttendance || !partnerCompanyLatestAttendance) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist latest tong place attendance.`,
        });
      }
      contractorAttendanceBody.affiliatedCompany = contractor.name;
      tongPlaceAttendanceBody.contractorRole = contractorAttendanceBody.role;
    }
    if (!partnerCompanyLatestAttendance) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist latest tong place attendance.`,
      });
    }
    tongPlaceAttendanceBody.partnerCompanyRole =
      partnerCompanyAttendanceBody.role;
    return {
      contractorAttendanceParams: body.contractorUUID
        ? contractorAttendanceParams
        : null,
      partnerCompanyAttendanceParams,
      tongPlaceAttendanceParams,
    };
  } else {
    // tongPlaceLatestAttendance의 경우 위에서 먼저 체크하기 때문에 다시 체크하지 않아도 됨
    return {
      contractorAttendanceParams: null,
      partnerCompanyAttendanceParams: null,
      tongPlaceAttendanceParams,
    };
  }
};
