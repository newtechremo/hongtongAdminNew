import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultPayAsYouGoExcelPdfLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfLengthQuota',
    value: 35000,
    unitOfValue: 'LENGTH',
  });

export const DefaultPayAsYouGoExcelPdfSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfSizeQuota',
    value: 3,
    unitOfValue: 'TB',
  });

export const DefaultPayAsYouGoExcelPdfDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfDownloadQuota',
    value: 70000,
    unitOfValue: 'COUNT',
  });
export const DefaultPayAsYouGoExcelPdfCallCountQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfCallCountQuota',
    value: 70000,
    unitOfValue: 'COUNT',
  });

export const DefaultPayAsYouGoExcelPdfQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPayAsYouGoExcelPdfLengthQuotaRecord,
    SizeQuota: DefaultPayAsYouGoExcelPdfSizeQuotaRecord,
    DownloadQuota: DefaultPayAsYouGoExcelPdfDownloadQuotaRecord,
    CallCountQuota: DefaultPayAsYouGoExcelPdfCallCountQuotaRecord,
  });
