import { Injectable } from '@nestjs/common';
import { ContractorAttendanceCountsService } from '../contractor-attendance-counts/contractor-attendance-counts.service';
import { PartnerCompanyAttendanceCountsService } from '../partner-company-attendance-counts/partner-company-attendance-counts.service';
import { TongPlaceAttendanceCountsService } from '../tong-place-attendance-counts/tong-place-attendance-counts.service';
import { QueryRunner } from 'typeorm';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import {
  FindContractorAttendanceCountDto,
  FindPartnerCompanyAttendanceCountDto,
  FindTongPlaceAttendanceCountDto,
} from './dto/find-attendance-counts.dto';
import {
  CreateContractorAttendanceCountDto,
  CreatePartnerCompanyAttendanceCountDto,
  CreateTongPlaceAttendanceCountDto,
} from './dto/create-attendance-counts.dto';
import {
  UpdateContractorAttendanceCountDto,
  UpdatePartnerCompanyAttendanceCountDto,
  UpdateTongPlaceAttendanceCountDto,
} from './dto/update-attendance-counts.dto';
import {
  CreateContractorAttendanceDto,
  CreatePartnerCompanyAttendanceDto,
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UpdateTongPlaceLeaveWorkTimeBodyDto } from '../attendances/dto/update-leave-work-time.dto';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { differenceInYears } from 'date-fns';
import { Profile } from '../profiles/entities/profile.entity';
import * as moment from 'moment-timezone';
import { TIME_ZONE } from '../tong-places/enum/tong-place-time-zone';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';

@Injectable()
export class AttendanceCountsService {
  constructor(
    private readonly contractorAttendanceCountsService: ContractorAttendanceCountsService,
    private readonly partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService,
    private readonly tongPlaceAttendanceCountsService: TongPlaceAttendanceCountsService,
  ) {}

  async findAndCreateContractorAttendanceCounts(
    params: CreateTongPlaceAttendanceBodyDto,
    tongPlace?: TongPlace,
    queryRunner?: QueryRunner,
  ) {
    const findParams = {
      targetDay: moment
        .tz(
          params.attendanceTime,
          tongPlace ? tongPlace.timeZoneLocale : TIME_ZONE['Asia/Seoul'],
        )
        .startOf('day')
        .toDate(),
      contractorUUID: params.contractorUUID,
      tongPlaceUUID: params.tongPlaceUUID,
    };
    const countParams = {
      targetDay: params.attendanceTime,
      contractorUUID: params.contractorUUID,
      tongPlaceUUID: params.tongPlaceUUID,
    };
    const findContractorAttendanceCountParams =
      new FindContractorAttendanceCountDto(findParams);
    const createContractorAttendanceCountParams =
      new CreateContractorAttendanceCountDto(countParams);
    let contractorAttendanceCount =
      await this.contractorAttendanceCountsService.findOneContractorAttendanceCount(
        findContractorAttendanceCountParams,
        queryRunner,
      );
    if (!contractorAttendanceCount) {
      contractorAttendanceCount =
        await this.contractorAttendanceCountsService.createContractorAttendanceCount(
          createContractorAttendanceCountParams,
          queryRunner,
        );
    }
    return contractorAttendanceCount;
  }
  async findAndCreatePartnerCompanyAttendanceCounts(
    params: CreateTongPlaceAttendanceBodyDto,
    tongPlace?: TongPlace,
    queryRunner?: QueryRunner,
  ) {
    const findParams = {
      targetDay: moment
        .tz(
          params.attendanceTime,
          tongPlace ? tongPlace.timeZoneLocale : TIME_ZONE['Asia/Seoul'],
        )
        .startOf('day')
        .toDate(),
      partnerCompanyUUID: params.partnerCompanyUUID,
      tongPlaceUUID: params.tongPlaceUUID,
    };
    const countParams = {
      targetDay: params.attendanceTime,
      partnerCompanyUUID: params.partnerCompanyUUID,
      tongPlaceUUID: params.tongPlaceUUID,
    };
    const findPartnerCompanyAttendanceCountParams =
      new FindPartnerCompanyAttendanceCountDto(findParams);
    const createPartnerCompanyAttendanceCountParams =
      new CreatePartnerCompanyAttendanceCountDto(countParams);
    let partnerCompanyAttendanceCount =
      await this.partnerCompanyAttendanceCountsService.findOnePartnerCompanyAttendanceCount(
        findPartnerCompanyAttendanceCountParams,
        queryRunner,
      );
    if (!partnerCompanyAttendanceCount) {
      partnerCompanyAttendanceCount =
        await this.partnerCompanyAttendanceCountsService.createPartnerCompanyAttendanceCount(
          createPartnerCompanyAttendanceCountParams,
          queryRunner,
        );
    }
    return partnerCompanyAttendanceCount;
  }
  async findAndCreateTongPlaceAttendanceCounts(
    params: CreateTongPlaceAttendanceBodyDto,
    tongPlace?: TongPlace,
    queryRunner?: QueryRunner,
  ) {
    const findParams = {
      targetDay: moment
        .tz(
          params.attendanceTime,
          tongPlace ? tongPlace.timeZoneLocale : TIME_ZONE['Asia/Seoul'],
        )
        .startOf('day')
        .toDate(),
      tongPlaceUUID: params.tongPlaceUUID,
    };
    const countParams = {
      targetDay: params.attendanceTime,
      tongPlaceUUID: params.tongPlaceUUID,
    };
    const findTongPlaceAttendanceCountParams =
      new FindTongPlaceAttendanceCountDto(findParams);
    const createTongPlaceAttendanceCountParams =
      new CreateTongPlaceAttendanceCountDto(countParams);
    let tongPlaceAttendanceCount =
      await this.tongPlaceAttendanceCountsService.findOneTongPlaceAttendanceCount(
        findTongPlaceAttendanceCountParams,
        queryRunner,
      );
    if (!tongPlaceAttendanceCount) {
      tongPlaceAttendanceCount =
        await this.tongPlaceAttendanceCountsService.createTongPlaceAttendanceCount(
          createTongPlaceAttendanceCountParams,
          queryRunner,
        );
    }
    return tongPlaceAttendanceCount;
  }
  async findAndCreateAttendanceCounts(
    params: CreateTongPlaceAttendanceBodyDto,
    contractor?: Contractor | null,
    partnerCompany?: PartnerCompany | null,
    tongPlace?: TongPlace | null,
    queryRunner?: QueryRunner,
  ) {
    if (params.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
      const [contractorAttendanceCount, tongPlaceAttendanceCount] =
        await Promise.all([
          this.findAndCreateContractorAttendanceCounts(
            params,
            tongPlace,
            queryRunner,
          ),
          this.findAndCreateTongPlaceAttendanceCounts(
            params,
            tongPlace,
            queryRunner,
          ),
        ]);
      return {
        contractorAttendanceCount,
        partnerCompanyAttendanceCount: null,
        tongPlaceAttendanceCount,
      };
    } else if (
      params.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
    ) {
      const [partnerCompanyAttendanceCount, tongPlaceAttendanceCount] =
        await Promise.all([
          this.findAndCreatePartnerCompanyAttendanceCounts(
            params,
            tongPlace,
            queryRunner,
          ),
          this.findAndCreateTongPlaceAttendanceCounts(
            params,
            tongPlace,
            queryRunner,
          ),
        ]);
      let contractorAttendanceCount = null;
      if (params.contractorUUID) {
        contractorAttendanceCount =
          await this.findAndCreateContractorAttendanceCounts(
            params,
            tongPlace,
            queryRunner,
          );
      }
      return {
        contractorAttendanceCount,
        partnerCompanyAttendanceCount,
        tongPlaceAttendanceCount,
      };
    } else if (
      params.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.TONG_PLACE
    ) {
      const tongPlaceAttendanceCount =
        await this.findAndCreateTongPlaceAttendanceCounts(
          params,
          tongPlace,
          queryRunner,
        );
      return {
        contractorAttendanceCount: null,
        partnerCompanyAttendanceCount: null,
        tongPlaceAttendanceCount,
      };
    }
  }

  async updateContractorAttendanceCountWithRole(
    params: UpdateContractorAttendanceCountDto,
    role: USER_TYPE,
    contractorAttendanceParams: CreateContractorAttendanceDto,
    profile: Profile,
    queryRunner?: QueryRunner,
  ) {
    const birthDay = profile.birthDay;
    params.counting += 1;
    if (role === USER_TYPE.COMMON_MEMBER) {
      params.commonMemberCounting += 1;
      if (contractorAttendanceParams.body.isFirstAttendance === true) {
        params.firstAttendanceCommonMemberCounting += 1;
      }
      if (birthDay !== null) {
        if (differenceInYears(new Date(), new Date(birthDay)) >= 65) {
          params.elderlyCommonMemberCounting += 1;
        }
      }
    } else if (role === USER_TYPE.VIEWER) {
      params.counting -= 1;
      return;
    } else {
      params.administratorCounting += 1;
      if (contractorAttendanceParams.body.isFirstAttendance === true) {
        params.firstAttendanceAdministratorCounting += 1;
      }
      if (birthDay !== null) {
        if (differenceInYears(new Date(), new Date(birthDay)) >= 65) {
          params.elderlyAdministratorCounting += 1;
        }
      }
    }
    return await this.contractorAttendanceCountsService.increaseContractorAttendanceCount(
      params,
      queryRunner,
    );
  }
  async updatePartnerCompanyAttendanceCountWithRole(
    params: UpdatePartnerCompanyAttendanceCountDto,
    role: USER_TYPE,
    partnerCompanyAttendanceParams: CreatePartnerCompanyAttendanceDto,
    profile: Profile,
    queryRunner?: QueryRunner,
  ) {
    const birthDay = profile.birthDay;
    params.counting += 1;
    if (role === USER_TYPE.COMMON_MEMBER) {
      params.commonMemberCounting += 1;
      if (partnerCompanyAttendanceParams.body.isFirstAttendance === true) {
        params.firstAttendanceCommonMemberCounting += 1;
      }
      if (birthDay !== null) {
        if (differenceInYears(new Date(), new Date(birthDay)) >= 65) {
          params.elderlyCommonMemberCounting += 1;
        }
      }
    } else if (role === USER_TYPE.VIEWER) {
      params.counting -= 1;
      return;
    } else {
      params.administratorCounting += 1;
      if (partnerCompanyAttendanceParams.body.isFirstAttendance === true) {
        params.firstAttendanceAdministratorCounting += 1;
      }
      if (birthDay !== null) {
        if (differenceInYears(new Date(), new Date(birthDay)) >= 65) {
          params.elderlyAdministratorCounting += 1;
        }
      }
    }
    return await this.partnerCompanyAttendanceCountsService.increasePartnerCompanyAttendanceCount(
      params,
      queryRunner,
    );
  }
  async updateTongPlaceAttendanceCountWithRole(
    params: UpdateTongPlaceAttendanceCountDto,
    role: USER_TYPE,
    tongPlaceAttendanceParams: CreateTongPlaceAttendanceDto,
    profile: Profile,
    queryRunner?: QueryRunner,
  ) {
    const birthDay = profile.birthDay;
    params.counting += 1;
    if (role === USER_TYPE.COMMON_MEMBER) {
      params.commonMemberCounting += 1;
      if (tongPlaceAttendanceParams.body.isFirstAttendance === true) {
        params.firstAttendanceCommonMemberCounting += 1;
      }
      if (birthDay !== null) {
        if (differenceInYears(new Date(), new Date(birthDay)) >= 65) {
          params.elderlyCommonMemberCounting += 1;
        }
      }
    } else if (role === USER_TYPE.VIEWER) {
      params.counting -= 1;
      return;
    } else {
      params.administratorCounting += 1;
      if (tongPlaceAttendanceParams.body.isFirstAttendance === true) {
        params.firstAttendanceAdministratorCounting += 1;
      }
      if (birthDay !== null) {
        if (differenceInYears(new Date(), new Date(birthDay)) >= 65) {
          params.elderlyAdministratorCounting += 1;
        }
      }
    }
    return await this.tongPlaceAttendanceCountsService.increaseTongPlaceAttendanceCount(
      params,
      queryRunner,
    );
  }

  async attendanceCountUpdateWithRoleWhenApproved(
    contractorAttendanceParams: CreateContractorAttendanceDto | null,
    partnerCompanyAttendanceParams: CreatePartnerCompanyAttendanceDto | null,
    tongPlaceAttendanceParams: CreateTongPlaceAttendanceDto,
    profile: Profile,
    contractor?: Contractor | null,
    partnerCompany?: PartnerCompany | null,
    tongPlace?: TongPlace | null,
    queryRunner?: QueryRunner,
  ) {
    const contractorTargetDay = moment
      .tz(
        new Date(tongPlaceAttendanceParams.body.attendanceTime),
        tongPlace ? tongPlace.timeZoneLocale : TIME_ZONE['Asia/Seoul'],
      )
      .startOf('day')
      .toDate();
    const contractorUpdateParams = {
      targetDay: contractorTargetDay,
      counting: 0,
      administratorCounting: 0,
      commonMemberCounting: 0,
      firstAttendanceAdministratorCounting: 0,
      firstAttendanceCommonMemberCounting: 0,
      elderlyAdministratorCounting: 0,
      elderlyCommonMemberCounting: 0,
      contractorUUID: tongPlaceAttendanceParams.body.contractorUUID,
      partnerCompanyUUID: tongPlaceAttendanceParams.body.partnerCompanyUUID,
      tongPlaceUUID: tongPlaceAttendanceParams.body.tongPlaceUUID,
    };
    const partnerCompanyTargetDay = moment
      .tz(
        new Date(tongPlaceAttendanceParams.body.attendanceTime),
        tongPlace ? tongPlace.timeZoneLocale : TIME_ZONE['Asia/Seoul'],
      )
      .startOf('day')
      .toDate();
    const partnerCompanyUpdateParams = {
      targetDay: partnerCompanyTargetDay,
      counting: 0,
      administratorCounting: 0,
      commonMemberCounting: 0,
      firstAttendanceAdministratorCounting: 0,
      firstAttendanceCommonMemberCounting: 0,
      elderlyAdministratorCounting: 0,
      elderlyCommonMemberCounting: 0,
      contractorUUID: tongPlaceAttendanceParams.body.contractorUUID,
      partnerCompanyUUID: tongPlaceAttendanceParams.body.partnerCompanyUUID,
      tongPlaceUUID: tongPlaceAttendanceParams.body.tongPlaceUUID,
    };
    const tongPlaceTargetDay = moment
      .tz(
        new Date(tongPlaceAttendanceParams.body.attendanceTime),
        tongPlace ? tongPlace.timeZoneLocale : TIME_ZONE['Asia/Seoul'],
      )
      .startOf('day')
      .toDate();
    const tongPlaceUpdateParams = {
      targetDay: tongPlaceTargetDay,
      counting: 0,
      administratorCounting: 0,
      commonMemberCounting: 0,
      firstAttendanceAdministratorCounting: 0,
      firstAttendanceCommonMemberCounting: 0,
      elderlyAdministratorCounting: 0,
      elderlyCommonMemberCounting: 0,
      contractorUUID: tongPlaceAttendanceParams.body.contractorUUID,
      partnerCompanyUUID: tongPlaceAttendanceParams.body.partnerCompanyUUID,
      tongPlaceUUID: tongPlaceAttendanceParams.body.tongPlaceUUID,
    };
    const updateContractorParams = new UpdateContractorAttendanceCountDto(
      contractorUpdateParams,
    );
    const updatePartnerCompanyParams =
      new UpdatePartnerCompanyAttendanceCountDto(partnerCompanyUpdateParams);
    const updateTongPlaceParams = new UpdateTongPlaceAttendanceCountDto(
      tongPlaceUpdateParams,
    );
    if (
      tongPlaceAttendanceParams.body.affiliatedCompanyType ===
      ATTENDANCE_COMPANY_TYPE.CONTRACTOR
    ) {
      let contractorAttendanceCount;
      let tongPlaceAttendanceCount;
      if (contractorAttendanceParams.body.attendanceApproved) {
        contractorAttendanceCount =
          await this.updateContractorAttendanceCountWithRole(
            updateContractorParams,
            tongPlaceAttendanceParams.body.contractorRole as USER_TYPE,
            contractorAttendanceParams,
            profile,
            queryRunner,
          );
      }
      if (tongPlaceAttendanceParams.body.attendanceApproved) {
        tongPlaceAttendanceCount =
          await this.updateTongPlaceAttendanceCountWithRole(
            updateTongPlaceParams,
            tongPlaceAttendanceParams.body.role as USER_TYPE,
            tongPlaceAttendanceParams,
            profile,
            queryRunner,
          );
      }
      return {
        contractorAttendanceCount,
        partnerCompanyAttendanceCount: null,
        tongPlaceAttendanceCount,
      };
    } else if (
      tongPlaceAttendanceParams.body.affiliatedCompanyType ===
      ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
    ) {
      let contractorAttendanceCount;
      let partnerCompanyAttendanceCount;
      let tongPlaceAttendanceCount;
      if (tongPlaceAttendanceParams.body.contractorUUID) {
        if (contractorAttendanceParams.body.attendanceApproved) {
          contractorAttendanceCount =
            await this.updateContractorAttendanceCountWithRole(
              updateContractorParams,
              tongPlaceAttendanceParams.body.contractorRole as USER_TYPE,
              contractorAttendanceParams,
              profile,
              queryRunner,
            );
        }
      }
      if (partnerCompanyAttendanceParams.body.attendanceApproved) {
        partnerCompanyAttendanceCount =
          await this.updatePartnerCompanyAttendanceCountWithRole(
            updatePartnerCompanyParams,
            tongPlaceAttendanceParams.body.partnerCompanyRole as USER_TYPE,
            partnerCompanyAttendanceParams,
            profile,
            queryRunner,
          );
      }
      if (tongPlaceAttendanceParams.body.attendanceApproved) {
        tongPlaceAttendanceCount =
          await this.updateTongPlaceAttendanceCountWithRole(
            updateTongPlaceParams,
            tongPlaceAttendanceParams.body.role as USER_TYPE,
            tongPlaceAttendanceParams,
            profile,
            queryRunner,
          );
      }
      return {
        contractorAttendanceCount,
        partnerCompanyAttendanceCount,
        tongPlaceAttendanceCount,
      };
    } else if (
      tongPlaceAttendanceParams.body.affiliatedCompanyType ===
      ATTENDANCE_COMPANY_TYPE.TONG_PLACE
    ) {
      let tongPlaceAttendanceCount;
      if (tongPlaceAttendanceParams.body.attendanceApproved) {
        tongPlaceAttendanceCount =
          await this.updateTongPlaceAttendanceCountWithRole(
            updateTongPlaceParams,
            tongPlaceAttendanceParams.body.role as USER_TYPE,
            tongPlaceAttendanceParams,
            profile,
            queryRunner,
          );
      }
      return {
        contractorAttendanceCount: null,
        partnerCompanyAttendanceCount: null,
        tongPlaceAttendanceCount,
      };
    }
  }
  async attendanceCountUpdateWithRole(
    contractorAttendanceParams: CreateContractorAttendanceDto | null,
    partnerCompanyAttendanceParams: CreatePartnerCompanyAttendanceDto | null,
    tongPlaceAttendanceParams: CreateTongPlaceAttendanceDto,
    profile: Profile,
    contractor?: Contractor | null,
    partnerCompany?: PartnerCompany | null,
    tongPlace?: TongPlace | null,
    queryRunner?: QueryRunner,
  ) {
    const contractorTargetDay = moment
      .tz(
        new Date(tongPlaceAttendanceParams.body.attendanceTime),
        tongPlace ? tongPlace.timeZoneLocale : TIME_ZONE['Asia/Seoul'],
      )
      .startOf('day')
      .toDate();
    const contractorUpdateParams = {
      targetDay: contractorTargetDay,
      counting: 0,
      administratorCounting: 0,
      commonMemberCounting: 0,
      firstAttendanceAdministratorCounting: 0,
      firstAttendanceCommonMemberCounting: 0,
      elderlyAdministratorCounting: 0,
      elderlyCommonMemberCounting: 0,
      contractorUUID: tongPlaceAttendanceParams.body.contractorUUID,
      partnerCompanyUUID: tongPlaceAttendanceParams.body.partnerCompanyUUID,
      tongPlaceUUID: tongPlaceAttendanceParams.body.tongPlaceUUID,
    };
    const partnerCompanyTargetDay = moment
      .tz(
        new Date(tongPlaceAttendanceParams.body.attendanceTime),
        tongPlace ? tongPlace.timeZoneLocale : TIME_ZONE['Asia/Seoul'],
      )
      .startOf('day')
      .toDate();
    const partnerCompanyUpdateParams = {
      targetDay: partnerCompanyTargetDay,
      counting: 0,
      administratorCounting: 0,
      commonMemberCounting: 0,
      firstAttendanceAdministratorCounting: 0,
      firstAttendanceCommonMemberCounting: 0,
      elderlyAdministratorCounting: 0,
      elderlyCommonMemberCounting: 0,
      contractorUUID: tongPlaceAttendanceParams.body.contractorUUID,
      partnerCompanyUUID: tongPlaceAttendanceParams.body.partnerCompanyUUID,
      tongPlaceUUID: tongPlaceAttendanceParams.body.tongPlaceUUID,
    };
    const tongPlaceTargetDay = moment
      .tz(
        new Date(tongPlaceAttendanceParams.body.attendanceTime),
        tongPlace ? tongPlace.timeZoneLocale : TIME_ZONE['Asia/Seoul'],
      )
      .startOf('day')
      .toDate();
    const tongPlaceUpdateParams = {
      targetDay: tongPlaceTargetDay,
      counting: 0,
      administratorCounting: 0,
      commonMemberCounting: 0,
      firstAttendanceAdministratorCounting: 0,
      firstAttendanceCommonMemberCounting: 0,
      elderlyAdministratorCounting: 0,
      elderlyCommonMemberCounting: 0,
      contractorUUID: tongPlaceAttendanceParams.body.contractorUUID,
      partnerCompanyUUID: tongPlaceAttendanceParams.body.partnerCompanyUUID,
      tongPlaceUUID: tongPlaceAttendanceParams.body.tongPlaceUUID,
    };
    const updateContractorParams = new UpdateContractorAttendanceCountDto(
      contractorUpdateParams,
    );
    const updatePartnerCompanyParams =
      new UpdatePartnerCompanyAttendanceCountDto(partnerCompanyUpdateParams);
    const updateTongPlaceParams = new UpdateTongPlaceAttendanceCountDto(
      tongPlaceUpdateParams,
    );
    if (
      tongPlaceAttendanceParams.body.affiliatedCompanyType ===
      ATTENDANCE_COMPANY_TYPE.CONTRACTOR
    ) {
      const [contractorAttendanceCount, tongPlaceAttendanceCount] =
        await Promise.all([
          this.updateContractorAttendanceCountWithRole(
            updateContractorParams,
            tongPlaceAttendanceParams.body.contractorRole as USER_TYPE,
            contractorAttendanceParams,
            profile,
            queryRunner,
          ),
          this.updateTongPlaceAttendanceCountWithRole(
            updateTongPlaceParams,
            tongPlaceAttendanceParams.body.role as USER_TYPE,
            tongPlaceAttendanceParams,
            profile,
            queryRunner,
          ),
        ]);
      return {
        contractorAttendanceCount,
        partnerCompanyAttendanceCount: null,
        tongPlaceAttendanceCount,
      };
    } else if (
      tongPlaceAttendanceParams.body.affiliatedCompanyType ===
      ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
    ) {
      let contractorAttendanceCount = null;
      if (tongPlaceAttendanceParams.body.contractorUUID) {
        contractorAttendanceCount =
          await this.updateContractorAttendanceCountWithRole(
            updateContractorParams,
            tongPlaceAttendanceParams.body.contractorRole as USER_TYPE,
            contractorAttendanceParams,
            profile,
            queryRunner,
          );
      }
      const [partnerCompanyAttendanceCount, tongPlaceAttendanceCount] =
        await Promise.all([
          this.updatePartnerCompanyAttendanceCountWithRole(
            updatePartnerCompanyParams,
            tongPlaceAttendanceParams.body.partnerCompanyRole as USER_TYPE,
            partnerCompanyAttendanceParams,
            profile,
            queryRunner,
          ),
          this.updateTongPlaceAttendanceCountWithRole(
            updateTongPlaceParams,
            tongPlaceAttendanceParams.body.role as USER_TYPE,
            tongPlaceAttendanceParams,
            profile,
            queryRunner,
          ),
        ]);
      return {
        contractorAttendanceCount,
        partnerCompanyAttendanceCount,
        tongPlaceAttendanceCount,
      };
    } else if (
      tongPlaceAttendanceParams.body.affiliatedCompanyType ===
      ATTENDANCE_COMPANY_TYPE.TONG_PLACE
    ) {
      const tongPlaceAttendanceCount =
        await this.updateTongPlaceAttendanceCountWithRole(
          updateTongPlaceParams,
          tongPlaceAttendanceParams.body.role as USER_TYPE,
          tongPlaceAttendanceParams,
          profile,
          queryRunner,
        );
      return {
        contractorAttendanceCount: null,
        partnerCompanyAttendanceCount: null,
        tongPlaceAttendanceCount,
      };
    }
  }

  async updateContractorAttendanceLeaveWorkCountWithRole(
    params: UpdateContractorAttendanceCountDto,
    role: USER_TYPE,
    accident?: boolean,
    queryRunner?: QueryRunner,
  ) {
    if (role === USER_TYPE.COMMON_MEMBER) {
      params.leaveWorkCounting += 1;
      params.leaveWorkCommonMemberCounting += 1;
      if (accident === true) {
        params.leaveWorkCommonMemberAccidentCounting += 1;
      }
    } else if (role === USER_TYPE.VIEWER) {
      params.leaveWorkCounting = 0;
    } else {
      params.leaveWorkCounting += 1;
      params.leaveWorkAdministratorCounting += 1;
      if (accident === true) {
        params.leaveWorkAdministratorAccidentCounting += 1;
      }
    }
    return await this.contractorAttendanceCountsService.updateContractorAttendanceCountByFindParams(
      params,
      new FindContractorAttendanceCountDto({
        targetDay: params.targetDay,
        contractorUUID: params.contractorUUID,
        tongPlaceUUID: params.tongPlaceUUID,
      }),
      queryRunner,
    );
  }
  async updatePartnerCompanyAttendanceLeaveWorkCountWithRole(
    params: UpdatePartnerCompanyAttendanceCountDto,
    role: USER_TYPE,
    accident?: boolean,
    queryRunner?: QueryRunner,
  ) {
    if (role === USER_TYPE.COMMON_MEMBER) {
      params.leaveWorkCounting += 1;
      params.leaveWorkCommonMemberCounting += 1;
      if (accident === true) {
        params.leaveWorkCommonMemberAccidentCounting += 1;
      }
    } else if (role === USER_TYPE.VIEWER) {
      params.leaveWorkCounting = 0;
    } else {
      params.leaveWorkCounting += 1;
      params.leaveWorkAdministratorCounting += 1;
      if (accident === true) {
        params.leaveWorkAdministratorAccidentCounting += 1;
      }
    }
    return await this.partnerCompanyAttendanceCountsService.updatePartnerCompanyAttendanceCountByFindParams(
      params,
      new FindPartnerCompanyAttendanceCountDto({
        targetDay: params.targetDay,
        partnerCompanyUUID: params.partnerCompanyUUID,
        tongPlaceUUID: params.tongPlaceUUID,
      }),
      queryRunner,
    );
  }
  async updateTongPlaceAttendanceLeaveWorkCountWithRole(
    params: UpdateTongPlaceAttendanceCountDto,
    role: USER_TYPE,
    accident?: boolean,
    queryRunner?: QueryRunner,
  ) {
    if (role === USER_TYPE.COMMON_MEMBER) {
      params.leaveWorkCounting += 1;
      params.leaveWorkCommonMemberCounting += 1;
      if (accident === true) {
        params.leaveWorkCommonMemberAccidentCounting += 1;
      }
    } else if (role === USER_TYPE.VIEWER) {
      params.leaveWorkCounting = 0;
    } else {
      params.leaveWorkCounting += 1;
      params.leaveWorkAdministratorCounting += 1;
      if (accident === true) {
        params.leaveWorkAdministratorAccidentCounting += 1;
      }
    }
    return await this.tongPlaceAttendanceCountsService.updateTongPlaceAttendanceCountByFindParams(
      params,
      new FindTongPlaceAttendanceCountDto({
        targetDay: params.targetDay,
        tongPlaceUUID: params.tongPlaceUUID,
      }),
      queryRunner,
    );
  }
  async leaveWorkAttendanceCountUpdateWithRole(
    body: UpdateTongPlaceLeaveWorkTimeBodyDto,
    leaveWorkTongPlaceAttendance: TongPlaceAttendance,
    leaveWorkContractorAttendance?: ContractorAttendance | null,
    leaveWorkPartnerCompanyAttendance?: PartnerCompanyAttendance | null,
    queryRunner?: QueryRunner,
  ) {
    const updateContractorParams = new UpdateContractorAttendanceCountDto({
      targetDay: leaveWorkContractorAttendance
        ? leaveWorkContractorAttendance.attendanceDateLocal
        : null,
      targetDayUTC: leaveWorkContractorAttendance
        ? leaveWorkContractorAttendance.attendanceDateUTC
        : null,
      leaveWorkCounting: 0,
      leaveWorkAdministratorCounting: 0,
      leaveWorkCommonMemberCounting: 0,
      leaveWorkAdministratorAccidentCounting: 0,
      leaveWorkCommonMemberAccidentCounting: 0,
      contractorUUID: leaveWorkTongPlaceAttendance.contractorUUID,
      tongPlaceUUID: body.tongPlaceUUID,
    });
    const updatePartnerCompanyParams =
      new UpdatePartnerCompanyAttendanceCountDto({
        targetDay: leaveWorkPartnerCompanyAttendance
          ? leaveWorkPartnerCompanyAttendance.attendanceDateLocal
          : null,
        targetDayUTC: leaveWorkPartnerCompanyAttendance
          ? leaveWorkPartnerCompanyAttendance.attendanceDateUTC
          : null,
        leaveWorkCounting: 0,
        leaveWorkAdministratorCounting: 0,
        leaveWorkCommonMemberCounting: 0,
        leaveWorkAdministratorAccidentCounting: 0,
        leaveWorkCommonMemberAccidentCounting: 0,
        partnerCompanyUUID: leaveWorkTongPlaceAttendance.partnerCompanyUUID,
        tongPlaceUUID: body.tongPlaceUUID,
      });
    const updateTongPlaceParams = new UpdateTongPlaceAttendanceCountDto({
      targetDay: leaveWorkTongPlaceAttendance.attendanceDateLocal,
      targetDayUTC: leaveWorkTongPlaceAttendance.attendanceDateUTC,
      leaveWorkCounting: 0,
      leaveWorkAdministratorCounting: 0,
      leaveWorkCommonMemberCounting: 0,
      leaveWorkAdministratorAccidentCounting: 0,
      leaveWorkCommonMemberAccidentCounting: 0,
      tongPlaceUUID: body.tongPlaceUUID,
    });
    if (
      leaveWorkTongPlaceAttendance.affiliatedCompanyType ===
      ATTENDANCE_COMPANY_TYPE.CONTRACTOR
    ) {
      const [contractorAttendanceCount, tongPlaceAttendanceCount] =
        await Promise.all([
          this.updateContractorAttendanceLeaveWorkCountWithRole(
            updateContractorParams,
            leaveWorkTongPlaceAttendance.contractorRole as USER_TYPE,
            body.attendanceAccident ? true : false,
            queryRunner,
          ),
          this.updateTongPlaceAttendanceLeaveWorkCountWithRole(
            updateTongPlaceParams,
            leaveWorkTongPlaceAttendance.role as USER_TYPE,
            body.attendanceAccident ? true : false,
            queryRunner,
          ),
        ]);
      return {
        contractorAttendanceCount,
        partnerCompanyAttendanceCount: null,
        tongPlaceAttendanceCount,
      };
    } else if (
      leaveWorkTongPlaceAttendance.affiliatedCompanyType ===
      ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
    ) {
      let contractorAttendanceCount = null;
      if (leaveWorkTongPlaceAttendance.contractorUUID) {
        contractorAttendanceCount =
          await this.updateContractorAttendanceLeaveWorkCountWithRole(
            updateContractorParams,
            leaveWorkTongPlaceAttendance.contractorRole as USER_TYPE,
            body.attendanceAccident ? true : false,
            queryRunner,
          );
      }
      const [partnerCompanyAttendanceCount, tongPlaceAttendanceCount] =
        await Promise.all([
          this.updatePartnerCompanyAttendanceLeaveWorkCountWithRole(
            updatePartnerCompanyParams,
            leaveWorkTongPlaceAttendance.partnerCompanyRole as USER_TYPE,
            body.attendanceAccident ? true : false,
            queryRunner,
          ),
          this.updateTongPlaceAttendanceLeaveWorkCountWithRole(
            updateTongPlaceParams,
            leaveWorkTongPlaceAttendance.role as USER_TYPE,
            body.attendanceAccident ? true : false,
            queryRunner,
          ),
        ]);
      return {
        contractorAttendanceCount,
        partnerCompanyAttendanceCount,
        tongPlaceAttendanceCount,
      };
    } else if (
      leaveWorkTongPlaceAttendance.affiliatedCompanyType ===
      ATTENDANCE_COMPANY_TYPE.TONG_PLACE
    ) {
      const tongPlaceAttendanceCount =
        await this.updateTongPlaceAttendanceLeaveWorkCountWithRole(
          updateTongPlaceParams,
          leaveWorkTongPlaceAttendance.role as USER_TYPE,
          body.attendanceAccident ? true : false,
          queryRunner,
        );
      return {
        contractorAttendanceCount: null,
        partnerCompanyAttendanceCount: null,
        tongPlaceAttendanceCount,
      };
    }
  }
}
