export const getKeysFromEnum = (enumDefinition: Record<string, any>) => {
  return Object.entries(enumDefinition)
    .filter(([key]) => isNaN(parseInt(key)))
    .map(([key]) => {
      return key;
    });
};
export const getKenAndValueArrayFromEnum = (
  enumDefinition: Record<string, any>,
) => {
  return Object.entries(enumDefinition)
    .filter(([key]) => isNaN(parseInt(key)))
    .map(([key, value]) => {
      return [key, value.toString()];
    });
};
export const getKeyAndValueArrayFromIntegerKeyEnum = (
  enumDefinition: Record<number, any>,
) => {
  return Object.entries(enumDefinition)
    .filter(([key]) => !isNaN(parseInt(key)))
    .map(([key, value]) => {
      return [key, value.toString()];
    });
};
