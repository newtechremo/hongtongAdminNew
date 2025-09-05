import { ATTENDANCE_COMPANY_TYPE } from '../handler/tong-place-attendance-infos/enum/affiliated-company-type';
import { CreateUserWithShortURL } from '../handler/users/dto/create-user-with-short-url.dto';
import { USER_TYPE } from '../handler/users/enum/user-type.enum';
import { GENDER_ENUM } from '../settings/QuotaManager';
import { decrypt, encrypt } from './EncryptDecryptUtils';

describe(`crypto`, () => {
  const body = new CreateUserWithShortURL({
    affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
    affiliatedCompany: '(주)리모',
    contractorUUID: 'contractor.uuid',
    teamUUID: 'team.uuid',
    jobTitleUUID: 'jobTitle.uuid',
    tongPlaceUUID: 'tongPlace.uuid',
    providerUUID: 'signInUser.user.uuid',
    name: '신규가입자',
    birthDay: new Date('1999-01-01'),
    locale: 'ko-KR',
    phone: '01000001111',
    gender: GENDER_ENUM.WOMAN,
    nationality: '한국',
    attendanceApproved: true,
    role: USER_TYPE.CO_OWNER,
  });
  it(`should return success encrypt short link body`, () => {
    const jsonEncrypt = encrypt(JSON.stringify(body));
    const jsonDecrypt = decrypt(jsonEncrypt);
    const jsonParse = JSON.parse(jsonDecrypt);
    jsonParse.birthDay = new Date(jsonParse.birthDay);
    Object.entries(body).forEach(([key, value]) => {
      expect(jsonParse[key]).toEqual(value);
    });
  });
});
