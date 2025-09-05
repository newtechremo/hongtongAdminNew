import { ProjectionType } from 'mongoose';
import { SafetyEducationDocument } from '../schemas/safety-education.schema';

export const SAFETY_EDUCATION_DEFAULT_PROJECTION: ProjectionType<SafetyEducationDocument> =
  {
    _id: true,
    approvalLine: true,
    contractor: true,
    tongPlace: true,
    safetyEducationMetaData: true,
    educationCategory: true,
    educationCategorySub: true,
    userInputEducationCategory: true,
    educationDate: true,
    educationTimes: true,
    educationTarget: true,
    educationalMethod: true,
    placeOfEducation: true,
    authorName: true,
    jobTitle: true,
    isApproved: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
