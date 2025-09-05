import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultFreeExcelPdfLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfLengthQuota',
    value: 150,
    unitOfValue: 'LENGTH',
  });

export const DefaultFreeExcelPdfSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfSizeQuota',
    value: 150,
    unitOfValue: 'MB',
  });

export const DefaultFreeExcelPdfDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfDownloadQuota',
    value: 300,
    unitOfValue: 'COUNT',
  });
export const DefaultFreeExcelPdfCallCountQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfCallCountQuota',
    value: 300,
    unitOfValue: 'COUNT',
  });

export const DefaultFreeExcelPdfQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultFreeExcelPdfLengthQuotaRecord,
    SizeQuota: DefaultFreeExcelPdfSizeQuotaRecord,
    DownloadQuota: DefaultFreeExcelPdfDownloadQuotaRecord,
    CallCountQuota: DefaultFreeExcelPdfCallCountQuotaRecord,
  });
