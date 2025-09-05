export type magicBusinessRegisterNumberItemType = {
  readonly name: string;
  readonly staticRandomPassword: string;
};
export type magicBusinessRegisterNumberRecordType = Readonly<
  Record<string, magicBusinessRegisterNumberItemType>
>;
