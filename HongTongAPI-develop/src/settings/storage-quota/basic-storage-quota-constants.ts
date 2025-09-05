import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultBasicStorageLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageLengthQuota',
    value: 1500,
    unitOfValue: 'LENGTH',
  });
export const DefaultBasicStorageSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageSizeQuota',
    value: 1.5,
    unitOfValue: 'GB',
  });
export const DefaultBasicStorageDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageDownloadQuota',
    value: 3000,
    unitOfValue: 'COUNT',
  });
export const DefaultBasicStorageQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultBasicStorageLengthQuotaRecord,
    SizeQuota: DefaultBasicStorageSizeQuotaRecord,
    DownloadQuota: DefaultBasicStorageDownloadQuotaRecord,
  });
