import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  TEAMS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { ContractorTeam } from './entities/contractor-team.entity';
import { FindManyOptions, QueryRunner, Repository } from 'typeorm';
import { Team } from '../teams/entities/team.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { CreateContractorTeamDto } from './dto/create-contractor-team.dto';

@Injectable()
export class ContractorTeamsService {
  constructor(
    @Inject(CONTRACTOR_TEAMS_REPOSITORY)
    private contractorTeamsRepository: Repository<ContractorTeam>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(CONTRACTORS_REPOSITORY)
    private contractorsRepository: Repository<Contractor>,
  ) {}

  async findRelation(
    teamUUID: string,
    contractorUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<{
    team: Team;
    contractor: Contractor;
  }> {
    let team: Team;
    let contractor: Contractor;
    if (queryRunner) {
      [team, contractor] = await Promise.all([
        queryRunner.manager.findOne<Team>(Team, {
          where: {
            uuid: teamUUID,
          },
        }),
        queryRunner.manager.findOne<Contractor>(Contractor, {
          where: {
            uuid: contractorUUID,
          },
        }),
      ]);
    } else {
      [team, contractor] = await Promise.all([
        this.teamsRepository.findOne({
          where: {
            uuid: teamUUID,
          },
        }),
        this.contractorsRepository.findOne({
          where: {
            uuid: contractorUUID,
          },
        }),
      ]);
    }
    if (!team) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} team.`,
      });
    }
    if (!contractor) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
      });
    }
    return { team, contractor };
  }

  async createContractorTeam(
    params: CreateContractorTeamDto,
    queryRunner?: QueryRunner,
  ) {
    const { team, contractor } = await this.findRelation(
      params.teamUUID,
      params.contractorUUID,
      queryRunner,
    );
    if (queryRunner) {
      const contractorTeam = queryRunner.manager.create(ContractorTeam);
      contractorTeam.team = team;
      contractorTeam.contractor = Promise.resolve(contractor);
      await queryRunner.manager.save(ContractorTeam, contractorTeam);
      return contractorTeam;
    } else {
      const contractorTeam = this.contractorTeamsRepository.create();
      contractorTeam.team = team;
      contractorTeam.contractor = Promise.resolve(contractor);
      await contractorTeam.save();
      return contractorTeam;
    }
  }

  async getTeamCount(contractorUUID: string, queryRunner?: QueryRunner) {
    const findManyOptions: FindManyOptions<ContractorTeam> = {
      select: {
        uuid: true,
        contractorUUID: true,
        contractor: true,
      },
      where: {
        contractorUUID,
      },
      withDeleted: false,
    };
    if (queryRunner) {
      return await queryRunner.manager.count(ContractorTeam, findManyOptions);
    }
    return await this.contractorTeamsRepository.count(findManyOptions);
  }
}
