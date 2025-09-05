export const languageNameFromCode = {
  'en-US': 'English',
  'ko-KR': 'Korean',
  'vi-VN': 'Vietnamese',
  'zh-CN': 'Chinese',
  'ru-RU': 'Russian',
  'uz-UZ': 'Uzbek',
  'th-TH': 'Thai',
  'id-ID': 'Indonesian',
  'tl-PH': 'Tagalog',
  'lo-LA': 'Lao',
} as const;
export const NationalNameFromCode = {
  English: 'American',
  Korean: 'Korean',
  Vietnamese: 'Vietnamese',
  Chinese: 'Chinese',
  Russian: 'Russian',
  Uzbek: 'Uzbek',
  Thai: 'Thai',
  Indonesian: 'Indonesian',
  Tagalog: 'Tagalog',
  Lao: 'Lao',
} as const;
export const codeFromLanguage = {
  English: 'en-US',
  Korean: 'ko-KR',
  Vietnamese: 'vi-VN',
  Chinese: 'zh-CN',
  Russian: 'ru-RU',
  Uzbek: 'uz-UZ',
  Thai: 'th-TH',
  Indonesian: 'id-ID',
  Tagalog: 'tl-PH',
  Lao: 'lo-LA',
} as const;
export const gptRole = {
  system: 'system',
  assistant: 'assistant',
  user: 'user',
} as const;
export type LanguageCodeType = keyof typeof languageNameFromCode;
export type LanguageNameType = keyof typeof codeFromLanguage;
export type gptRoleType = keyof typeof gptRole;
