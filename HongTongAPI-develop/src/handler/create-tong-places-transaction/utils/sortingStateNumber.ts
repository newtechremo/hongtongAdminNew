import { PERMISSION_STATE } from '../../../settings/QuotaManager';

export const sortingStateNumber = (param: PERMISSION_STATE) => {
  if (param === PERMISSION_STATE.REQUESTED) return 0;
  else if (param === PERMISSION_STATE.ALLOWED) return 1;
  else return 2;
};
