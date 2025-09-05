export type AccidentStateNameType = keyof typeof AccidentState;

export enum AccidentState {
  Activating,
  DeActivated,
}
export const AccidentStateName = {
  Activating: 'Activating',
  DeActivated: 'DeActivated',
} as const;
export const AccidentStateNameForSwagger = {
  Activating: '위급사이렌 발동중',
  DeActivated: '위급사이렌 해제됨',
} as const;
