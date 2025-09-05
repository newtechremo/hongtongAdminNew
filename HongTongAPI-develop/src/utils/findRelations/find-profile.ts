import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { Profile } from '../../handler/profiles/entities/profile.entity';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { ProfileWithUserSelect } from '../../handler/profiles/constants/profile.relation-select';

export const findProfileWithUserUUID = async (
  userUUID: string,
  profilesRepository: Repository<Profile>,
  queryRunner?: QueryRunner,
): Promise<Profile> => {
  const findOneOption: FindOneOptions<Profile> = {
    select: ProfileWithUserSelect,
    where: { owner: { uuid: userUUID } },
    relations: {
      owner: true,
    },
  };
  let profile: Profile;
  if (queryRunner) {
    profile = await queryRunner.manager.findOne<Profile>(
      Profile,
      findOneOption,
    );
  } else {
    profile = await profilesRepository.findOne(findOneOption);
  }
  if (!profile) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} profile.`,
    });
  }
  return profile;
};
