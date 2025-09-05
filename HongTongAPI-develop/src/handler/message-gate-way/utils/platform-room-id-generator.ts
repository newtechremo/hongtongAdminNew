import { ConnectPlatformEnum } from '../../users/enum/connect-type.enum';
import { isUUID } from 'class-validator';
import { BadRequestException } from '@nestjs/common';
import { Room } from '../../../types/express';

export const platformRoomIdGenerator = (uuid: string): Array<Room> => {
  if (!isUUID(uuid, 4))
    throw new BadRequestException('platformRoomIdGenerator invalid uuid');
  return Object.values(ConnectPlatformEnum).map(
    (platformValue): Room => `${platformValue}|${uuid}`,
  );
};
