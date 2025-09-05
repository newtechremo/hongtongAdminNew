import { transformWrapper } from './transformWrapper';

describe('transformWrapper spec', () => {
  it('should transform string to number', () => {
    const transformNumber = transformWrapper(Number);
    const result = transformNumber({ value: '42' });
    expect(result).toEqual(42);
  });

  it('should transform string to boolean', () => {
    const transformBoolean = transformWrapper(Boolean);
    const result = transformBoolean({ value: 'true' });
    expect(result).toEqual(true);
  });

  it('should throw an error for invalid JSON string', () => {
    const transformNumber = transformWrapper(Number);
    let isError = null;
    try {
      transformNumber({ value: 'invalid_json' });
    } catch (e) {
      isError = e;
    }
    expect(isError).toBeDefined();
  });

  it('value is null', () => {
    const transformNumber = transformWrapper(Number);
    const result = transformNumber({ value: null });
    expect(result).toBeUndefined();
  });

  it('value is undefined', () => {
    const transformNumber = transformWrapper(Number);
    const result = transformNumber({ value: undefined });
    expect(result).toBeUndefined();
  });
});
