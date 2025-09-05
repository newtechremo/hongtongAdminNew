import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { TongPlaceAttendance } from '../../handler/tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceWithPKSelect } from '../../handler/tong-place-attendances/constants/tong-place-attendance.default-select';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';

export const findTongPlaceAttendance = async (
  tongPlaceAttendanceUUID: string,
  tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>,
  queryRunner?: QueryRunner,
) => {
  const findOneOption: FindOneOptions<TongPlaceAttendance> = {
    select: TongPlaceAttendanceWithPKSelect,
    where: { uuid: tongPlaceAttendanceUUID },
  };
  let tongPlaceAttendance: TongPlaceAttendance;
  if (queryRunner) {
    tongPlaceAttendance =
      await queryRunner.manager.findOne<TongPlaceAttendance>(
        TongPlaceAttendance,
        findOneOption,
      );
  } else {
    tongPlaceAttendance = await tongPlaceAttendancesRepository.findOne(
      findOneOption,
    );
  }
  if (!tongPlaceAttendance) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance.`,
    });
  }
  return tongPlaceAttendance;
};
