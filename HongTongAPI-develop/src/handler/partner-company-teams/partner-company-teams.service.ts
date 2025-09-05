import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  TEAMS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyTeam } from './entities/partner-company-team.entity';
import { FindManyOptions, QueryRunner, Repository } from 'typeorm';
import { Team } from '../teams/entities/team.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { CreatePartnerCompanyTeamDto } from './dto/create-partner-company-team.dto';

@Injectable()
export class PartnerCompanyTeamsService {
  constructor(
    @Inject(PARTNER_COMPANY_TEAMS_REPOSITORY)
    private partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>,
    @Inject(TEAMS_REPOSITORY)
    private teamsRepository: Repository<Team>,
    @Inject(PARTNER_COMPANIES_REPOSITORY)
    private partnerCompaniesRepository: Repository<PartnerCompany>,
  ) {}

  async findRelation(
    teamUUID: string,
    partnerCompanyUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<{
    team: Team;
    partnerCompany: PartnerCompany;
  }> {
    let team: Team;
    let partnerCompany: PartnerCompany;
    if (queryRunner) {
      [team, partnerCompany] = await Promise.all([
        queryRunner.manager.findOne<Team>(Team, {
          where: {
            uuid: teamUUID,
          },
        }),
        queryRunner.manager.findOne<PartnerCompany>(PartnerCompany, {
          where: {
            uuid: partnerCompanyUUID,
          },
        }),
      ]);
    } else {
      [team, partnerCompany] = await Promise.all([
        this.teamsRepository.findOne({
          where: {
            uuid: teamUUID,
          },
        }),
        this.partnerCompaniesRepository.findOne({
          where: {
            uuid: partnerCompanyUUID,
          },
        }),
      ]);
    }
    if (!team) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} team.`,
      });
    }
    if (!partnerCompany) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
      });
    }
    return { team, partnerCompany };
  }

  async createPartnerCompanyTeam(
    params: CreatePartnerCompanyTeamDto,
    queryRunner?: QueryRunner,
  ) {
    const { team, partnerCompany } = await this.findRelation(
      params.teamUUID,
      params.partnerCompanyUUID,
      queryRunner,
    );
    if (queryRunner) {
      const partnerCompanyTeam = queryRunner.manager.create(PartnerCompanyTeam);
      partnerCompanyTeam.team = team;
      partnerCompanyTeam.partnerCompany = Promise.resolve(partnerCompany);
      await queryRunner.manager.save(PartnerCompanyTeam, partnerCompanyTeam);
      return partnerCompanyTeam;
    } else {
      const partnerCompanyTeam = this.partnerCompanyTeamsRepository.create();
      partnerCompanyTeam.team = team;
      partnerCompanyTeam.partnerCompany = Promise.resolve(partnerCompany);
      await partnerCompanyTeam.save();
      return partnerCompanyTeam;
    }
  }

  async getTeamCount(partnerCompanyUUID: string, queryRunner?: QueryRunner) {
    const findManyOptions: FindManyOptions<PartnerCompanyTeam> = {
      select: {
        uuid: true,
        partnerCompanyUUID: true,
        partnerCompany: true,
      },
      where: {
        partnerCompanyUUID,
      },
      withDeleted: false,
    };
    if (queryRunner) {
      return await queryRunner.manager.count(
        PartnerCompanyTeam,
        findManyOptions,
      );
    }
    return await this.partnerCompanyTeamsRepository.count(findManyOptions);
  }
}
