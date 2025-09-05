import { Contractor } from '../../contractors/entities/contractor.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import {
  InitializationJobDataType,
  InitializationTypeEnum,
} from '../initialization.processor';
import {
  generateContractorInitializationJobName,
  generateTongPLaceInitializationJobName,
} from '../../../utils/StringUtil';
import {
  generateContractorInitializationJobId,
  generateTongPlaceInitializationJobId,
} from '../../../utils/UUIDUtils';

export const generateTongPlaceInitializationOption = (
  resource: TongPlace,
  initializationType: keyof typeof InitializationTypeEnum,
) => {
  const removeOnComplete = {
    age: 3600 * 24, // keep up to 1 day
    count: 1000, // keep up to 1000 jobs
  };
  const removeOnFail = {
    age: 3600 * 24 * 30, // keep up to 30 days
    count: 1000,
  };
  const jobName = generateTongPLaceInitializationJobName(
    resource,
    initializationType,
  );
  const jobData: InitializationJobDataType = {
    tongPlaceInitParam: {
      tongPlace: resource,
    },
    initializationType,
  };
  const jobId = generateTongPlaceInitializationJobId(
    resource,
    jobData.initializationType,
  );
  const jobOptions = {
    jobId,
    // repeat,
    removeOnComplete,
    removeOnFail,
  };
  return {
    jobName,
    jobId,
    jobData,
    jobOptions,
  };
};
export const generateContractorInitializationOption = (
  resource: Contractor,
  initializationType: keyof typeof InitializationTypeEnum,
) => {
  const removeOnComplete = {
    age: 3600 * 24, // keep up to 1 day
    count: 1000, // keep up to 1000 jobs
  };
  const removeOnFail = {
    age: 3600 * 24 * 30, // keep up to 30 days
    count: 1000,
  };
  const jobName = generateContractorInitializationJobName(
    resource,
    initializationType,
  );
  const jobData: InitializationJobDataType = {
    contractorInitParam: {
      contractor: resource,
    },
    initializationType,
  };
  const jobId = generateContractorInitializationJobId(
    resource,
    jobData.initializationType,
  );
  const jobOptions = {
    jobId,
    // repeat,
    removeOnComplete,
    removeOnFail,
  };
  return {
    jobName,
    jobId,
    jobData,
    jobOptions,
  };
};
