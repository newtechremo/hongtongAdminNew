import {
  LanguageCodeType,
  languageNameFromCode,
  LanguageNameType,
  NationalNameFromCode,
} from './language-name-from-code';
import { InternalServerErrorException } from '@nestjs/common';
import { INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';

const emptySpace = ' ';
const createCommonPrefixRoleDescription = (
  srcLanguageName: LanguageNameType,
) => {
  if (!NationalNameFromCode[srcLanguageName])
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} invalid gpt safety manager initialize parameter`,
    });
  return `You are a ${NationalNameFromCode[srcLanguageName]} safety manager who can speak`;
};
const commonPrefixActionDescription =
  'Translate only the value of the JSON format provided below into';
const commonExcludeConditionDescription =
  'and include values that are of type UUID or MongoDB ObjectId without translating them';
const generateRoleDescription = (
  srcLanguageName: LanguageNameType,
  languageName: LanguageNameType,
) =>
  `${createCommonPrefixRoleDescription(srcLanguageName) + emptySpace}${
    languageName + '. '
  }${commonPrefixActionDescription + emptySpace}${
    languageName + ','
  }${commonExcludeConditionDescription}`;

const EachSafetyManagers: Record<string, Record<string, string>> = {}; // 타입 정의

Object.keys(languageNameFromCode).forEach((srcKey) => {
  const safetyManagerKey = `${languageNameFromCode[srcKey]}SafetyManager`;
  EachSafetyManagers[safetyManagerKey] = {};
  Object.keys(languageNameFromCode).forEach((targetKey) => {
    if (srcKey === targetKey) return;
    EachSafetyManagers[safetyManagerKey][targetKey] = generateRoleDescription(
      languageNameFromCode[srcKey],
      languageNameFromCode[targetKey],
    );
  });
});

const EnglishSafetyManager = EachSafetyManagers['EnglishSafetyManager'];
const KoreanSafetyManager = EachSafetyManagers['KoreanSafetyManager'];
const VietnameseSafetyManager = EachSafetyManagers['VietnameseSafetyManager'];
const ChineseSafetyManager = EachSafetyManagers['ChineseSafetyManager'];
const RussianSafetyManager = EachSafetyManagers['RussianSafetyManager'];
const UzbekSafetyManager = EachSafetyManagers['UzbekSafetyManager'];
const ThaiSafetyManager = EachSafetyManagers['ThaiSafetyManager'];
const IndonesianSafetyManager = EachSafetyManagers['IndonesianSafetyManager'];
const TagalogSafetyManager = EachSafetyManagers['TagalogSafetyManager'];
const LaoSafetyManager = EachSafetyManagers['LaoSafetyManager'];

export const gptSafetyManagers: Readonly<
  Record<LanguageCodeType, Record<LanguageCodeType, string>>
> = {
  'en-US': EnglishSafetyManager,
  'ko-KR': KoreanSafetyManager,
  'vi-VN': VietnameseSafetyManager,
  'zh-CN': ChineseSafetyManager,
  'ru-RU': RussianSafetyManager,
  'uz-UZ': UzbekSafetyManager,
  'th-TH': ThaiSafetyManager,
  'id-ID': IndonesianSafetyManager,
  'tl-PH': TagalogSafetyManager,
  'lo-LA': LaoSafetyManager,
} as const;
