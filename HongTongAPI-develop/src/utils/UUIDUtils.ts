import { v4 as uuid } from 'uuid';
import { TongPlaceAttendance } from '../handler/tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlace } from '../handler/tong-places/entities/tong-place.entity';
import { TongPlaceStateType } from '../handler/tong-places/enum/tong-place-state.enum';
import { isString } from 'lodash';
import { InternalServerErrorException } from '@nestjs/common';
import { INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE } from '../constants/ErrorDescriptionConstants';
import { HongTongAttendanceEntity } from '../base/hongTongBaseEntity';
import { PartnerCompanyAttendance } from '../handler/partner-company-attendances/entities/partner-company-attendance.entity';
import { ContractorAttendance } from '../handler/contractor-attendances/entities/contractor-attendance.entity';
import { InitializationTypeEnum } from '../handler/scehdule-queue/initialization.processor';
import { Contractor } from '../handler/contractors/entities/contractor.entity';

export const generateUUID = () => uuid();
export const getTongPlaceUUIDFromHongTongAttendanceEntity = (
  attendanceEntity: HongTongAttendanceEntity,
) => {
  const tongPlaceUUID = isString((attendanceEntity as any).tongPlace)
    ? (attendanceEntity as any).tongPlace
    : (attendanceEntity as any).tongPlace?.uuid;
  if (!isString(tongPlaceUUID))
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} getTongPlaceUUIDFromTongPlaceAttendanceEntity need valid attendanceEntity.tongPlace`,
    });
  return tongPlaceUUID;
};
export const getContractorUUIDFromContractorAttendanceEntity = (
  attendanceEntity: ContractorAttendance,
) => {
  const contractorUUID = isString((attendanceEntity as any).contractor)
    ? (attendanceEntity as any).contractor
    : (attendanceEntity as any).contractor?.uuid;
  if (!isString(contractorUUID))
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} getContractorUUIDFromContractorAttendanceEntity need valid attendanceEntity.contractor`,
    });
  return contractorUUID;
};
export const getPartnerCompanyUUIDFromPartnerCompanyAttendanceEntity = (
  attendanceEntity: PartnerCompanyAttendance,
) => {
  const partnerCompanyUUID = isString((attendanceEntity as any).partnerCompany)
    ? (attendanceEntity as any).partnerCompany
    : (attendanceEntity as any).partnerCompany?.uuid;
  if (!isString(partnerCompanyUUID))
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} getPartnerCompanyUUIDFromPartnerCompanyAttendanceEntity need valid attendanceEntity.partnerCompany`,
    });
  return partnerCompanyUUID;
};
export const getUserUUIDFromHongTongAttendanceEntity = (
  attendanceEntity: HongTongAttendanceEntity,
) => {
  const userUUID = isString((attendanceEntity as any).user)
    ? (attendanceEntity as any).user
    : (attendanceEntity as any).user?.uuid;
  if (!isString(userUUID))
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} getUserUUIDFromTongPlaceAttendanceEntity need valid attendanceEntity.user`,
    });
  return userUUID;
};
export const generateSystemLeaveJobId = (
  tongPlaceAttendance: TongPlaceAttendance,
  sequenceNo = 0,
) => {
  const userUUID = isString(tongPlaceAttendance.user)
    ? tongPlaceAttendance.user
    : tongPlaceAttendance.user?.uuid;
  const tongPlaceUUID = isString(tongPlaceAttendance.tongPlace)
    ? tongPlaceAttendance.tongPlace
    : tongPlaceAttendance.tongPlace?.uuid;
  if (!isString(userUUID) || !isString(tongPlaceUUID))
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} generateSystemLeaveJobId need valid tongPlaceAttendance.user and tongPlaceAttendance.tongPlace`,
    });

  return `${userUUID}|${tongPlaceUUID}|${sequenceNo}`;
};

export const generateTongPlaceStateJobId = (
  tongPlace: TongPlace,
  state: TongPlaceStateType,
) => `${tongPlace.uuid}|${tongPlace.id}|${state}`;

export const generateTongPlaceInitializationJobId = (
  tongPlace: TongPlace,
  initializationType: keyof typeof InitializationTypeEnum,
) => {
  const uuid = isString(tongPlace) ? tongPlace : tongPlace.uuid;
  if (!isString(uuid))
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} generateTongPlaceInitializationJobId need valid TongPlace or TongPlaceUUID`,
    });
  return `TongPlace-${initializationType}-${uuid}`;
};
export const generateContractorInitializationJobId = (
  contractor: Contractor,
  initializationType: keyof typeof InitializationTypeEnum,
) => {
  const uuid = isString(contractor) ? contractor : contractor.uuid;
  if (!isString(uuid))
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} generateContractorInitializationJobId need valid Contractor or ContractorUUID`,
    });
  return `Contractor-${initializationType}-${uuid}`;
};
