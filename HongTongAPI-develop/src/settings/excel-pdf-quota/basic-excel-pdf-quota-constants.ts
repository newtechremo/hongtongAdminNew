import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultBasicExcelPdfLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfLengthQuota',
    value: 500,
    unitOfValue: 'LENGTH',
  });

export const DefaultBasicExcelPdfSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfSizeQuota',
    value: 500,
    unitOfValue: 'MB',
  });

export const DefaultBasicExcelPdfDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfDownloadQuota',
    value: 1000,
    unitOfValue: 'COUNT',
  });
export const DefaultBasicExcelPdfCallCountQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfCallCountQuota',
    value: 1000,
    unitOfValue: 'COUNT',
  });

export const DefaultBasicExcelPdfQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultBasicExcelPdfLengthQuotaRecord,
    SizeQuota: DefaultBasicExcelPdfSizeQuotaRecord,
    DownloadQuota: DefaultBasicExcelPdfDownloadQuotaRecord,
    CallCountQuota: DefaultBasicExcelPdfCallCountQuotaRecord,
  });
