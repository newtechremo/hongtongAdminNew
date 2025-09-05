import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { AttendanceAccident } from '../../handler/attendance-accidents/entities/attendance-accident.entity';
import { AttendanceAccidentWithRelationSelect } from '../../handler/attendance-accidents/constants/attendance-accident.relation-select';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';

export const findAttendanceAccident = async (
  attendanceAccidentUUID: string,
  attendanceAccidentsRepository: Repository<AttendanceAccident>,
  queryRunner?: QueryRunner,
): Promise<AttendanceAccident> => {
  const findOneOption: FindOneOptions<AttendanceAccident> = {
    select: AttendanceAccidentWithRelationSelect,
    where: { uuid: attendanceAccidentUUID },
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
    attendanceAccident = await queryRunner.manager.findOne<AttendanceAccident>(
      AttendanceAccident,
      findOneOption,
    );
  } else {
    attendanceAccident = await attendanceAccidentsRepository.findOne(
      findOneOption,
    );
  }
  if (!attendanceAccident) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} attendance accident.`,
    });
  }
  return attendanceAccident;
};
