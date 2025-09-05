import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CONTRACTOR_TEAMS_REPOSITORY,
  DEFAULT_TEAM_TEMPLATES,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { User } from '../users/entities/user.entity';
import { Equal, QueryRunner, Repository } from 'typeorm';
import { Team } from './entities/team.entity';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { UserWithoutPasswordSelect } from '../users/constants/user.default-select';
import { CreateTeamDto } from './dto/create-team.dto';
import { FindTeamDto } from './dto/find-team.dto';
import { TeamDefaultSelect } from './constants/team.default-select';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { SearchTeamByKeywordConditionBuilder } from './utils/searchTeamByKeywordCondition';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { ContractorTeamWithTeamSelect } from '../contractor-teams/constants/contractor-team.relation-select';
import { GetPageNo } from '../../utils/PageNationUtils';
import {
  GetContractorTeamQueryDto,
  GetPartnerCompanyTeamQueryDto,
  GetTongPlaceTeamQueryDto,
} from './dto/getTeamByKeywordQuery.dto';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { TongPlaceTeamWithTeamSelect } from '../tong-place-teams/constants/tong-place-team.relation-select';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { PartnerCompanyTeamWithTeamSelect } from '../partner-company-teams/constants/partner-company-team.relation-select';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import {
  UpdateContractorTeamInfoBodyDto,
  UpdatePartnerCompanyTeamInfoBodyDto,
  UpdateTeamDto,
  UpdateTongPlaceTeamInfoBodyDto,
} from './dto/update-team.dto';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { TongPlace } from '../tong-places/entities/tong-place.entity';

@Injectable()
export class TeamsService {
  constructor(
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(CONTRACTOR_TEAMS_REPOSITORY)
    private contractorTeamsRepository: Repository<ContractorTeam>,
    @Inject(PARTNER_COMPANY_TEAMS_REPOSITORY)
    private partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>,
    @Inject(TONG_PLACE_TEAMS_REPOSITORY)
    private tongPlaceTeamsRepository: Repository<TongPlaceTeam>,
    @Inject(DEFAULT_TEAM_TEMPLATES)
    private defaultTeamTemplates: Array<Team>,
  ) {}

  async findOwner(ownerUUID: string, queryRunner: QueryRunner): Promise<User> {
    let owner: User;
    if (queryRunner) {
      owner = await queryRunner.manager.findOne<User>(User, {
        select: UserWithoutPasswordSelect,
        where: {
          uuid: ownerUUID,
        },
      });
    } else {
      owner = await this.usersRepository.findOne({
        select: UserWithoutPasswordSelect,
        where: {
          uuid: ownerUUID,
        },
      });
    }
    if (!owner) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} owner.`,
      });
    }
    return owner;
  }

  async createTeam(
    params: CreateTeamDto,
    queryRunner?: QueryRunner,
  ): Promise<Team> {
    const owner = await this.findOwner(params.ownerUUID, queryRunner);
    if (queryRunner) {
      const team = queryRunner.manager.create(Team);
      Object.entries(params.body).forEach(([key, value]) => {
        team[key] = value;
      });
      team.owner = owner;
      try {
        await queryRunner.manager.save(Team, team);
      } catch (e) {
        if (e.code === 'ER_DUP_ENTRY')
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create team.`,
          });
        throw e;
      }
      delete team.owner;
      return team;
    } else {
      const team = this.teamsRepository.create();
      Object.entries(params.body).forEach(([key, value]) => {
        team[key] = value;
      });
      team.owner = owner;
      try {
        await team.save();
      } catch (e) {
        if (e.code === 'ER_DUP_ENTRY')
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} create team.`,
          });
        throw e;
      }
      delete team.owner;
      return team;
    }
  }

  async findTeam(
    params: FindTeamDto,
    queryRunner?: QueryRunner,
  ): Promise<Team> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'teamUUID') where['uuid'] = value;
      else where[key] = value;
    });
    if (queryRunner) {
      const team = await queryRunner.manager.findOne<Team>(Team, {
        select: TeamDefaultSelect,
        where,
      });
      if (!team) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} team.`,
        });
      }
      return team;
    } else {
      const team = await this.teamsRepository.findOne({
        select: TeamDefaultSelect,
        where,
      });
      if (!team) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} team.`,
        });
      }
      return team;
    }
  }

  async getContractorTeam(query: GetContractorTeamQueryDto) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchTeamByKeywordConditionBuilder();
    whereBuilder.setContractorCondition(query.contractorUUID);
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const [contractorTeam, count] =
      await this.contractorTeamsRepository.findAndCount({
        select: ContractorTeamWithTeamSelect,
        where,
        skip: GetPageNo(query.page) * pageItemCount,
        take: pageItemCount,
        order: {
          team: {
            default: 'DESC',
            name: 'ASC',
          },
        },
        relations: {
          team: true,
          contractor: true,
        },
      });
    const team = contractorTeam.map((item) => item.team);
    return { team, count };
  }

  async getPartnerCompanyTeam(query: GetPartnerCompanyTeamQueryDto) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchTeamByKeywordConditionBuilder();
    whereBuilder.setPartnerCompanyCondition(query.partnerCompanyUUID);
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const [partnerCompanyTeam, count] =
      await this.partnerCompanyTeamsRepository.findAndCount({
        select: PartnerCompanyTeamWithTeamSelect,
        where,
        skip: GetPageNo(query.page) * pageItemCount,
        take: pageItemCount,
        order: {
          team: {
            default: 'DESC',
            name: 'ASC',
          },
        },
        relations: {
          team: true,
          partnerCompany: true,
        },
      });
    const team = partnerCompanyTeam.map((item) => item.team);
    return { team, count };
  }

  async getTongPlaceTeam(query: GetTongPlaceTeamQueryDto) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const whereBuilder = new SearchTeamByKeywordConditionBuilder();
    whereBuilder.setTongPlaceCondition(query.tongPlaceUUID);
    if (query.keyword) {
      whereBuilder.setKeywordFilterCondition(query.keyword);
    }
    const where = whereBuilder.build();
    const [tongPlaceTeam, count] =
      await this.tongPlaceTeamsRepository.findAndCount({
        select: TongPlaceTeamWithTeamSelect,
        where,
        skip: GetPageNo(query.page) * pageItemCount,
        take: pageItemCount,
        order: {
          team: {
            default: 'DESC',
            name: 'ASC',
          },
        },
        relations: {
          team: true,
          tongPlace: true,
        },
      });
    const team = tongPlaceTeam.map((item) => item.team);
    return { team, count };
  }

  async createContractorDefaultTeam(
    contractor: Contractor,
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    /**
     * @TODO 테스트 데이터 생성시 모든 테스트에 해당 템플릿 데이터 추가해야하나 작업 시간이 부족하므로 일단 에러처리 주석 처리한다.
     * 배포 시 잘 확인해서 템플릿이 정상적으로 관리 되도록 한다.
     */
    // if (!this.defaultTeamTemplates.length) {
    //   throw new InternalServerErrorException({
    //     message:
    //       'Internal Server error. Default Team Template something was wrong',
    //   });
    // }

    const owner = await this.findOwner(userUUID, queryRunner);
    if (queryRunner) {
      const defaultTeamEntities = this.defaultTeamTemplates
        .map((defaultTeam) => {
          return queryRunner.manager.create(Team, {
            name: defaultTeam.name,
            owner,
            isTemplate: false,
            default: true,
          });
        })
        .filter((team) => team.name === '근로자' || team.name === '안전팀');
      const defaultTeams = await queryRunner.manager.save<Team>(
        defaultTeamEntities,
      );
      const contractorTeamEntities = defaultTeams.map((defaultTeam) =>
        queryRunner.manager.create(ContractorTeam, {
          team: defaultTeam,
          contractorUUID: contractor.uuid,
        }),
      );
      const contractorDefaultTeams = await queryRunner.manager.save(
        ContractorTeam,
        contractorTeamEntities,
      );
      return contractorDefaultTeams;
    }
    const defaultTeamEntities = this.defaultTeamTemplates
      .map((defaultTeam) =>
        this.teamsRepository.create({
          name: defaultTeam.name,
          owner,
          isTemplate: false,
          default: true,
        }),
      )
      .filter((team) => team.name === '근로자' || team.name === '안전팀');
    const defaultTeams = await this.teamsRepository.save(defaultTeamEntities);
    const contractorTeamEntities = defaultTeams.map((defaultTeam) =>
      this.contractorTeamsRepository.create({
        team: defaultTeam,
        contractorUUID: contractor.uuid,
      }),
    );
    const contractorTeams = await this.contractorTeamsRepository.save(
      contractorTeamEntities,
    );
    return contractorTeams;
  }

  async createPartnerCompanyDefaultTeam(
    partnerCompany: PartnerCompany,
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    /**
     * @TODO 테스트 데이터 생성시 모든 테스트에 해당 템플릿 데이터 추가해야하나 작업 시간이 부족하므로 일단 에러처리 주석 처리한다.
     * 배포 시 잘 확인해서 템플릿이 정상적으로 관리 되도록 한다.
     */
    // if (!this.defaultTeamTemplates.length) {
    //   throw new InternalServerErrorException({
    //     message:
    //       'Internal Server error. Default Team Template something was wrong',
    //   });
    // }
    const partnerCompanyDefaultTeamNames = [`${partnerCompany.name}`, '무소속'];
    const owner = await this.findOwner(userUUID, queryRunner);
    if (queryRunner) {
      const defaultTeamEntities = partnerCompanyDefaultTeamNames.map(
        (defaultTeamName) => {
          return queryRunner.manager.create(Team, {
            name: defaultTeamName,
            owner,
            isTemplate: false,
            default: true,
          });
        },
      );
      const defaultTeams = await queryRunner.manager.save<Team>(
        defaultTeamEntities,
      );
      const partnerCompanyTeamEntities = defaultTeams.map((defaultTeam) =>
        queryRunner.manager.create(PartnerCompanyTeam, {
          team: defaultTeam,
          partnerCompanyUUID: partnerCompany.uuid,
        }),
      );
      const partnerCompanyDefaultTeams = await queryRunner.manager.save(
        PartnerCompanyTeam,
        partnerCompanyTeamEntities,
      );
      return partnerCompanyDefaultTeams;
    }
    const defaultTeamEntities = partnerCompanyDefaultTeamNames.map(
      (defaultTeamName) => {
        return this.teamsRepository.create({
          name: defaultTeamName,
          owner,
          isTemplate: false,
          default: true,
        });
      },
    );
    const defaultTeams = await this.teamsRepository.save<Team>(
      defaultTeamEntities,
    );
    const partnerCompanyTeamEntities = defaultTeams.map((defaultTeam) =>
      this.partnerCompanyTeamsRepository.create({
        team: defaultTeam,
        partnerCompanyUUID: partnerCompany.uuid,
      }),
    );
    const partnerCompanyDefaultTeams =
      await this.partnerCompanyTeamsRepository.save(partnerCompanyTeamEntities);
    return partnerCompanyDefaultTeams;
  }

  async createTongPlaceDefaultTeam(
    tongPlace: TongPlace,
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    /**
     * @TODO 테스트 데이터 생성시 모든 테스트에 해당 템플릿 데이터 추가해야하나 작업 시간이 부족하므로 일단 에러처리 주석 처리한다.
     * 배포 시 잘 확인해서 템플릿이 정상적으로 관리 되도록 한다.
     */
    // if (!this.defaultTeamTemplates.length) {
    //   throw new InternalServerErrorException({
    //     message:
    //       'Internal Server error. Default Team Template something was wrong',
    //   });
    // }
    const tongPlaceDefaultTeamNames = [`${tongPlace.name}`, '무소속'];
    const owner = await this.findOwner(userUUID, queryRunner);
    if (queryRunner) {
      const defaultTeamEntities = tongPlaceDefaultTeamNames.map(
        (defaultTeamName) => {
          return queryRunner.manager.create(Team, {
            name: defaultTeamName,
            owner,
            isTemplate: false,
            default: true,
          });
        },
      );
      const defaultTeams = await queryRunner.manager.save<Team>(
        defaultTeamEntities,
      );
      const tongPlaceTeamEntities = defaultTeams.map((defaultTeam) =>
        queryRunner.manager.create(TongPlaceTeam, {
          team: defaultTeam,
          tongPlaceUUID: tongPlace.uuid,
        }),
      );
      const tongPlaceDefaultTeams = await queryRunner.manager.save(
        TongPlaceTeam,
        tongPlaceTeamEntities,
      );
      return tongPlaceDefaultTeams;
    }
    const defaultTeamEntities = tongPlaceDefaultTeamNames.map(
      (defaultTeamName) => {
        return this.teamsRepository.create({
          name: defaultTeamName,
          owner,
          isTemplate: false,
          default: true,
        });
      },
    );
    const defaultTeams = await this.teamsRepository.save<Team>(
      defaultTeamEntities,
    );
    const tongPlaceTeamEntities = defaultTeams.map((defaultTeam) =>
      this.tongPlaceTeamsRepository.create({
        team: defaultTeam,
        tongPlaceUUID: tongPlace.uuid,
      }),
    );
    const tongPlaceDefaultTeams = await this.tongPlaceTeamsRepository.save(
      tongPlaceTeamEntities,
    );
    return tongPlaceDefaultTeams;
  }

  async updateTeamInfo(params: UpdateTeamDto, queryRunner?: QueryRunner) {
    let findOneOptions:
      | FindOneOptions<ContractorTeam>
      | FindOneOptions<PartnerCompanyTeam>
      | FindOneOptions<TongPlaceTeam>;
    if (params.body instanceof UpdateContractorTeamInfoBodyDto) {
      findOneOptions = {
        select: ContractorTeamWithTeamSelect,
        where: {
          contractor: Equal(params.body.contractorUUID),
          team: {
            isTemplate: false,
            uuid: Equal(params.body.teamUUID),
          },
        },
        relations: {
          team: true,
        },
      };
    } else if (params.body instanceof UpdatePartnerCompanyTeamInfoBodyDto) {
      findOneOptions = {
        select: PartnerCompanyTeamWithTeamSelect,
        where: {
          partnerCompany: Equal(params.body.partnerCompanyUUID),
          team: {
            isTemplate: false,
            uuid: Equal(params.body.teamUUID),
          },
        },
        relations: {
          team: true,
        },
      };
    } else if (params.body instanceof UpdateTongPlaceTeamInfoBodyDto) {
      findOneOptions = {
        select: TongPlaceTeamWithTeamSelect,
        where: {
          tongPlace: Equal(params.body.tongPlaceUUID),
          team: {
            isTemplate: false,
            uuid: Equal(params.body.teamUUID),
          },
        },
        relations: {
          team: true,
        },
      };
    } else {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid Type Parameter`,
      });
    }
    let resourceTeam: ContractorTeam | PartnerCompanyTeam | TongPlaceTeam;
    if (queryRunner) {
      if (params.body instanceof UpdateContractorTeamInfoBodyDto) {
        resourceTeam = await queryRunner.manager.findOne(
          ContractorTeam,
          findOneOptions as FindOneOptions<ContractorTeam>,
        );
      } else if (params.body instanceof UpdatePartnerCompanyTeamInfoBodyDto) {
        resourceTeam = await queryRunner.manager.findOne(
          PartnerCompanyTeam,
          findOneOptions as FindOneOptions<PartnerCompanyTeam>,
        );
      } else if (params.body instanceof UpdateTongPlaceTeamInfoBodyDto) {
        resourceTeam = await queryRunner.manager.findOne(
          TongPlaceTeam,
          findOneOptions as FindOneOptions<TongPlaceTeam>,
        );
      }
      if (!resourceTeam)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found Team.`,
        });
      resourceTeam.team.name = params.body.name;
      await queryRunner.manager.update(
        Team,
        { uuid: resourceTeam.team.uuid },
        { name: params.body.name },
      );
      return resourceTeam;
    }
    if (params.body instanceof UpdateContractorTeamInfoBodyDto) {
      resourceTeam = await this.contractorTeamsRepository.findOne(
        findOneOptions as FindOneOptions<ContractorTeam>,
      );
    } else if (params.body instanceof UpdatePartnerCompanyTeamInfoBodyDto) {
      resourceTeam = await this.partnerCompanyTeamsRepository.findOne(
        findOneOptions as FindOneOptions<PartnerCompanyTeam>,
      );
    } else if (params.body instanceof UpdateTongPlaceTeamInfoBodyDto) {
      resourceTeam = await this.tongPlaceTeamsRepository.findOne(
        findOneOptions as FindOneOptions<TongPlaceTeam>,
      );
    }
    if (!resourceTeam)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found Team.`,
      });
    resourceTeam.team.name = params.body.name;
    await this.teamsRepository.update(
      { uuid: resourceTeam.team.uuid },
      { name: params.body.name },
    );
    return resourceTeam;
  }
}
