import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { User } from '../../handler/users/entities/user.entity';
import { UserWithoutPasswordSelect } from '../../handler/users/constants/user.default-select';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';

export const findUser = async (
  userUUID: string,
  usersRepository: Repository<User>,
  queryRunner?: QueryRunner,
): Promise<User> => {
  const findOneOption: FindOneOptions<User> = {
    select: UserWithoutPasswordSelect,
    where: { uuid: userUUID },
  };
  let user: User;
  if (queryRunner) {
    user = await queryRunner.manager.findOne<User>(User, findOneOption);
  } else {
    user = await usersRepository.findOne(findOneOption);
  }
  if (!user) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
    });
  }
  return user;
};
