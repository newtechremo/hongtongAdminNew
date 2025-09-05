import {
  TDefaultAtomicQuotaRecord,
  TDefaultSubscribePlanAtomicQuotaRecord,
} from '../../types/quota-type';

export const DefaultPromotionExcelPdfLengthQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfLengthQuota',
    value: 300,
    unitOfValue: 'LENGTH',
  });

export const DefaultPromotionExcelPdfSizeQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfSizeQuota',
    value: 300,
    unitOfValue: 'MB',
  });

export const DefaultPromotionExcelPdfDownloadQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfDownloadQuota',
    value: 1000,
    unitOfValue: 'COUNT',
  });
export const DefaultPromotionExcelPdfCallCountQuotaRecord: TDefaultAtomicQuotaRecord =
  Object.freeze<TDefaultAtomicQuotaRecord>({
    type: 'ExcelPdfCallCountQuota',
    value: 1000,
    unitOfValue: 'COUNT',
  });

export const DefaultPromotionExcelPdfQuotaRecord: TDefaultSubscribePlanAtomicQuotaRecord =
  Object.freeze<TDefaultSubscribePlanAtomicQuotaRecord>({
    LengthQuota: DefaultPromotionExcelPdfLengthQuotaRecord,
    SizeQuota: DefaultPromotionExcelPdfSizeQuotaRecord,
    DownloadQuota: DefaultPromotionExcelPdfDownloadQuotaRecord,
    CallCountQuota: DefaultPromotionExcelPdfCallCountQuotaRecord,
  });
