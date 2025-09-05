import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultProExcelPdfLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfLengthQuota',
    value: 3500,
    unitOfValue: 'LENGTH',
  });

export const DefaultProExcelPdfSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfSizeQuota',
    value: 3,
    unitOfValue: 'GB',
  });

export const DefaultProExcelPdfDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfDownloadQuota',
    value: 3500,
    unitOfValue: 'COUNT',
  });
export const DefaultProExcelPdfCallCountQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfCallCountQuota',
    value: 3500,
    unitOfValue: 'COUNT',
  });

export const DefaultProExcelPdfQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultProExcelPdfLengthQuotaRecord,
    SizeQuota: DefaultProExcelPdfSizeQuotaRecord,
    DownloadQuota: DefaultProExcelPdfDownloadQuotaRecord,
    CallCountQuota: DefaultProExcelPdfCallCountQuotaRecord,
  });
