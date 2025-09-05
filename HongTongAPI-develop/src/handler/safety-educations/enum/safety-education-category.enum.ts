export type SafetyEducationCategoryType =
  keyof typeof SAFETY_EDUCATION_CATEGORY;

export enum SAFETY_EDUCATION_CATEGORY {
  'DEFAULT' = 'DEFAULT',
  'SPECIAL_EDUCATION' = 'SPECIAL_EDUCATION',
  'REGULAR_EDUCATION' = 'REGULAR_EDUCATION',
  'ADMINISTRATOR_EDUCATION' = 'ADMINISTRATOR_EDUCATION',
  'ETC' = 'ETC',
}

export enum SAFETY_EDUCATION_CATEGORY_SWAGGER {
  'DEFAULT' = '신규채용/작업변경/보충교육',
  'SPECIAL_EDUCATION' = '특별 교육',
  'REGULAR_EDUCATION' = '정기 교육',
  'ADMINISTRATOR_EDUCATION' = '관리감독자 교육',
  'ETC' = '기타 (직접입력)',
}
export type SafetyEducationResourceKeyType = 'safetyeducationschemas';
