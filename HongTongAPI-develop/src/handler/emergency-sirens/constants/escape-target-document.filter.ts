import { ProjectionType } from 'mongoose';
import { EscapeTargetDocument } from '../../emergency-sirens/schemas/escape-target.schema';

export const EscapeTargetDocumentDefaultFilter: ProjectionType<EscapeTargetDocument> =
  {
    _id: true,
    contractorUUID: true,
    partnerCompanyUUID: true,
    tongPlaceUUID: true,
    emergencySiren: true,
    userUUID: true,
    phone: true,
    userName: true,
    jobTitle: true,
    affiliatedCompany: true,
    role: true,
    permissionProfileUUID: true,
    permissionProfileType: true,
    locationHistory: true,
    attendanceAtLocal: true,
    attendanceAtUTC: true,
    isEscape: true,
    escapedAtLocal: true,
    escapedAtUTC: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
