import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultFreeStorageLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageLengthQuota',
    value: 500,
    unitOfValue: 'LENGTH',
  });
export const DefaultFreeStorageSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageSizeQuota',
    value: 500,
    unitOfValue: 'MB',
  });
export const DefaultFreeStorageDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageDownloadQuota',
    value: 1000,
    unitOfValue: 'COUNT',
  });

export const DefaultFreeStorageQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultFreeStorageLengthQuotaRecord,
    SizeQuota: DefaultFreeStorageSizeQuotaRecord,
    DownloadQuota: DefaultFreeStorageDownloadQuotaRecord,
  });
