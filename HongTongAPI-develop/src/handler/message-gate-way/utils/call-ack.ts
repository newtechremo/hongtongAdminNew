export const callAck = (payload: any, ack: any) => {
  if (typeof ack === 'function') {
    ack(payload);
    return true;
  }
  return false;
};
