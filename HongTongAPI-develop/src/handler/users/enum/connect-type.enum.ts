export const ConnectPlatformEnum = {
  web: 'web',
  android: 'android',
  ios: 'ios',
} as const;
export type ConnectPlatform = keyof typeof ConnectPlatformEnum;
