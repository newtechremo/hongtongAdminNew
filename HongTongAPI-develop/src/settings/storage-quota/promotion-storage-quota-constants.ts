import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultPromotionStorageSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageSizeQuota',
    value: 1,
    unitOfValue: 'GB',
  });
export const DefaultPromotionStorageLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageLengthQuota',
    value: 1000,
    unitOfValue: 'LENGTH',
  });
export const DefaultPromotionStorageDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageDownloadQuota',
    value: 2000,
    unitOfValue: 'COUNT',
  });

export const DefaultPromotionStorageQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPromotionStorageLengthQuotaRecord,
    SizeQuota: DefaultPromotionStorageSizeQuotaRecord,
    DownloadQuota: DefaultPromotionStorageDownloadQuotaRecord,
  });
