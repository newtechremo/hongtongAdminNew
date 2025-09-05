import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateAttendanceAccidentDto } from './dto/create-attendance-accident.dto';
import {
  ATTENDANCE_ACCIDENTS_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { AttendanceAccident } from './entities/attendance-accident.entity';
import {
  FindManyOptions,
  FindOneOptions,
  FindOptionsSelect,
  QueryRunner,
  Repository,
} from 'typeorm';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { findTongPlaceAttendance } from '../../utils/findRelations/find-tong-place-attendance';
import { FindAttendanceAccidentWithAttendanceUUIDDto } from './dto/find-attendance-accident.dto';
import { AttendanceAccidentWithRelationSelect } from './constants/attendance-accident.relation-select';
import {
  CONFLICT_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  UpdateAttendanceAccidentDto,
  UpdateAttendanceAccidentResponderInfoDto,
} from './dto/update-attendance-accident.dto';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import {
  FindContractorPermissionProfileDto,
  FindPartnerCompanyPermissionProfileDto,
  FindTongPlacePermissionProfileDto,
} from '../permissions/dto/find-permission-profile.dto';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { ATTENDANCE_ACCIDENT_RESPONDER } from './enum/attendance-accident-responder.enum';
import { ModifyAttendanceAccidentDto } from './dto/modify-attendance-accident.dto';
import { findAttendanceAccident } from '../../utils/findRelations/find-attendance-accident';
import { GetAttendanceAccidentConditionBuilder } from './utils/getAttendanceAccidentConditionBuilder';
import { GetAttendanceAccidentQueryDto } from './dto/get-attendance-accident.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';

@Injectable()
export class AttendanceAccidentsService {
  constructor(
    @Inject(ATTENDANCE_ACCIDENTS_REPOSITORY)
    private attendanceAccidentsRepository: Repository<AttendanceAccident>,
    @Inject(TONG_PLACE_ATTENDANCES_REPOSITORY)
    private tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
  ) {}

  async createAttendanceAccident(
    params: CreateAttendanceAccidentDto,
    queryRunner?: QueryRunner,
  ) {
    const tongPlaceAttendance = await findTongPlaceAttendance(
      params.tongPlaceAttendanceUUID,
      this.tongPlaceAttendancesRepository,
      queryRunner,
    );
    if (queryRunner) {
      const attendanceAccident = queryRunner.manager.create(AttendanceAccident);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        attendanceAccident[key] = value;
      });
      attendanceAccident.tongPlaceUUID =
        tongPlaceAttendance.tongPlace.toString();
      attendanceAccident.attendanceDateUTC =
        tongPlaceAttendance.attendanceDateUTC;
      attendanceAccident.attendanceDateLocal =
        tongPlaceAttendance.attendanceDateLocal;
      attendanceAccident.tongPlaceAttendance = tongPlaceAttendance;
      try {
        await queryRunner.manager.save(AttendanceAccident, attendanceAccident);
        return attendanceAccident;
      } catch (e) {
        if (e.code === 'ER_DUP_ENTRY')
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create attendance accident.`,
          });
        throw e;
      }
    } else {
      const attendanceAccident = this.attendanceAccidentsRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        attendanceAccident[key] = value;
      });
      attendanceAccident.tongPlaceUUID =
        tongPlaceAttendance.tongPlace.toString();
      attendanceAccident.attendanceDateUTC =
        tongPlaceAttendance.attendanceDateUTC;
      attendanceAccident.attendanceDateLocal =
        tongPlaceAttendance.attendanceDateLocal;
      attendanceAccident.tongPlaceAttendance = tongPlaceAttendance;
      try {
        await this.attendanceAccidentsRepository.save(attendanceAccident);
        return attendanceAccident;
      } catch (e) {
        if (e.code === 'ER_DUP_ENTRY')
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create attendance accident.`,
          });
        throw e;
      }
    }
  }

  async findOneAttendanceAccidentWithAttendanceUUID(
    params: FindAttendanceAccidentWithAttendanceUUIDDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOption: FindOneOptions = {
      select: AttendanceAccidentWithRelationSelect,
      where: { tongPlaceAttendance: { uuid: params.tongPlaceAttendanceUUID } },
      relations: {
        tongPlaceAttendance: {
          user: {
            profile: true,
          },
          jobTitle: true,
          team: true,
        },
        responderContractorPermissionProfile: {
          contractor: true,
          user: true,
          jobTitle: true,
          team: true,
        },
        responderPartnerCompanyPermissionProfile: {
          partnerCompany: true,
          user: true,
          jobTitle: true,
          team: true,
        },
        responderTongPlacePermissionProfile: {
          tongPlace: true,
          user: true,
          jobTitle: true,
          team: true,
        },
      },
    };
    let attendanceAccident: AttendanceAccident;
    if (queryRunner) {
      attendanceAccident =
        await queryRunner.manager.findOne<AttendanceAccident>(
          AttendanceAccident,
          findOneOption,
        );
    } else {
      attendanceAccident = await this.attendanceAccidentsRepository.findOne(
        findOneOption,
      );
    }
    if (!attendanceAccident) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} attendance accident.`,
      });
    }
    return attendanceAccident;
  }

  async findResourceAttendanceAccident(
    params: FindTongPlaceDto,
    query: GetAttendanceAccidentQueryDto,
    select?: FindOptionsSelect<AttendanceAccident>,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new GetAttendanceAccidentConditionBuilder();
    whereBuilder.setTongPlaceCondition(params.tongPlaceUUID);
    whereBuilder.setTargetDayCondition(query.targetDay);
    if (query.contractorUUID) {
      whereBuilder.setContractorCondition(query.contractorUUID);
    }
    if (query.partnerCompanyUUID) {
      whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
    }
    if (query.teamUUID) {
      whereBuilder.setTeamCondition(query.teamUUID);
    }
    if (query.searchUserType) {
      whereBuilder.setSearchUserTypeCondition(
        query.searchUserType,
        query.contractorUUID,
        query.partnerCompanyUUID,
      );
    }
    // tong place condition
    const where = whereBuilder.build();
    const findManyOption: FindManyOptions<AttendanceAccident> = {
      withDeleted: withDeleted ? withDeleted : false,
      select: select ? select : AttendanceAccidentWithRelationSelect,
      where,
      skip: GetPageNo(query.page) * pageItemCount,
      take: pageItemCount,
      relations: {
        tongPlaceAttendance: {
          user: {
            profile: true,
          },
          jobTitle: true,
          team: true,
        },
        responderContractorPermissionProfile: {
          contractor: true,
          user: true,
          jobTitle: true,
          team: true,
        },
        responderPartnerCompanyPermissionProfile: {
          partnerCompany: true,
          user: true,
          jobTitle: true,
          team: true,
        },
        responderTongPlacePermissionProfile: {
          tongPlace: true,
          user: true,
          jobTitle: true,
          team: true,
        },
      },
    };
    if (queryRunner) {
      const [attendanceAccident, count] =
        await queryRunner.manager.findAndCount(
          AttendanceAccident,
          findManyOption,
        );
      return { attendanceAccident, count };
    } else {
      const [attendanceAccident, count] =
        await this.attendanceAccidentsRepository.findAndCount(findManyOption);
      return { attendanceAccident, count };
    }
  }

  async updateAttendanceAccident(
    params: UpdateAttendanceAccidentDto,
    responderContractorPermissionProfile?: ContractorPermissionProfile | null,
    responderPartnerCompanyPermissionProfile?: PartnerCompanyPermissionProfile | null,
    responderTongPlacePermissionProfile?: TongPlacePermissionProfile | null,
    queryRunner?: QueryRunner,
  ) {
    const attendanceAccident =
      await this.findOneAttendanceAccidentWithAttendanceUUID(
        new FindAttendanceAccidentWithAttendanceUUIDDto({
          tongPlaceAttendanceUUID: params.tongPlaceAttendanceUUID,
        }),
        queryRunner,
      );
    Object.entries(params).forEach(([key, value]) => {
      if (key.includes('UUID')) return;
      attendanceAccident[key] = value;
    });
    attendanceAccident.responderContractorPermissionProfile =
      responderContractorPermissionProfile;
    attendanceAccident.responderPartnerCompanyPermissionProfile =
      responderPartnerCompanyPermissionProfile;
    attendanceAccident.responderTongPlacePermissionProfile =
      responderTongPlacePermissionProfile;

    if (queryRunner) {
      await queryRunner.manager.save(AttendanceAccident, attendanceAccident);
    } else {
      await this.attendanceAccidentsRepository.save(attendanceAccident);
    }
    return attendanceAccident;
  }

  async findResponderPermissionProfile(
    params: UpdateAttendanceAccidentResponderInfoDto,
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    let permissionProfile;
    if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.CONTRACTOR) {
      const findParams = new FindContractorPermissionProfileDto({
        userUUID: userUUID,
        contractorUUID: params.resourceUUID,
      });
      permissionProfile =
        await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
          findParams,
          false,
          queryRunner,
        );
      if (permissionProfile) {
        delete permissionProfile.team;
        delete permissionProfile.user;
      }
    } else if (
      params.resource === ATTENDANCE_ACCIDENT_RESPONDER.PARTNER_COMPANY
    ) {
      const findParams = new FindPartnerCompanyPermissionProfileDto({
        userUUID: userUUID,
        partnerCompanyUUID: params.resourceUUID,
      });
      permissionProfile =
        await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
          findParams,
          false,
          queryRunner,
        );
      if (permissionProfile) {
        delete permissionProfile.team;
        delete permissionProfile.user;
      }
    } else if (params.resource === ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE) {
      const findParams = new FindTongPlacePermissionProfileDto({
        userUUID: userUUID,
        tongPlaceUUID: params.resourceUUID,
      });
      permissionProfile =
        await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
          findParams,
          false,
          queryRunner,
        );
      if (permissionProfile) {
        delete permissionProfile.team;
        delete permissionProfile.user;
      }
    }
    if (!permissionProfile) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user permission profile.`,
      });
    }
    return permissionProfile;
  }

  async modifyAttendanceAccident(
    params: ModifyAttendanceAccidentDto,
    responderContractorPermissionProfile?: ContractorPermissionProfile | null,
    responderPartnerCompanyPermissionProfile?: PartnerCompanyPermissionProfile | null,
    responderTongPlacePermissionProfile?: TongPlacePermissionProfile | null,
    queryRunner?: QueryRunner,
  ) {
    const attendanceAccident = await findAttendanceAccident(
      params.attendanceAccidentUUID,
      this.attendanceAccidentsRepository,
      queryRunner,
    );
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        attendanceAccident[key] = value;
      }
    });
    attendanceAccident.responderContractorPermissionProfile =
      responderContractorPermissionProfile;
    attendanceAccident.responderPartnerCompanyPermissionProfile =
      responderPartnerCompanyPermissionProfile;
    attendanceAccident.responderTongPlacePermissionProfile =
      responderTongPlacePermissionProfile;

    if (queryRunner) {
      await queryRunner.manager.save(AttendanceAccident, attendanceAccident);
      return attendanceAccident;
    } else {
      await this.attendanceAccidentsRepository.save(attendanceAccident);
      return attendanceAccident;
    }
  }
}
