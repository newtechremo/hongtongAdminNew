import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

export const validMobilePhoneLocaleMap = {
  'am-Am': 'am-Am',
  'ar-AE': 'ar-AE',
  'ar-BH': 'ar-BH',
  'ar-DZ': 'ar-DZ',
  'ar-EG': 'ar-EG',
  'ar-IQ': 'ar-IQ',
  'ar-JO': 'ar-JO',
  'ar-KW': 'ar-KW',
  'ar-SA': 'ar-SA',
  'ar-SY': 'ar-SY',
  'ar-TN': 'ar-TN',
  'be-BY': 'be-BY',
  'bg-BG': 'bg-BG',
  'bn-BD': 'bn-BD',
  'cs-CZ': 'cs-CZ',
  'da-DK': 'da-DK',
  'de-DE': 'de-DE',
  'de-AT': 'de-AT',
  'el-GR': 'el-GR',
  'en-AU': 'en-AU',
  'en-CA': 'en-CA',
  'en-GB': 'en-GB',
  'en-GG': 'en-GG',
  'en-GH': 'en-GH',
  'en-HK': 'en-HK',
  'en-MO': 'en-MO',
  'en-IE': 'en-IE',
  'en-IN': 'en-IN',
  'en-KE': 'en-KE',
  'en-MT': 'en-MT',
  'en-MU': 'en-MU',
  'en-NG': 'en-NG',
  'en-NZ': 'en-NZ',
  'en-PK': 'en-PK',
  'en-RW': 'en-RW',
  'en-SG': 'en-SG',
  'en-SL': 'en-SL',
  'en-UG': 'en-UG',
  'en-US': 'en-US',
  'en-TZ': 'en-TZ',
  'en-ZA': 'en-ZA',
  'en-ZM': 'en-ZM',
  'es-CL': 'es-CL',
  'es-CR': 'es-CR',
  'es-EC': 'es-EC',
  'es-ES': 'es-ES',
  'es-MX': 'es-MX',
  'es-PA': 'es-PA',
  'es-PY': 'es-PY',
  'es-UY': 'es-UY',
  'et-EE': 'et-EE',
  'fa-IR': 'fa-IR',
  'fi-FI': 'fi-FI',
  'fj-FJ': 'fj-FJ',
  'fo-FO': 'fo-FO',
  'fr-BE': 'fr-BE',
  'fr-FR': 'fr-FR',
  'fr-GF': 'fr-GF',
  'fr-GP': 'fr-GP',
  'fr-MQ': 'fr-MQ',
  'fr-RE': 'fr-RE',
  'he-IL': 'he-IL',
  'hu-HU': 'hu-HU',
  'id-ID': 'id-ID',
  'it-IT': 'it-IT',
  'ja-JP': 'ja-JP',
  'kk-KZ': 'kk-KZ',
  'kl-GL': 'kl-GL',
  'ko-KR': 'ko-KR',
  'lt-LT': 'lt-LT',
  'ms-MY': 'ms-MY',
  'nb-NO': 'nb-NO',
  'ne-NP': 'ne-NP',
  'nl-BE': 'nl-BE',
  'nl-NL': 'nl-NL',
  'nn-NO': 'nn-NO',
  'pl-PL': 'pl-PL',
  'pt-BR': 'pt-BR',
  'pt-PT': 'pt-PT',
  'ro-RO': 'ro-RO',
  'ru-RU': 'ru-RU',
  'sl-SI': 'sl-SI',
  'sk-SK': 'sk-SK',
  'sr-RS': 'sr-RS',
  'sv-SE': 'sv-SE',
  'th-TH': 'th-TH',
  'tr-TR': 'tr-TR',
  'uk-UA': 'uk-UA',
  'vi-VN': 'vi-VN',
  'zh-CN': 'zh-CN',
  'zh-HK': 'zh-HK',
  'zh-MO': 'zh-MO',
  'zh-TW': 'zh-TW',
} as const;

@ValidatorConstraint({ name: 'isLocaleMobile', async: false })
export class CustomIsLocaleMobileConstraint
  implements ValidatorConstraintInterface
{
  // 값 검증 로직
  validate(value: any, args: ValidationArguments) {
    if (
      typeof value === 'string' &&
      validMobilePhoneLocaleMap[value] !== undefined
    ) {
      return true;
    }
    return false;
  }
}

export function IsLocaleMobile(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isLocaleMobile',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions
        ? validationOptions
        : { message: `The value must be a ValidatorJS.MobilePhoneLocale` },
      validator: CustomIsLocaleMobileConstraint,
    });
  };
}
