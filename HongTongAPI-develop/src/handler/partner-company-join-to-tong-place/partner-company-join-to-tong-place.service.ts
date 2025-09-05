import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePartnerCompanyJoinToTongPlaceDto } from './dto/create-partner-company-join-to-tong-place.dto';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  In,
  Like,
  QueryRunner,
  Repository,
} from 'typeorm';
import {
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyJoinToTongPlace } from './entities/partner-company-join-to-tong-place.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceDefaultSelect } from '../tong-places/constants/tong-place.default-select';
import { PartnerCompanyDefaultSelect } from '../partner-companies/constants/partner-company.default-select';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import {
  FindPartnerCompanyJoinToTongPlaceDto,
  FindPartnerCompanyJoinToTongPlaceWithPageDto,
  findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuardDto,
} from './dto/find-partner-company-join-to-tong-place.dto';
import { PartnerCompanyJoinToTongPlaceForCheckPermissionSelect } from './constants/partner-company-join-to-tong-place.default-select';
import { GetPageNo, GetTakeNo } from '../../utils/PageNationUtils';
import { SearchPartnerCompaniesForCreateApproveLineDto } from '../approval-lines/dto/search-partner-companies.dto';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { FindOptionsRelations } from 'typeorm/find-options/FindOptionsRelations';

@Injectable()
export class PartnerCompanyJoinToTongPlacesService {
  constructor(
    @Inject(PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY)
    private partnerCompanyJoinToTongPlacesRepository: Repository<PartnerCompanyJoinToTongPlace>,
    @Inject(PARTNER_COMPANIES_REPOSITORY)
    private partnerCompaniesRepository: Repository<PartnerCompany>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlacesRepository: Repository<TongPlace>,
  ) {}

  async findPartnerCompanyAndTongPlace(
    params: CreatePartnerCompanyJoinToTongPlaceDto,
    queryRunner?: QueryRunner,
  ) {
    let partnerCompany;
    let tongPlace;
    if (queryRunner) {
      [partnerCompany, tongPlace] = await Promise.all([
        queryRunner.manager.findOne<PartnerCompany>(PartnerCompany, {
          select: PartnerCompanyDefaultSelect,
          where: {
            uuid: params.partnerCompanyUUID,
          },
        }),
        queryRunner.manager.findOne<TongPlace>(TongPlace, {
          select: TongPlaceDefaultSelect,
          where: {
            uuid: params.tongPlaceUUID,
          },
        }),
      ]);
    } else {
      [partnerCompany, tongPlace] = await Promise.all([
        this.partnerCompaniesRepository.findOne({
          select: PartnerCompanyDefaultSelect,
          where: {
            uuid: params.partnerCompanyUUID,
          },
        }),
        this.tongPlacesRepository.findOne({
          select: TongPlaceDefaultSelect,
          where: {
            uuid: params.tongPlaceUUID,
          },
        }),
      ]);
    }
    if (!partnerCompany) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
      });
    }
    if (!tongPlace) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
      });
    }
    return { partnerCompany, tongPlace };
  }

  async createPartnerCompanyJoinToTongPlace(
    params: CreatePartnerCompanyJoinToTongPlaceDto,
    queryRunner?: QueryRunner,
  ) {
    const { partnerCompany, tongPlace } =
      await this.findPartnerCompanyAndTongPlace(params, queryRunner);
    if (queryRunner) {
      const join = queryRunner.manager.create(PartnerCompanyJoinToTongPlace);
      join.partnerCompany = partnerCompany;
      join.tongPlace = tongPlace;
      await queryRunner.manager.save(PartnerCompanyJoinToTongPlace, join);
      return join;
    } else {
      const join = this.partnerCompanyJoinToTongPlacesRepository.create();
      join.partnerCompany = partnerCompany;
      join.tongPlace = tongPlace;
      await join.save();
      return join;
    }
  }

  async findPartnerCompanyJoinedTongPlace(
    params: FindPartnerCompanyJoinToTongPlaceDto,
    queryRunner?: QueryRunner,
  ) {
    const findOption: FindOneOptions<PartnerCompanyJoinToTongPlace> = {
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
      },
      relations: {
        tongPlace: true,
        partnerCompany: true,
      },
    };
    let join;
    if (queryRunner) {
      join = await queryRunner.manager.find<PartnerCompanyJoinToTongPlace>(
        PartnerCompanyJoinToTongPlace,
        findOption,
      );
    } else {
      join = await this.partnerCompanyJoinToTongPlacesRepository.find(
        findOption,
      );
    }
    const partnerCompany = join.map(
      (item: PartnerCompanyJoinToTongPlace) => item.partnerCompany,
    );
    return partnerCompany;
  }

  async countPartnerCompanyJoinedTongPlace(
    params: FindPartnerCompanyJoinToTongPlaceDto,
    queryRunner?: QueryRunner,
  ): Promise<number> {
    const whereCondition = {
      tongPlace: Equal(params.tongPlaceUUID),
    };
    if (queryRunner) {
      return await queryRunner.manager.count(PartnerCompanyJoinToTongPlace, {
        where: whereCondition,
      });
    }
    return await this.partnerCompanyJoinToTongPlacesRepository.count({
      where: whereCondition,
    });
  }

  async findRelatedPartnerCompanyJoinByTongPlaceUUID(
    params: FindPartnerCompanyJoinToTongPlaceDto,
    relations?: FindOptionsRelations<PartnerCompanyJoinToTongPlace>,
    queryRunner?: QueryRunner,
  ) {
    const findOption: FindOneOptions<PartnerCompanyJoinToTongPlace> = {
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
      },
      relations,
    };
    if (queryRunner) {
      const partnerCompanyJoinToTongPlaces =
        await queryRunner.manager.find<PartnerCompanyJoinToTongPlace>(
          PartnerCompanyJoinToTongPlace,
          findOption,
        );
      return partnerCompanyJoinToTongPlaces;
    }
    const partnerCompanyJoinToTongPlaces =
      await this.partnerCompanyJoinToTongPlacesRepository.find(findOption);
    return partnerCompanyJoinToTongPlaces;
  }

  async findPartnerCompanyJoinedTongPlaceNotRelations(
    params: FindPartnerCompanyJoinToTongPlaceWithPageDto,
    queryRunner?: QueryRunner,
  ) {
    const findOption: FindManyOptions<PartnerCompanyJoinToTongPlace> = {
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
      },
      skip: GetPageNo(params.page) * GetTakeNo(params.count),
      take: GetTakeNo(params.count),
    };
    if (queryRunner) {
      const partnerCompanyJoinToTongPlaces =
        await queryRunner.manager.find<PartnerCompanyJoinToTongPlace>(
          PartnerCompanyJoinToTongPlace,
          findOption,
        );
      return partnerCompanyJoinToTongPlaces;
    }
    const partnerCompanyJoinToTongPlaces =
      await this.partnerCompanyJoinToTongPlacesRepository.find(findOption);

    return partnerCompanyJoinToTongPlaces;
  }

  async findPartnerCompanyJoinedTongPlaceNotRelationCount(
    params: FindPartnerCompanyJoinToTongPlaceWithPageDto,
    queryRunner?: QueryRunner,
  ) {
    const findOption: FindManyOptions<PartnerCompanyJoinToTongPlace> = {
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
      },
    };
    if (queryRunner) {
      const [, count] =
        await queryRunner.manager.findAndCount<PartnerCompanyJoinToTongPlace>(
          PartnerCompanyJoinToTongPlace,
          findOption,
        );
      return count;
    }
    const [, count] =
      await this.partnerCompanyJoinToTongPlacesRepository.findAndCount(
        findOption,
      );

    return count;
  }

  async findPartnerCompanyJoinedTongPlaceWithDeleted(
    params: FindPartnerCompanyJoinToTongPlaceDto,
    queryRunner?: QueryRunner,
  ) {
    const findOption: FindOneOptions<PartnerCompanyJoinToTongPlace> = {
      withDeleted: true,
      where: {
        tongPlace: Equal(params.tongPlaceUUID),
      },
      relations: {
        tongPlace: true,
        partnerCompany: true,
      },
      order: {
        partnerCompany: { name: 'ASC' },
      },
    };
    let join;
    if (queryRunner) {
      join = await queryRunner.manager.find<PartnerCompanyJoinToTongPlace>(
        PartnerCompanyJoinToTongPlace,
        findOption,
      );
    } else {
      join = await this.partnerCompanyJoinToTongPlacesRepository.find(
        findOption,
      );
    }
    const partnerCompany = join.map(
      (item: PartnerCompanyJoinToTongPlace) => item.partnerCompany,
    );
    return partnerCompany;
  }

  async findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuard(
    params: findTongPlaceJoinedPartnerCompanyWhenNeedRoleCheckFromRoleCheckGuardDto,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyJoinToTongPlace> = {
      select: PartnerCompanyJoinToTongPlaceForCheckPermissionSelect,
      where: {
        tongPlace: In(params.tongPlaceUUIDList),
        partnerCompany: Equal(params.partnerCompanyUUID),
      },
    };
    const partnerCompanyJoinToTongPlaces =
      await this.partnerCompanyJoinToTongPlacesRepository.find(findManyOptions);
    return partnerCompanyJoinToTongPlaces;
  }

  async searchPartnerCompaniesForCreateApproveLineDto(
    paramsDto: SearchPartnerCompaniesForCreateApproveLineDto,
    queryRunner?: QueryRunner,
  ) {
    const { tongPlaceUUID, count, page, keyword } = paramsDto;
    const pageItemCount = count ? count : DEFAULT_PAGE_ITEM_COUNT;
    const findJoinOption: FindManyOptions<PartnerCompanyJoinToTongPlace> = {
      where: {
        tongPlace: Equal(tongPlaceUUID),
      },
    };
    const findPartnerCompanyOption: FindManyOptions<PartnerCompany> = {
      where: {
        name: Like(`%${keyword ? keyword : ''}%`),
      },
      skip: GetPageNo(page) * pageItemCount,
      take: pageItemCount,
      order: { name: 'ASC' },
    };
    if (queryRunner) {
      const allJoin = await queryRunner.manager.find(
        PartnerCompanyJoinToTongPlace,
        findJoinOption,
      );
      findPartnerCompanyOption.where['uuid'] = In(
        allJoin.map((join) => join.partnerCompany.toString()),
      );
      const [partnerCompanies, totalCount] =
        await queryRunner.manager.findAndCount(
          PartnerCompany,
          findPartnerCompanyOption,
        );
      return {
        partnerCompanies,
        totalCount,
      };
    }
    const allJoin = await this.partnerCompanyJoinToTongPlacesRepository.find(
      findJoinOption,
    );
    findPartnerCompanyOption.where['uuid'] = In(
      allJoin.map((join) => join.partnerCompany.toString()),
    );
    const [partnerCompanies, totalCount] =
      await this.partnerCompaniesRepository.findAndCount(
        findPartnerCompanyOption,
      );
    return {
      partnerCompanies,
      totalCount,
    };
  }

  async findJoinListFromTongPlaceUUIDList(
    tongPlaceUUIDList: Array<string>,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<PartnerCompanyJoinToTongPlace> = {
      where: {
        tongPlace: In(tongPlaceUUIDList),
      },
      withDeleted: false,
    };
    if (queryRunner) {
      return await queryRunner.manager.find(
        PartnerCompanyJoinToTongPlace,
        findManyOptions,
      );
    }
    return await this.partnerCompanyJoinToTongPlacesRepository.find(
      findManyOptions,
    );
  }
}
