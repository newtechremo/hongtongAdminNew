import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import {
  FindManyOptions,
  FindOneOptions,
  In,
  Like,
  QueryRunner,
  Repository,
} from 'typeorm';
import {
  FORBIDDEN_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  PROFILES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { GetPageNo } from '../../utils/PageNationUtils';
import { UserWithoutPasswordSelect } from '../users/constants/user.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../users/constants/user.relation-select';
import {
  FindUserDto,
  SearchUserListByKeyWordDto,
} from '../users/dto/find-user.dto';
import { User } from '../users/entities/user.entity';
import { USER_STATE, userStateToNumber } from '../users/enum/user-state.enum';
import {
  ProfileWithFileSelect,
  ProfileWithUserSelect,
} from './constants/profile.relation-select';
import { ProfileInitializeDto } from './dto/profile-initialize.dto';
import { SignatureInitializeDto } from './dto/signature-initialize.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Profile } from './entities/profile.entity';

@Injectable()
export class ProfilesService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(PROFILES_REPOSITORY)
    private profilesRepository: Repository<Profile>,
  ) {}

  find(findManyOptions: FindManyOptions<Profile>, queryRunner?: QueryRunner) {
    if (queryRunner) return queryRunner.manager.find(Profile, findManyOptions);
    return this.profilesRepository.find(findManyOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<Profile>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(Profile, findManyOptions);
    return this.profilesRepository.findAndCount(findManyOptions);
  }
  findOne(findOneOptions: FindOneOptions<Profile>, queryRunner?: QueryRunner) {
    if (queryRunner)
      return queryRunner.manager.findOne(Profile, findOneOptions);
    return this.profilesRepository.findOne(findOneOptions);
  }
  async findUser(
    params: FindUserDto,
    queryRunner?: QueryRunner,
  ): Promise<User> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'select') return;
      where[key] = value;
    });
    let user: User;
    if (queryRunner) {
      user = await queryRunner.manager.findOne<User>(User, {
        select: params.select ? params.select : UserWithoutPasswordSelect,
        where,
      });
    } else {
      user = await this.usersRepository.findOne({
        select: params.select ? params.select : UserWithoutPasswordSelect,
        where,
      });
    }
    if (!user) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
      });
    }
    if (user.state === USER_STATE.NEED_PASSWORD_SET) {
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} set password is required.`,
      });
    }
    return user;
  }

  async findProfile(
    userUUID: string,
    withDeleted?: boolean,
    queryRunner?: QueryRunner,
  ): Promise<Profile> {
    const findOneOption: FindOneOptions<Profile> = {
      select: ProfileWithFileSelect,
      withDeleted: withDeleted ? withDeleted : false,
      where: { owner: { uuid: userUUID } },
      relations: {
        fileList: true,
      },
    };
    const profile = await this.findOne(findOneOption, queryRunner);
    if (!profile) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} profile.`,
      });
    }
    return profile;
  }
  async findProfileWithUUID(profileUUID: string, queryRunner?: QueryRunner) {
    const findOneOption: FindOneOptions<Profile> = {
      select: ProfileWithFileSelect,
      where: { uuid: profileUUID },
      relations: {
        fileList: true,
      },
    };
    let profile;
    if (queryRunner) {
      profile = await queryRunner.manager.findOne<Profile>(
        Profile,
        findOneOption,
      );
    } else {
      profile = await this.profilesRepository.findOne(findOneOption);
    }
    if (!profile) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} profile.`,
      });
    }
    return profile;
  }

  async findProfileList(
    userUUIDList: string[],
    withDeleted = false,
    queryRunner?: QueryRunner,
  ): Promise<Profile[]> {
    const findManyOption: FindManyOptions<Profile> = {
      select: ProfileWithUserSelect,
      withDeleted,
      where: { owner: { uuid: In(userUUIDList) } },
      relations: {
        owner: true,
      },
    };
    let profileList;
    if (queryRunner) {
      profileList = await queryRunner.manager.find<Profile>(
        Profile,
        findManyOption,
      );
    } else {
      profileList = await this.profilesRepository.find(findManyOption);
    }
    return profileList;
  }

  async profileInitialize(
    params: ProfileInitializeDto,
    queryRunner?: QueryRunner,
  ) {
    const findUserParams = new FindUserDto();
    findUserParams.phone = params.phone;
    const user = await this.findUser(findUserParams, queryRunner);
    const stateNumber = userStateToNumber(user.state);
    if (stateNumber > 1) {
      const updateProfileParams = new UpdateProfileDto();
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'phone') return;
        updateProfileParams[key] = value;
      });
      const profile = await this.updateProfile(
        updateProfileParams,
        user.uuid,
        queryRunner,
      );
      delete profile.fileList;
      return Object.assign(user, { profile });
    }
    if (queryRunner) {
      const profile = queryRunner.manager.create(Profile);
      Object.entries(params).forEach(([key, value]) => {
        profile[key] = value;
      });
      profile.locale = params.locale ? params.locale : user.locale;
      profile.owner = user;
      await queryRunner.manager.save(Profile, profile);
      user.profile = profile;
      if (params.linkUser) {
        user.state = USER_STATE.PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE;
      } else {
        user.state = USER_STATE.PROFILE_SETTING_INITIALIZED;
      }
      await queryRunner.manager.save(User, user);
      delete user.password;
      delete user.profile.owner;
      return user;
    } else {
      const profile = this.profilesRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        profile[key] = value;
      });
      profile.locale = params.locale ? params.locale : user.locale;
      profile.owner = user;
      await profile.save();
      user.profile = profile;
      if (params.linkUser) {
        user.state = USER_STATE.PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE;
      } else {
        user.state = USER_STATE.PROFILE_SETTING_INITIALIZED;
      }
      await user.save();
      delete user.password;
      delete user.profile.owner;
      return user;
    }
  }

  async signatureInitialize(
    params: SignatureInitializeDto,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const [user, profile] = await Promise.all([
        queryRunner.manager.findOne<User>(User, {
          select: UserWithProfileWithOutPasswordSelect,
          where: {
            phone: params.phone,
          },
          relations: {
            profile: true,
          },
        }),
        queryRunner.manager.findOne<Profile>(Profile, {
          where: {
            owner: {
              phone: params.phone,
            },
          },
        }),
      ]);
      if (!user) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
        });
      }
      if (!profile) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} profile.`,
        });
      }
      user.state = USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED;
      Object.entries(params).forEach(([key, value]) => {
        profile[key] = value;
      });
      user.profile = profile;
      await queryRunner.manager.save(Profile, profile);
      await queryRunner.manager.save(User, user);
      delete user.password;
      return user;
    } else {
      const [user, profile] = await Promise.all([
        this.usersRepository.findOne({
          select: UserWithProfileWithOutPasswordSelect,
          where: {
            phone: params.phone,
          },
          relations: {
            profile: true,
          },
        }),
        this.profilesRepository.findOne({
          where: {
            owner: {
              phone: params.phone,
            },
          },
        }),
      ]);
      if (!user) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
        });
      }
      if (!profile) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} profile.`,
        });
      }
      user.state = USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED;
      Object.entries(params).forEach(([key, value]) => {
        profile[key] = value;
      });
      user.profile = profile;
      await profile.save();
      await user.save();
      delete user.password;
      return user;
    }
  }
  async searchUsersFromBackOffice(
    params: SearchUserListByKeyWordDto,
    queryRunner?: QueryRunner,
  ) {
    const plainParams = instanceToPlain(params);
    const take = plainParams.count ? plainParams.count : 10;
    const skip = GetPageNo(plainParams.page) * take;
    const findManyOptions: FindManyOptions<Profile> = {
      select: ProfileWithUserSelect,
      where: [
        { phone: Like(`%${plainParams.keyword ? plainParams.keyword : ''}%`) },
        { name: Like(`%${plainParams.keyword ? plainParams.keyword : ''}%`) },
      ],
      skip,
      take,
      relations: {
        owner: true,
      },
      order: {
        createdAt: 'DESC',
      },
    };
    const [userProfiles, totalCount] = await this.findAndCount(
      findManyOptions,
      queryRunner,
    );
    return { userProfiles, totalCount };
  }

  async updateProfile(
    params: UpdateProfileDto,
    userUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<Profile> {
    const profile = await this.findProfile(userUUID, false, queryRunner);
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || key === 'id' || key === 'uuid') return;
      if (key === 'phone') {
        profile[key] = value.phone;
        return;
      }
      if (key === 'fileList') return;
      if (key === 'approvalItemList') return;
      profile[key] = value;
    });
    if (queryRunner) {
      await queryRunner.manager.save(Profile, profile);
      return profile;
    }
    await profile.save();
    return profile;
  }
}
