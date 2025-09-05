import { instanceToPlain, plainToInstance } from 'class-transformer';

export const removePrefix = async (
  instance: any,
  options = { excludePrefixes: ['__'] },
) => {
  const plainObject = instanceToPlain(instance, options);
  const newInstance = plainToInstance(instance.constructor, plainObject);
  return newInstance;
};
