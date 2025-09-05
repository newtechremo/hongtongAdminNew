import { compare, genSalt, hash } from 'bcrypt';

export const STRONG_SALT_ROUND_COUNT = 18;

export const encryptPassword = async (
  password: string,
  saltRoundCount = 14,
): Promise<string> => {
  const salt = await genSalt(saltRoundCount);
  return await hash(password, salt);
};
export const comparePassword = async (password: string, hashedPassword) => {
  return await compare(password, hashedPassword);
};

/**
 * 랜덤 비밀번호 생성 함수에서 사용하는 랜덤 문자(0~9)로 이루어진 문자열 반환함수.
 * length 만큼의 길이를 가지는 문자열 반환.
 * @param length
 */
export const generateRandomNumberString = (length = 6): string => {
  const numbers = '0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * numbers.length);
    result += numbers[randomIndex];
  }
  return result;
};
/**
 * 랜덤 비밀번호 생성 함수에서 사용하는 랜덤 문자 선택 함수
 * 전달된 문자 리스트에서 랜덤한 위치 문자 선택 및 반환.
 * @param characters
 */
export const getRandomCharacter = (characters: string): string => {
  const randomIndex = Math.floor(Math.random() * characters.length);
  return characters[randomIndex];
};
/**
 * 랜덤 비밀번호 생성 함수 반환 타입.
 */
export type GenerateRandomPasswordReturnType = {
  password: string;
  encryptedPassword: string;
};
/**
 * length 자리 랜덤 숫자 비밀번호 및 encrypt 된 비밀번호 문자열 반환 함수.
 * @param length
 */
export const generateNumberRandomPassword = async (
  length = 6,
): Promise<GenerateRandomPasswordReturnType> => {
  const password = generateRandomNumberString(length);
  const encryptedPassword = await encryptPassword(password);
  return {
    password,
    encryptedPassword,
  };
};

/**
 * options 에 따른 랜덤 비밀번호 생성.
 * @param options
 */
export const generateRandomPassword = async (options: {
  minLength: number;
  minUppercase: number;
  minLowercase: number;
  minNumbers: number;
  minSymbols: number;
}): Promise<GenerateRandomPasswordReturnType> => {
  const { minLength, minUppercase, minLowercase, minNumbers, minSymbols } =
    options;

  let password = '';

  // Generate required characters
  for (let i = 0; i < minUppercase; i++) {
    password += getRandomCharacter('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  }
  for (let i = 0; i < minLowercase; i++) {
    password += getRandomCharacter('abcdefghijklmnopqrstuvwxyz');
  }
  for (let i = 0; i < minNumbers; i++) {
    password += getRandomCharacter('0123456789');
  }
  for (let i = 0; i < minSymbols; i++) {
    password += getRandomCharacter('!@#$%^&*()-_=+');
  }

  // Fill the rest of the password with random characters
  const remainingLength = minLength - password.length;
  for (let i = 0; i < remainingLength; i++) {
    const randomCategory = Math.floor(Math.random() * 4); // Randomly choose among uppercase, lowercase, numbers, symbols
    switch (randomCategory) {
      case 0:
        password += getRandomCharacter('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
        break;
      case 1:
        password += getRandomCharacter('abcdefghijklmnopqrstuvwxyz');
        break;
      case 2:
        password += getRandomCharacter('0123456789');
        break;
      case 3:
        password += getRandomCharacter('!@#$%^&*()-_=+');
        break;
    }
  }

  // Shuffle the password characters
  password = password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
  const encryptedPassword = await encryptPassword(password);
  return { password, encryptedPassword };
};
