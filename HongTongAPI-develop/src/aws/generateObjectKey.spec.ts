import {
  FILE_KEY_PROFILE_IMG,
  FILE_KEY_SIGNATURE_IMG,
} from '../constants/FileMimeConstants';
import { generateHeaderKey, generateObjectKey } from './generateObjectKey';

describe('generateObjectKey spec', () => {
  it('should return null(not supported fieldname)', function () {
    const mockFile = {
      fieldname: 'test',
    };
    const result = generateObjectKey(mockFile, 'testFile.png', 'identity');
    expect(result).toBeNull();
  });
  it('should return formatting string', function () {
    const mockFile = {
      fieldname: FILE_KEY_PROFILE_IMG,
    };
    let result = generateObjectKey(mockFile, 'testFile.png', 'identity');
    expect(result).not.toBeNull();
    mockFile.fieldname = FILE_KEY_SIGNATURE_IMG;
    result = generateObjectKey(mockFile, 'testFile.png', 'identity');
    expect(result).not.toBeNull();
  });
});
describe('generateHeaderKey', () => {
  it('should return null(not supported fieldname)', function () {
    const mockFile = {
      fieldname: 'test',
    };
    const result = generateHeaderKey(mockFile, 'identity');
    expect(result).toBeNull();
  });
  it('should return formatting string', function () {
    const mockFile = {
      fieldname: FILE_KEY_PROFILE_IMG,
    };
    let result = generateHeaderKey(mockFile, 'identity');
    expect(result).not.toBeNull();
    mockFile.fieldname = FILE_KEY_SIGNATURE_IMG;
    result = generateHeaderKey(mockFile, 'identity');
    expect(result).not.toBeNull();
  });
});
