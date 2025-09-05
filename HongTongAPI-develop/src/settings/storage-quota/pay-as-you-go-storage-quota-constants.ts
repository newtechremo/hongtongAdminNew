import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultPayAsYouGoStorageLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageLengthQuota',
    value: 100000,
    unitOfValue: 'LENGTH',
  });
export const DefaultPayAsYouGoStorageSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageSizeQuota',
    value: 10,
    unitOfValue: 'TB',
  });
export const DefaultPayAsYouGoStorageDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'StorageDownloadQuota',
    value: 200000,
    unitOfValue: 'COUNT',
  });
export const DefaultPayAsYouGoStorageQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPayAsYouGoStorageLengthQuotaRecord,
    SizeQuota: DefaultPayAsYouGoStorageSizeQuotaRecord,
    DownloadQuota: DefaultPayAsYouGoStorageDownloadQuotaRecord,
  });
