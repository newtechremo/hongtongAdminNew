import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultProStorageLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageLengthQuota',
    value: 10000,
    unitOfValue: 'LENGTH',
  });
export const DefaultProStorageSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageSizeQuota',
    value: 10,
    unitOfValue: 'GB',
  });
export const DefaultProStorageDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageDownloadQuota',
    value: 10000,
    unitOfValue: 'COUNT',
  });
export const DefaultProStorageQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultProStorageLengthQuotaRecord,
    SizeQuota: DefaultProStorageSizeQuotaRecord,
    DownloadQuota: DefaultProStorageDownloadQuotaRecord,
  });
