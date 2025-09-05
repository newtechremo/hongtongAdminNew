export type SensSendSMSResponseBodyTypeV2 = {
  requestId: string;
  requestTime: string;
  statusCode: string;
  statusName: string;
};
export type SensMessageTypeV2 = {
  to: string;
  subject?: string;
  content?: string;
};
export type SensFileTypeV2 = {
  name?: string;
  body?: string;
};
/**
 * Naver Sens sms v2 API Body parameter
 * @type SensSendSMSRequestBodyTypeV2
 * @member {string} type
 */
export type SensSendSMSRequestBodyTypeV2 = {
  type: 'SMS' | 'LMS' | 'MMS' | 'sms' | 'lms' | 'mms';
  contentType?: 'COMM' | 'AD';
  countryCode?: string;
  from: string;
  subject?: string;
  content: string;
  messages: [SensMessageTypeV2];
  files?: SensFileTypeV2[];
  reserveTime?: string;
  reserveTimeZone?: string;
  scheduleCode?: string;
};
