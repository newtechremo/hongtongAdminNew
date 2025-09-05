import { WsException } from '@nestjs/websockets';

export const executeWSTask = async (task: () => Promise<any>): Promise<any> => {
  try {
    return await task();
  } catch (e) {
    if (e instanceof WsException) throw e;

    throw new WsException(e);
  }
};
