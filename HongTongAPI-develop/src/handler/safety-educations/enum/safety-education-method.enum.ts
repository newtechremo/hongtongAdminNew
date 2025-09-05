export type SafetyEducationMethodType = keyof typeof SAFETY_EDUCATION_METHOD;

export enum SAFETY_EDUCATION_METHOD {
  'LECTURE' = 'LECTURE',
  'HANDS-ON' = 'HANDS-ON',
}

export enum SAFETY_EDUCATION_METHOD_SWAGGER {
  'LECTURE' = '강의방식',
  'HANDS-ON' = '실습방식',
}
