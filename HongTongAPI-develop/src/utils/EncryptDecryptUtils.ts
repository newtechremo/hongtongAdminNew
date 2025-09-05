import * as crypto from 'crypto';

const algorithm = 'aes-256-ecb';
const ivLength = 16; // AES block size

const generateKey = (key: string, salt: string): Buffer => {
  return crypto.scryptSync(key, salt, 32);
};

export const encrypt = (jsonString: string): string => {
  const salt = process.env.CRYPTO_SALT;
  const derivedKey = generateKey(process.env.CRYPTO_KEY, salt);

  const cipher = crypto.createCipheriv(algorithm, derivedKey, null);
  let encrypted = cipher.update(jsonString, 'utf-8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
};

export const decrypt = (encryptedJson: string): string => {
  const salt = process.env.CRYPTO_SALT;
  const derivedKey = generateKey(process.env.CRYPTO_KEY, salt);
  const encryptedText = encryptedJson;

  const decipher = crypto.createDecipheriv(algorithm, derivedKey, null);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf-8');
  decrypted += decipher.final('utf-8');

  return decrypted;
};

// Example usage:
// const jsonString = JSON.stringify({ name: "John Doe", age: 30 });
// const password = 'securepassword'; <- process.env.CRYPTO_KEY

// const encrypted = encrypt(jsonString, password);
// console.log('Encrypted:', encrypted);

// const decrypted = decrypt(encrypted, password);
// console.log('Decrypted:', decrypted);
