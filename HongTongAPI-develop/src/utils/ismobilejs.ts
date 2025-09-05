import isMobile, { isMobileResult } from 'ismobilejs';

export const getMobileDeviceInformation = (req: Request): isMobileResult => {
  const userAgent = req.headers['user-agent'];
  return isMobile(userAgent);
};
export const isAndroidDevice = (isMobileDevice: isMobileResult) =>
  Object.values(isMobileDevice.android).reduce(
    (previousValue, currentValue) => previousValue || currentValue,
    false,
  );
export const isAppleDevice = (isMobileDevice: isMobileResult) =>
  Object.values(isMobileDevice.apple).reduce(
    (previousValue, currentValue) => previousValue || currentValue,
    false,
  );
