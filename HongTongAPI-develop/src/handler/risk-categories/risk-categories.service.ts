import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  CONTRACTOR_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  CONTRACTOR_RISK_MAJOR_CATEGORY_REPOSITORY,
  CONTRACTOR_RISK_RISK_FACTOR_CATEGORY_REPOSITORY,
  CONTRACTOR_RISK_SUB_CATEGORY_REPOSITORY,
  DEFAULT_RISK_META_CATEGORY_TEMPLATES,
  RISK_META_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  RISK_META_MAJOR_CATEGORY_REPOSITORY,
  RISK_META_RISK_FACTOR_CATEGORY_REPOSITORY,
  RISK_META_SUB_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_MAJOR_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_RISK_FACTOR_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_SUB_CATEGORY_REPOSITORY,
} from '../../constants/ProvideConstants';
import { FindManyOptions, In, QueryRunner, Repository } from 'typeorm';
import { RiskMetaMajorCategory } from './entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from './entities/risk-meta-sub-category.entity';
import { ContractorRiskMajorCategory } from './entities/contractor-risk-major-category.entity';
import { ContractorRiskSubCategory } from './entities/contractor-risk-sub-category.entity';
import { ContractorRiskRiskFactorCategory } from './entities/contractor-risk-risk-factor-category.entity';
import { ContractorRiskCounterMeasureCategory } from './entities/contractor-risk-counter-measure-category.entity';
import { TongPlaceRiskMajorCategory } from './entities/tong-place-risk-major-category.entity';
import { TongPlaceRiskSubCategory } from './entities/tong-place-risk-sub-category.entity';
import { TongPlaceRiskRiskFactorCategory } from './entities/tong-place-risk-risk-factor-category.entity';
import { TongPlaceRiskCounterMeasureCategory } from './entities/tong-place-risk-counter-measure-category.entity';
import {
  CreateDefaultContractorRiskCategoryParamsDto,
  CreateDefaultRiskCategoryParamsBaseDto,
  CreateDefaultTongPlaceRiskCategoryParamsDto,
} from './dto/create-risk-category.dto';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { HongTongRiskMajorCategoryBaseEntity } from '../../base/riskCategoryBaseEntity';
import { RiskMetaRiskFactorCategory } from './entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from './entities/risk-meta-counter-measure-category.entity';
import { RiskCategoriesDefaultTemplatesProviderFactoryResultType } from './risk-categories-default-templates.provider';
import {
  GetRiskCategoryQueryDto,
  SearchContractorCategoryTypeParamsDto,
  SearchPartnerCompanyCategoryTypeParamsDto,
  SearchTongPlaceCategoryTypeParamsDto,
} from '../documents/dto/search-risk-category.dto';
import {
  SearchContractorMajorRiskBuilder,
  SearchTongPlaceMajorRiskBuilder,
} from '../documents/utils/search-contractor-major-risk-builder';
import {
  SearchContractorRiskFactorBuilder,
  SearchPartnerCompanyRiskFactorBuilder,
  SearchTongPlaceRiskFactorBuilder,
} from '../documents/utils/search-contractor-risk-factor-builder';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { GetPageNo } from '../../utils/PageNationUtils';
import {
  CreateContractorRiskMajorCategoryDto,
  CreateContractorRiskSubCategoryDto,
  CreatePartnerCompanyRiskMajorCategoryDto,
  CreateTongPlaceRiskMajorCategoryDto,
  CreateTongPlaceRiskSubCategoryDto,
} from '../documents/dto/create-risk-category.dto';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import {
  DeleteContractorRiskMajorCategoryDto,
  DeleteContractorRiskSubCategoryDto,
  DeletePartnerCompanyRiskMajorCategoryDto,
  DeletePartnerCompanyRiskSubCategoryDto,
  DeleteTongPlaceRiskMajorCategoryDto,
  DeleteTongPlaceRiskSubCategoryDto,
} from '../documents/dto/delete-risk-category.dto';
import {
  ContractorRiskMetaMajorCategoryForDeleteRelationSelect,
  ContractorRiskMetaSubCategoryForDeleteRelationSelect,
} from './constants/contractor-risk-categories.relation-select';
import {
  TongPlaceRiskMetaMajorCategoryForDeleteRelationSelect,
  TongPlaceRiskMetaSubCategoryForDeleteRelationSelect,
} from './constants/tong-place-risk-categories.relation-select';
import { RiskMajorCategoryRecordType } from '../../types/dto/document/construction-type';
import { isString, map } from 'lodash';

@Injectable()
export class RiskCategoriesService {
  constructor(
    @Inject(DEFAULT_RISK_META_CATEGORY_TEMPLATES)
    private readonly defaultRiskMetaCategoryTemplates: RiskCategoriesDefaultTemplatesProviderFactoryResultType,
    @Inject(RISK_META_MAJOR_CATEGORY_REPOSITORY)
    private readonly riskMetaMajorCategoriesRepository: Repository<RiskMetaMajorCategory>,
    @Inject(RISK_META_SUB_CATEGORY_REPOSITORY)
    private readonly riskMetaSubCategoriesRepository: Repository<RiskMetaSubCategory>,
    @Inject(RISK_META_RISK_FACTOR_CATEGORY_REPOSITORY)
    private readonly riskMetaRiskFactorCategoriesRepository: Repository<RiskMetaMajorCategory>,
    @Inject(RISK_META_COUNTER_MEASURE_CATEGORY_REPOSITORY)
    private readonly riskMetaCounterMeasureCategoriesRepository: Repository<RiskMetaMajorCategory>,
    @Inject(CONTRACTOR_RISK_MAJOR_CATEGORY_REPOSITORY)
    private readonly contractorRiskMajorCategoriesRepository: Repository<ContractorRiskMajorCategory>,
    @Inject(CONTRACTOR_RISK_SUB_CATEGORY_REPOSITORY)
    private readonly contractorRiskSubCategoriesRepository: Repository<ContractorRiskSubCategory>,
    @Inject(CONTRACTOR_RISK_RISK_FACTOR_CATEGORY_REPOSITORY)
    private readonly contractorRiskRiskFactorCategoriesRepository: Repository<ContractorRiskRiskFactorCategory>,
    @Inject(CONTRACTOR_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY)
    private readonly contractorRiskCounterMeasureCategoriesRepository: Repository<ContractorRiskCounterMeasureCategory>,
    @Inject(TONG_PLACE_RISK_MAJOR_CATEGORY_REPOSITORY)
    private readonly tongPlaceRiskMajorCategoriesRepository: Repository<TongPlaceRiskMajorCategory>,
    @Inject(TONG_PLACE_RISK_SUB_CATEGORY_REPOSITORY)
    private readonly tongPlaceRiskSubCategoriesRepository: Repository<TongPlaceRiskSubCategory>,
    @Inject(TONG_PLACE_RISK_RISK_FACTOR_CATEGORY_REPOSITORY)
    private readonly tongPlaceRiskRiskFactorCategoriesRepository: Repository<TongPlaceRiskRiskFactorCategory>,
    @Inject(TONG_PLACE_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY)
    private readonly tongPlaceRiskCounterMeasureCategoriesRepository: Repository<TongPlaceRiskCounterMeasureCategory>,
  ) {}

  async saveDefaultAllRiskCategories(
    params: CreateDefaultRiskCategoryParamsBaseDto,
    queryRunner?: QueryRunner,
  ) {
    if (params instanceof CreateDefaultContractorRiskCategoryParamsDto) {
      return await this.saveDefaultContractorRiskMajorCategories(
        params,
        queryRunner,
      );
    } else if (params instanceof CreateDefaultTongPlaceRiskCategoryParamsDto) {
      return await this.saveDefaultTongPlaceRiskMajorCategories(
        params,
        queryRunner,
      );
    }
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} invalid parameter provided to saveDefaultContractorAllRiskCategories`,
    });
  }

  async saveDefaultContractorRiskMajorCategories(
    params: CreateDefaultContractorRiskCategoryParamsDto,
    queryRunner?: QueryRunner,
  ): Promise<ContractorRiskMajorCategory[]> {
    if (queryRunner) {
      const riskMajorCategoryEntities = this.defaultRiskMetaCategoryTemplates
        .get()
        .map((riskMetaMajorCategory) =>
          queryRunner.manager.create(ContractorRiskMajorCategory, {
            text: riskMetaMajorCategory.text,
            default: riskMetaMajorCategory.default,
            contractorUUID: params.contractorUUID,
          }),
        );
      const riskMajorCategories = await queryRunner.manager.save(
        ContractorRiskMajorCategory,
        riskMajorCategoryEntities,
      );
      await Promise.all(
        riskMajorCategories.map((riskMajorCategory, index) =>
          this.saveDefaultContractorRiskSubCategories(
            riskMajorCategory,
            this.defaultRiskMetaCategoryTemplates.get()[index].subCategories,
            queryRunner,
          ),
        ),
      );
      return riskMajorCategories;
    }
    const riskMajorCategoryEntities = this.defaultRiskMetaCategoryTemplates
      .get()
      .map((riskMetaMajorCategory) =>
        this.contractorRiskMajorCategoriesRepository.create({
          text: riskMetaMajorCategory.text,
          default: riskMetaMajorCategory.default,
          contractorUUID: params.contractorUUID,
        }),
      );
    const riskMajorCategories =
      await this.contractorRiskMajorCategoriesRepository.save(
        riskMajorCategoryEntities,
      );
    await Promise.all(
      riskMajorCategories.map((riskMajorCategory, index) =>
        this.saveDefaultContractorRiskSubCategories(
          riskMajorCategory,
          this.defaultRiskMetaCategoryTemplates.get()[index].subCategories,
          queryRunner,
        ),
      ),
    );
    return riskMajorCategories;
  }

  async saveDefaultContractorRiskSubCategories(
    majorCategory: HongTongRiskMajorCategoryBaseEntity,
    metaSubCategories: RiskMetaSubCategory[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const subCategoryEntities = metaSubCategories.map((metaSubCategory) =>
        queryRunner.manager.create(ContractorRiskSubCategory, {
          text: metaSubCategory.text,
          majorCategory: majorCategory,
          default: metaSubCategory.default,
        }),
      );
      const subCategories = await queryRunner.manager.save(
        ContractorRiskSubCategory,
        subCategoryEntities,
      );
      await Promise.all(
        subCategories.map((subCategory, index) =>
          this.saveDefaultContractorRiskRiskFactorCategories(
            subCategory,
            metaSubCategories[index].riskFactors,
            queryRunner,
          ),
        ),
      );
      return subCategories;
    }
    const subCategoryEntities = metaSubCategories.map((metaSubCategory) =>
      this.contractorRiskSubCategoriesRepository.create({
        text: metaSubCategory.text,
        majorCategory: majorCategory,
        default: metaSubCategory.default,
      }),
    );
    const subCategories = await this.contractorRiskSubCategoriesRepository.save(
      subCategoryEntities,
    );
    await Promise.all(
      subCategories.map((subCategory, index) =>
        this.saveDefaultContractorRiskRiskFactorCategories(
          subCategory,
          metaSubCategories[index].riskFactors,
          queryRunner,
        ),
      ),
    );
    return subCategories;
  }

  async saveDefaultContractorRiskRiskFactorCategories(
    subCategory: ContractorRiskSubCategory,
    metaRiskFactors: RiskMetaRiskFactorCategory[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const riskFactorCategoryEntities = metaRiskFactors.map(
        (metaRiskFactorCategory) =>
          queryRunner.manager.create(ContractorRiskRiskFactorCategory, {
            text: metaRiskFactorCategory.text,
            subCategory: subCategory,
            default: metaRiskFactorCategory.default,
          }),
      );
      const riskFactorCategories = await queryRunner.manager.save(
        ContractorRiskRiskFactorCategory,
        riskFactorCategoryEntities,
      );
      await Promise.all(
        riskFactorCategories.map((riskFactorCategory, index) =>
          this.saveDefaultContractorRiskCounterMeasureCategories(
            riskFactorCategory,
            metaRiskFactors[index].counterMeasures,
            queryRunner,
          ),
        ),
      );
      return riskFactorCategories;
    }
    const riskFactorCategoryEntities = metaRiskFactors.map(
      (metaRiskFactorCategory) =>
        this.contractorRiskRiskFactorCategoriesRepository.create({
          text: metaRiskFactorCategory.text,
          subCategory: subCategory,
          default: metaRiskFactorCategory.default,
        }),
    );
    const riskFactorCategories =
      await this.contractorRiskRiskFactorCategoriesRepository.save(
        riskFactorCategoryEntities,
      );
    await Promise.all(
      riskFactorCategories.map((riskFactorCategory, index) =>
        this.saveDefaultContractorRiskCounterMeasureCategories(
          riskFactorCategory,
          metaRiskFactors[index].counterMeasures,
          queryRunner,
        ),
      ),
    );
    return riskFactorCategories;
  }

  async saveDefaultContractorRiskCounterMeasureCategories(
    riskFactorCategory: ContractorRiskRiskFactorCategory,
    metaRiskCounterMeasureCategories: RiskMetaCounterMeasureCategory[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const riskCounterMeasureEntities = metaRiskCounterMeasureCategories.map(
        (metaRiskCounterMeasureCategory) =>
          queryRunner.manager.create(ContractorRiskCounterMeasureCategory, {
            text: metaRiskCounterMeasureCategory.text,
            riskFactor: riskFactorCategory,
            default: metaRiskCounterMeasureCategory.default,
          }),
      );
      return await queryRunner.manager.save(
        ContractorRiskCounterMeasureCategory,
        riskCounterMeasureEntities,
      );
    }
    const riskCounterMeasureEntities = metaRiskCounterMeasureCategories.map(
      (metaRiskCounterMeasureCategory) =>
        this.contractorRiskCounterMeasureCategoriesRepository.create({
          text: metaRiskCounterMeasureCategory.text,
          riskFactor: riskFactorCategory,
          default: metaRiskCounterMeasureCategory.default,
        }),
    );
    return await this.contractorRiskCounterMeasureCategoriesRepository.save(
      riskCounterMeasureEntities,
    );
  }

  async saveDefaultTongPlaceRiskMajorCategories(
    params: CreateDefaultTongPlaceRiskCategoryParamsDto,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceRiskMajorCategory[]> {
    if (queryRunner) {
      const riskMajorCategoryEntities = this.defaultRiskMetaCategoryTemplates
        .get()
        .map((riskMetaMajorCategory) =>
          queryRunner.manager.create(TongPlaceRiskMajorCategory, {
            text: riskMetaMajorCategory.text,
            default: riskMetaMajorCategory.default,
            tongPlaceUUID: params.tongPlaceUUID,
          }),
        );
      const riskMajorCategories = await queryRunner.manager.save(
        TongPlaceRiskMajorCategory,
        riskMajorCategoryEntities,
      );
      await Promise.all(
        riskMajorCategories.map((riskMajorCategory, index) =>
          this.saveDefaultTongPlaceRiskSubCategories(
            riskMajorCategory,
            this.defaultRiskMetaCategoryTemplates.get()[index].subCategories,
            queryRunner,
          ),
        ),
      );
      return riskMajorCategories;
    }
    const riskMajorCategoryEntities = this.defaultRiskMetaCategoryTemplates
      .get()
      .map((riskMetaMajorCategory) =>
        this.tongPlaceRiskMajorCategoriesRepository.create({
          text: riskMetaMajorCategory.text,
          default: riskMetaMajorCategory.default,
          tongPlaceUUID: params.tongPlaceUUID,
        }),
      );
    const riskMajorCategories =
      await this.tongPlaceRiskMajorCategoriesRepository.save(
        riskMajorCategoryEntities,
      );
    await Promise.all(
      riskMajorCategories.map((riskMajorCategory, index) =>
        this.saveDefaultTongPlaceRiskSubCategories(
          riskMajorCategory,
          this.defaultRiskMetaCategoryTemplates.get()[index].subCategories,
          queryRunner,
        ),
      ),
    );
    return riskMajorCategories;
  }

  async saveDefaultTongPlaceRiskSubCategories(
    majorCategory: TongPlaceRiskMajorCategory,
    metaSubCategories: RiskMetaSubCategory[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const subCategoryEntities = metaSubCategories.map((metaSubCategory) =>
        queryRunner.manager.create(TongPlaceRiskSubCategory, {
          text: metaSubCategory.text,
          majorCategory: majorCategory,
          default: metaSubCategory.default,
        }),
      );
      const subCategories = await queryRunner.manager.save(
        TongPlaceRiskSubCategory,
        subCategoryEntities,
      );
      await Promise.all(
        subCategories.map((subCategory, index) =>
          this.saveDefaultTongPlaceRiskRiskFactorCategories(
            subCategory,
            metaSubCategories[index].riskFactors,
            queryRunner,
          ),
        ),
      );
      return subCategories;
    }
    const subCategoryEntities = metaSubCategories.map((metaSubCategory) =>
      this.tongPlaceRiskSubCategoriesRepository.create({
        text: metaSubCategory.text,
        majorCategory: majorCategory,
        default: metaSubCategory.default,
      }),
    );
    const subCategories = await this.tongPlaceRiskSubCategoriesRepository.save(
      subCategoryEntities,
    );
    await Promise.all(
      subCategories.map((subCategory, index) =>
        this.saveDefaultTongPlaceRiskRiskFactorCategories(
          subCategory,
          metaSubCategories[index].riskFactors,
          queryRunner,
        ),
      ),
    );
    return subCategories;
  }

  async saveDefaultTongPlaceRiskRiskFactorCategories(
    subCategory: TongPlaceRiskSubCategory,
    metaRiskFactors: RiskMetaRiskFactorCategory[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const riskFactorCategoryEntities = metaRiskFactors.map(
        (metaRiskFactorCategory) =>
          queryRunner.manager.create(TongPlaceRiskRiskFactorCategory, {
            text: metaRiskFactorCategory.text,
            subCategory: subCategory,
            default: metaRiskFactorCategory.default,
          }),
      );
      const riskFactorCategories = await queryRunner.manager.save(
        TongPlaceRiskRiskFactorCategory,
        riskFactorCategoryEntities,
      );
      await Promise.all(
        riskFactorCategories.map((riskFactorCategory, index) =>
          this.saveDefaultTongPlaceRiskCounterMeasureCategories(
            riskFactorCategory,
            metaRiskFactors[index].counterMeasures,
            queryRunner,
          ),
        ),
      );
      return riskFactorCategories;
    }
    const riskFactorCategoryEntities = metaRiskFactors.map(
      (metaRiskFactorCategory) =>
        this.tongPlaceRiskRiskFactorCategoriesRepository.create({
          text: metaRiskFactorCategory.text,
          subCategory: subCategory,
          default: metaRiskFactorCategory.default,
        }),
    );
    const riskFactorCategories =
      await this.tongPlaceRiskRiskFactorCategoriesRepository.save(
        riskFactorCategoryEntities,
      );
    await Promise.all(
      riskFactorCategories.map((riskFactorCategory, index) =>
        this.saveDefaultTongPlaceRiskCounterMeasureCategories(
          riskFactorCategory,
          metaRiskFactors[index].counterMeasures,
          queryRunner,
        ),
      ),
    );
    return riskFactorCategories;
  }

  async saveDefaultTongPlaceRiskCounterMeasureCategories(
    riskFactorCategory: TongPlaceRiskRiskFactorCategory,
    metaRiskCounterMeasureCategories: RiskMetaCounterMeasureCategory[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const riskCounterMeasureEntities = metaRiskCounterMeasureCategories.map(
        (metaRiskCounterMeasureCategory) =>
          queryRunner.manager.create(TongPlaceRiskCounterMeasureCategory, {
            text: metaRiskCounterMeasureCategory.text,
            riskFactor: riskFactorCategory,
            default: metaRiskCounterMeasureCategory.default,
          }),
      );
      return await queryRunner.manager.save(
        TongPlaceRiskCounterMeasureCategory,
        riskCounterMeasureEntities,
      );
    }
    const riskCounterMeasureEntities = metaRiskCounterMeasureCategories.map(
      (metaRiskCounterMeasureCategory) =>
        this.tongPlaceRiskCounterMeasureCategoriesRepository.create({
          text: metaRiskCounterMeasureCategory.text,
          riskFactor: riskFactorCategory,
          default: metaRiskCounterMeasureCategory.default,
        }),
    );
    return await this.tongPlaceRiskCounterMeasureCategoriesRepository.save(
      riskCounterMeasureEntities,
    );
  }

  async searchContractorMajorCategories(
    params: SearchContractorCategoryTypeParamsDto,
    query: GetRiskCategoryQueryDto,
    queryRunner?: QueryRunner,
  ) {
    const builder = new SearchContractorMajorRiskBuilder();
    builder.setContractorCondition(params.contractorUUID);
    if (query.keyword) builder.setKeywordFilterCondition(query.keyword);
    const findManyOptions: FindManyOptions<ContractorRiskMajorCategory> = {
      where: builder.build(),
      relations: {
        subCategories: true,
      },
    };
    if (queryRunner) {
      // const [majorCategories, totalCount] =
      //   await queryRunner.manager.findAndCount(
      //     ContractorRiskMajorCategory,
      //     findManyOptions,
      //   );
      const majorCategories = await queryRunner.manager.find(
        ContractorRiskMajorCategory,
        findManyOptions,
      );
      return { majorCategories };
    }
    // const [majorCategories, totalCount] =
    //   await this.contractorRiskMajorCategoriesRepository.findAndCount(
    //     findManyOptions,
    //   );
    const majorCategories =
      await this.contractorRiskMajorCategoriesRepository.find(findManyOptions);
    return { majorCategories };
  }

  async searchPartnerCompanyMajorCategories(
    params: SearchPartnerCompanyCategoryTypeParamsDto,
    query: GetRiskCategoryQueryDto,
    queryRunner?: QueryRunner,
  ) {
    if (query.contractorUUID) {
      const contractorCategoryTypeParamsDto =
        new SearchContractorCategoryTypeParamsDto({
          contractorUUID: query.contractorUUID,
        });
      return await this.searchContractorMajorCategories(
        contractorCategoryTypeParamsDto,
        query,
        queryRunner,
      );
    }
    const builder = new SearchTongPlaceMajorRiskBuilder();
    builder.setTongPlaceCondition(params.tongPlaceUUID);
    if (query.keyword) builder.setKeywordFilterCondition(query.keyword);
    const findManyOptions: FindManyOptions<TongPlaceRiskMajorCategory> = {
      where: builder.build(),
      relations: {
        subCategories: true,
      },
    };
    if (queryRunner) {
      // const [majorCategories, totalCount] =
      //   await queryRunner.manager.findAndCount(
      //     TongPlaceRiskMajorCategory,
      //     findManyOptions,
      //   );
      // return { majorCategories, totalCount };
      const majorCategories = await queryRunner.manager.find(
        TongPlaceRiskMajorCategory,
        findManyOptions,
      );
      return { majorCategories };
    }
    // const [majorCategories, totalCount] =
    //   await this.tongPlaceRiskMajorCategoriesRepository.findAndCount(
    //     findManyOptions,
    //   );
    const majorCategories =
      await this.tongPlaceRiskMajorCategoriesRepository.find(findManyOptions);
    return { majorCategories };
  }

  async searchTongPlaceMajorCategories(
    params: SearchTongPlaceCategoryTypeParamsDto,
    query: GetRiskCategoryQueryDto,
    queryRunner?: QueryRunner,
  ) {
    const builder = new SearchTongPlaceRiskFactorBuilder();
    builder.setTongPlaceCondition(params.tongPlaceUUID);
    if (query.keyword) builder.setKeywordFilterCondition(query.keyword);
    const findManyOptions: FindManyOptions<TongPlaceRiskMajorCategory> = {
      where: builder.build(),
      relations: {
        subCategories: true,
      },
    };
    if (queryRunner) {
      // const [majorCategories, totalCount] =
      //   await queryRunner.manager.findAndCount(
      //     TongPlaceRiskMajorCategory,
      //     findManyOptions,
      //   );
      // return { majorCategories, totalCount };
      const majorCategories = await queryRunner.manager.find(
        TongPlaceRiskMajorCategory,
        findManyOptions,
      );
      return { majorCategories };
    }
    // const [majorCategories, totalCount] =
    //   await this.tongPlaceRiskMajorCategoriesRepository.findAndCount(
    //     findManyOptions,
    //   );
    // return { majorCategories, totalCount };
    const majorCategories =
      await this.tongPlaceRiskMajorCategoriesRepository.find(findManyOptions);
    return { majorCategories };
  }

  async searchContractorRiskFactorCategories(
    params: SearchContractorCategoryTypeParamsDto,
    query: GetRiskCategoryQueryDto,
    queryRunner?: QueryRunner,
  ) {
    if (!query.subCategoryUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} required subCategoryUUID`,
      });
    const builder = new SearchContractorRiskFactorBuilder();
    builder.setSubCategoryCondition(query.subCategoryUUID);
    if (query.keyword) builder.setKeywordFilterCondition(query.keyword);
    const findManyOptions: FindManyOptions<ContractorRiskRiskFactorCategory> = {
      where: builder.build(),
      relations: {
        counterMeasures: true,
      },
    };
    const itemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(query.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const [riskFactors, totalCount] = await queryRunner.manager.findAndCount(
        ContractorRiskRiskFactorCategory,
        findManyOptions,
      );
      return { riskFactors, totalCount };
    }
    const [riskFactors, totalCount] =
      await this.contractorRiskRiskFactorCategoriesRepository.findAndCount(
        findManyOptions,
      );
    return { riskFactors, totalCount };
  }

  async searchPartnerCompanyRiskFactorCategories(
    params: SearchPartnerCompanyCategoryTypeParamsDto,
    query: GetRiskCategoryQueryDto,
    queryRunner?: QueryRunner,
  ) {
    if (!query.subCategoryUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} required subCategoryUUID`,
      });
    if (query.contractorUUID) {
      const contractorCategoryTypeParamsDto =
        new SearchContractorCategoryTypeParamsDto({
          contractorUUID: query.contractorUUID,
        });
      return await this.searchContractorRiskFactorCategories(
        contractorCategoryTypeParamsDto,
        query,
        queryRunner,
      );
    }
    const builder = new SearchPartnerCompanyRiskFactorBuilder();
    builder.setSubCategoryCondition(query.subCategoryUUID);
    if (query.keyword) builder.setKeywordFilterCondition(query.keyword);
    const findManyOptions: FindManyOptions<TongPlaceRiskRiskFactorCategory> = {
      where: builder.build(),
      relations: {
        counterMeasures: true,
      },
    };
    const itemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(query.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const [riskFactors, totalCount] = await queryRunner.manager.findAndCount(
        TongPlaceRiskRiskFactorCategory,
        findManyOptions,
      );
      return { riskFactors, totalCount };
    }
    const [riskFactors, totalCount] =
      await this.tongPlaceRiskRiskFactorCategoriesRepository.findAndCount(
        findManyOptions,
      );
    return { riskFactors, totalCount };
  }

  async searchTongPlaceRiskFactorCategories(
    params: SearchTongPlaceCategoryTypeParamsDto,
    query: GetRiskCategoryQueryDto,
    queryRunner?: QueryRunner,
  ) {
    if (!query.subCategoryUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} required subCategoryUUID`,
      });
    const builder = new SearchTongPlaceRiskFactorBuilder();
    builder.setSubCategoryCondition(query.subCategoryUUID);
    if (query.keyword) builder.setKeywordFilterCondition(query.keyword);
    const findManyOptions: FindManyOptions<TongPlaceRiskRiskFactorCategory> = {
      where: builder.build(),
      relations: {
        counterMeasures: true,
      },
    };
    const itemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    findManyOptions.skip = GetPageNo(query.page) * itemCount;
    findManyOptions.take = itemCount;
    if (queryRunner) {
      const [riskFactors, totalCount] = await queryRunner.manager.findAndCount(
        TongPlaceRiskRiskFactorCategory,
        findManyOptions,
      );
      return { riskFactors, totalCount };
    }
    const [riskFactors, totalCount] =
      await this.tongPlaceRiskRiskFactorCategoriesRepository.findAndCount(
        findManyOptions,
      );
    return { riskFactors, totalCount };
  }

  async saveContractorRiskMajorCategory(
    params: CreateContractorRiskMajorCategoryDto,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const majorCategoryEntity = queryRunner.manager.create(
        ContractorRiskMajorCategory,
        params,
      );
      const majorCategory = await queryRunner.manager.save(
        ContractorRiskMajorCategory,
        majorCategoryEntity,
      );
      return { majorCategory };
    }
    const majorCategoryEntity =
      this.contractorRiskMajorCategoriesRepository.create(params);
    const majorCategory =
      await this.contractorRiskMajorCategoriesRepository.save(
        majorCategoryEntity,
      );
    return { majorCategory };
  }

  async deleteContractorRiskMajorCategory(
    params: DeleteContractorRiskMajorCategoryDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<ContractorRiskMajorCategory> = {
      select: ContractorRiskMetaMajorCategoryForDeleteRelationSelect,
      where: {
        contractorUUID: params.contractorUUID,
        uuid: params.majorCategoryUUID,
      },
      relations: {
        subCategories: {
          riskFactors: {
            counterMeasures: true,
          },
        },
      },
    };
    const deleteRiskSubCategoriesCriteria = {
      majorCategoryUUID: params.majorCategoryUUID,
    };
    if (queryRunner) {
      const targetMajorCategory = await queryRunner.manager.findOne(
        ContractorRiskMajorCategory,
        findOneOptions,
      );
      if (!targetMajorCategory)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
        });
      if (targetMajorCategory.default)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid. Default Item Can't remove`,
        });
      const targetRiskFactorCategoryUUIDList =
        this.getTargetRiskFactorCategoryUUIDList(targetMajorCategory);
      const targetCounterMeasureCategoryUUIDList =
        this.getTargetCounterMeasureCategoryUUIDList(targetMajorCategory);
      const [majorCategory] = await Promise.all([
        queryRunner.manager.softRemove(
          ContractorRiskMajorCategory,
          targetMajorCategory,
        ),
        queryRunner.manager.softDelete(
          ContractorRiskSubCategory,
          deleteRiskSubCategoriesCriteria,
        ),
        queryRunner.manager.softDelete(ContractorRiskRiskFactorCategory, {
          uuid: In(targetRiskFactorCategoryUUIDList),
        }),
        queryRunner.manager.softDelete(ContractorRiskCounterMeasureCategory, {
          uuid: In(targetCounterMeasureCategoryUUIDList),
        }),
      ]);
      return { majorCategory };
    }
    const targetMajorCategory =
      await this.contractorRiskMajorCategoriesRepository.findOne(
        findOneOptions,
      );
    if (!targetMajorCategory)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
      });
    if (targetMajorCategory.default)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid. Default Item Can't remove`,
      });
    const targetRiskFactorCategoryUUIDList =
      this.getTargetRiskFactorCategoryUUIDList(targetMajorCategory);
    const targetCounterMeasureCategoryUUIDList =
      this.getTargetCounterMeasureCategoryUUIDList(targetMajorCategory);
    const [majorCategory] = await Promise.all([
      this.contractorRiskMajorCategoriesRepository.softRemove(
        targetMajorCategory,
      ),
      this.contractorRiskSubCategoriesRepository.softDelete(
        deleteRiskSubCategoriesCriteria,
      ),
      this.contractorRiskRiskFactorCategoriesRepository.softDelete({
        uuid: In(targetRiskFactorCategoryUUIDList),
      }),
      this.contractorRiskCounterMeasureCategoriesRepository.softDelete({
        uuid: In(targetCounterMeasureCategoryUUIDList),
      }),
    ]);
    return { majorCategory };
  }

  async deleteContractorRiskSubCategory(
    params: DeleteContractorRiskSubCategoryDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<ContractorRiskSubCategory> = {
      select: ContractorRiskMetaSubCategoryForDeleteRelationSelect,
      where: {
        majorCategoryUUID: params.majorCategoryUUID,
        uuid: params.subCategoryUUID,
      },
      relations: {
        riskFactors: {
          counterMeasures: true,
        },
      },
    };
    const deleteRiskRiskFactorCategoriesCriteria = {
      subCategoryUUID: params.subCategoryUUID,
    };
    if (queryRunner) {
      const targetSubCategory = await queryRunner.manager.findOne(
        ContractorRiskSubCategory,
        findOneOptions,
      );
      if (!targetSubCategory)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sub category uuid`,
        });
      if (targetSubCategory.default)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sub category uuid. Default Item Can't remove`,
        });
      const targetCounterMeasureCategoryUUIDList =
        this.getTargetCounterMeasureCategoryUUIDListFromSubCategory(
          targetSubCategory,
        );
      const [subCategory] = await Promise.all([
        queryRunner.manager.softRemove(
          ContractorRiskSubCategory,
          targetSubCategory,
        ),
        queryRunner.manager.softDelete(
          ContractorRiskRiskFactorCategory,
          deleteRiskRiskFactorCategoriesCriteria,
        ),
        queryRunner.manager.softDelete(ContractorRiskCounterMeasureCategory, {
          uuid: In(targetCounterMeasureCategoryUUIDList),
        }),
      ]);
      return { subCategory };
    }
    const targetSubCategory =
      await this.contractorRiskSubCategoriesRepository.findOne(findOneOptions);
    if (!targetSubCategory)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sub category uuid`,
      });
    if (targetSubCategory.default)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sub category uuid. Default Item Can't remove`,
      });
    const targetCounterMeasureCategoryUUIDList =
      this.getTargetCounterMeasureCategoryUUIDListFromSubCategory(
        targetSubCategory,
      );
    const [subCategory] = await Promise.all([
      this.contractorRiskSubCategoriesRepository.softRemove(targetSubCategory),
      this.contractorRiskRiskFactorCategoriesRepository.softDelete(
        deleteRiskRiskFactorCategoriesCriteria,
      ),
      this.contractorRiskCounterMeasureCategoriesRepository.softDelete({
        uuid: In(targetCounterMeasureCategoryUUIDList),
      }),
    ]);
    return { subCategory };
  }

  async deletePartnerCompanyRiskMajorCategory(
    params: DeletePartnerCompanyRiskMajorCategoryDto,
    queryRunner?: QueryRunner,
  ) {
    const transformedParams = new DeleteTongPlaceRiskMajorCategoryDto({
      tongPlaceUUID: params.tongPlaceUUID,
      majorCategoryUUID: params.majorCategoryUUID,
    });
    return await this.deleteTongPlaceRiskMajorCategory(
      transformedParams,
      queryRunner,
    );
  }

  async deletePartnerCompanyRiskSubCategory(
    params: DeletePartnerCompanyRiskSubCategoryDto,
    queryRunner?: QueryRunner,
  ) {
    const transformedParams = new DeleteTongPlaceRiskSubCategoryDto({
      tongPlaceUUID: params.tongPlaceUUID,
      majorCategoryUUID: params.majorCategoryUUID,
      subCategoryUUID: params.subCategoryUUID,
    });
    return await this.deleteTongPlaceRiskSubCategory(
      transformedParams,
      queryRunner,
    );
  }

  async deleteTongPlaceRiskMajorCategory(
    params: DeleteTongPlaceRiskMajorCategoryDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<TongPlaceRiskMajorCategory> = {
      select: TongPlaceRiskMetaMajorCategoryForDeleteRelationSelect,
      where: {
        tongPlaceUUID: params.tongPlaceUUID,
        uuid: params.majorCategoryUUID,
      },
      relations: {
        subCategories: {
          riskFactors: {
            counterMeasures: true,
          },
        },
      },
    };
    const deleteRiskSubCategoriesCriteria = {
      majorCategoryUUID: params.majorCategoryUUID,
    };
    if (queryRunner) {
      const targetMajorCategory = await queryRunner.manager.findOne(
        TongPlaceRiskMajorCategory,
        findOneOptions,
      );
      if (!targetMajorCategory)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
        });
      if (targetMajorCategory.default)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid. Default Item Can't remove`,
        });
      const targetRiskFactorCategoryUUIDList =
        this.getTargetRiskFactorCategoryUUIDList(targetMajorCategory);
      const targetCounterMeasureCategoryUUIDList =
        this.getTargetCounterMeasureCategoryUUIDList(targetMajorCategory);
      const [majorCategory] = await Promise.all([
        queryRunner.manager.softRemove(
          TongPlaceRiskMajorCategory,
          targetMajorCategory,
        ),
        queryRunner.manager.softDelete(
          TongPlaceRiskSubCategory,
          deleteRiskSubCategoriesCriteria,
        ),
        queryRunner.manager.softDelete(TongPlaceRiskRiskFactorCategory, {
          uuid: In(targetRiskFactorCategoryUUIDList),
        }),
        queryRunner.manager.softDelete(TongPlaceRiskCounterMeasureCategory, {
          uuid: In(targetCounterMeasureCategoryUUIDList),
        }),
      ]);
      return { majorCategory };
    }
    const targetMajorCategory =
      await this.tongPlaceRiskMajorCategoriesRepository.findOne(findOneOptions);
    if (!targetMajorCategory)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
      });
    if (targetMajorCategory.default)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid. Default Item Can't remove`,
      });
    const targetRiskFactorCategoryUUIDList =
      this.getTargetRiskFactorCategoryUUIDList(targetMajorCategory);
    const targetCounterMeasureCategoryUUIDList =
      this.getTargetCounterMeasureCategoryUUIDList(targetMajorCategory);
    const [majorCategory] = await Promise.all([
      this.tongPlaceRiskMajorCategoriesRepository.softRemove(
        targetMajorCategory,
      ),
      this.tongPlaceRiskSubCategoriesRepository.softDelete(
        deleteRiskSubCategoriesCriteria,
      ),
      this.tongPlaceRiskRiskFactorCategoriesRepository.softDelete({
        uuid: In(targetRiskFactorCategoryUUIDList),
      }),
      this.tongPlaceRiskCounterMeasureCategoriesRepository.softDelete({
        uuid: In(targetCounterMeasureCategoryUUIDList),
      }),
    ]);
    return { majorCategory };
  }

  async deleteTongPlaceRiskSubCategory(
    params: DeleteTongPlaceRiskSubCategoryDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<TongPlaceRiskSubCategory> = {
      select: TongPlaceRiskMetaSubCategoryForDeleteRelationSelect,
      where: {
        majorCategoryUUID: params.majorCategoryUUID,
        uuid: params.subCategoryUUID,
      },
      relations: {
        riskFactors: {
          counterMeasures: true,
        },
      },
    };
    const deleteRiskRiskFactorCategoriesCriteria = {
      subCategoryUUID: params.subCategoryUUID,
    };
    if (queryRunner) {
      const targetSubCategory = await queryRunner.manager.findOne(
        TongPlaceRiskSubCategory,
        findOneOptions,
      );
      if (!targetSubCategory)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sub category uuid`,
        });
      if (targetSubCategory.default)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sub category uuid. Default Item Can't remove`,
        });
      const targetCounterMeasureCategoryUUIDList =
        this.getTargetCounterMeasureCategoryUUIDListFromSubCategory(
          targetSubCategory,
        );
      const [subCategory] = await Promise.all([
        queryRunner.manager.softRemove(
          TongPlaceRiskSubCategory,
          targetSubCategory,
        ),
        queryRunner.manager.softDelete(
          TongPlaceRiskRiskFactorCategory,
          deleteRiskRiskFactorCategoriesCriteria,
        ),
        queryRunner.manager.softDelete(TongPlaceRiskCounterMeasureCategory, {
          uuid: In(targetCounterMeasureCategoryUUIDList),
        }),
      ]);
      return { subCategory };
    }
    const targetSubCategory =
      await this.tongPlaceRiskSubCategoriesRepository.findOne(findOneOptions);
    if (!targetSubCategory)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sub category uuid`,
      });
    if (targetSubCategory.default)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sub category uuid. Default Item Can't remove`,
      });
    const targetCounterMeasureCategoryUUIDList =
      this.getTargetCounterMeasureCategoryUUIDListFromSubCategory(
        targetSubCategory,
      );
    const [subCategory] = await Promise.all([
      this.tongPlaceRiskSubCategoriesRepository.softRemove(targetSubCategory),
      this.tongPlaceRiskRiskFactorCategoriesRepository.softDelete(
        deleteRiskRiskFactorCategoriesCriteria,
      ),
      this.tongPlaceRiskCounterMeasureCategoriesRepository.softDelete({
        uuid: In(targetCounterMeasureCategoryUUIDList),
      }),
    ]);
    return { subCategory };
  }

  async saveContractorRiskSubCategory(
    params: CreateContractorRiskSubCategoryDto,
    contractorUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<ContractorRiskMajorCategory> = {
      where: {
        contractorUUID,
        uuid: params.majorCategoryUUID,
      },
    };
    if (queryRunner) {
      const existMajorCategory = await queryRunner.manager.findOne(
        ContractorRiskMajorCategory,
        findOneOptions,
      );
      if (!existMajorCategory)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
        });
      const subCategoryEntity = queryRunner.manager.create(
        ContractorRiskSubCategory,
        params,
      );
      const subCategory = await queryRunner.manager.save(
        ContractorRiskSubCategory,
        subCategoryEntity,
      );
      return { subCategory };
    }
    const existMajorCategory =
      await this.contractorRiskMajorCategoriesRepository.findOne(
        findOneOptions,
      );
    if (!existMajorCategory)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
      });
    const subCategoryEntity =
      this.contractorRiskSubCategoriesRepository.create(params);
    const subCategory = await this.contractorRiskSubCategoriesRepository.save(
      subCategoryEntity,
    );
    return { subCategory };
  }

  async savePartnerCompanyRiskMajorCategory(
    params: CreatePartnerCompanyRiskMajorCategoryDto,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const majorCategoryEntity = queryRunner.manager.create(
        TongPlaceRiskMajorCategory,
        params,
      );
      const majorCategory = await queryRunner.manager.save(
        TongPlaceRiskMajorCategory,
        majorCategoryEntity,
      );
      return { majorCategory };
    }
    const majorCategoryEntity =
      this.tongPlaceRiskMajorCategoriesRepository.create(params);
    const majorCategory =
      await this.tongPlaceRiskMajorCategoriesRepository.save(
        majorCategoryEntity,
      );
    return { majorCategory };
  }

  async savePartnerCompanyRiskSubCategory(
    params: CreateContractorRiskSubCategoryDto,
    tongPlaceUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<TongPlaceRiskMajorCategory> = {
      where: {
        tongPlaceUUID,
        uuid: params.majorCategoryUUID,
      },
    };
    if (queryRunner) {
      const existMajorCategory = await queryRunner.manager.findOne(
        TongPlaceRiskMajorCategory,
        findOneOptions,
      );
      if (!existMajorCategory)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
        });
      const subCategoryEntity = queryRunner.manager.create(
        TongPlaceRiskSubCategory,
        params,
      );
      const subCategory = await queryRunner.manager.save(
        TongPlaceRiskSubCategory,
        subCategoryEntity,
      );
      return { subCategory };
    }
    const existMajorCategory =
      await this.tongPlaceRiskMajorCategoriesRepository.findOne(findOneOptions);
    if (!existMajorCategory)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
      });
    const subCategoryEntity =
      this.tongPlaceRiskSubCategoriesRepository.create(params);
    const subCategory = await this.tongPlaceRiskSubCategoriesRepository.save(
      subCategoryEntity,
    );
    return { subCategory };
  }

  async saveTongPlaceRiskMajorCategory(
    params: CreateTongPlaceRiskMajorCategoryDto,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      const majorCategoryEntity = queryRunner.manager.create(
        TongPlaceRiskMajorCategory,
        params,
      );
      const majorCategory = await queryRunner.manager.save(
        TongPlaceRiskMajorCategory,
        majorCategoryEntity,
      );
      return { majorCategory };
    }
    const majorCategoryEntity =
      this.tongPlaceRiskMajorCategoriesRepository.create(params);
    const majorCategory =
      await this.tongPlaceRiskMajorCategoriesRepository.save(
        majorCategoryEntity,
      );
    return { majorCategory };
  }

  async saveTongPlaceRiskSubCategory(
    params: CreateTongPlaceRiskSubCategoryDto,
    tongPlaceUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<TongPlaceRiskMajorCategory> = {
      where: {
        tongPlaceUUID,
        uuid: params.majorCategoryUUID,
      },
    };
    if (queryRunner) {
      const existMajorCategory = await queryRunner.manager.findOne(
        TongPlaceRiskMajorCategory,
        findOneOptions,
      );
      if (!existMajorCategory)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
        });
      const subCategoryEntity = queryRunner.manager.create(
        TongPlaceRiskSubCategory,
        params,
      );
      const subCategory = await queryRunner.manager.save(
        TongPlaceRiskSubCategory,
        subCategoryEntity,
      );
      return { subCategory };
    }
    const existMajorCategory =
      await this.tongPlaceRiskMajorCategoriesRepository.findOne(findOneOptions);
    if (!existMajorCategory)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid`,
      });
    const subCategoryEntity =
      this.tongPlaceRiskSubCategoriesRepository.create(params);
    const subCategory = await this.tongPlaceRiskSubCategoriesRepository.save(
      subCategoryEntity,
    );
    return { subCategory };
  }

  async insertContractorConstructionTypesFromExcel(
    params: RiskMajorCategoryRecordType,
    contractorUUID: string,
    isDefault = false,
    queryRunner: QueryRunner,
  ) {
    const riskMetaMajorCategories = await queryRunner.manager.save(
      ContractorRiskMajorCategory,
      Object.keys(params).map((majorCategoryText: string) =>
        queryRunner.manager.create(ContractorRiskMajorCategory, {
          text: majorCategoryText,
          contractorUUID,
          default: isDefault,
        }),
      ),
    );
    const riskMetaSubCategories = await queryRunner.manager.save(
      ContractorRiskSubCategory,
      riskMetaMajorCategories
        .map((riskMetaMajorCategory) => {
          return Object.keys(params[riskMetaMajorCategory.text]).map(
            (subCategoryText: string) =>
              queryRunner.manager.create(ContractorRiskSubCategory, {
                text: subCategoryText,
                default: isDefault,
                majorCategoryUUID: riskMetaMajorCategory.uuid,
              }),
          );
        })
        .flat(),
    );
    const factorCreateList: ContractorRiskRiskFactorCategory[] = [];

    riskMetaSubCategories.forEach((sub) => {
      riskMetaMajorCategories.forEach((major) => {
        if (sub.majorCategoryUUID === major.uuid) {
          Object.keys(params[major.text][sub.text]).forEach((factorText) => {
            factorCreateList.push(
              queryRunner.manager.create(ContractorRiskRiskFactorCategory, {
                text: factorText,
                default: isDefault,
                subCategoryUUID: sub.uuid,
              }),
            );
          });
        }
      });
    });

    const riskMetaRiskFactorCategories = await queryRunner.manager.save(
      ContractorRiskRiskFactorCategory,
      factorCreateList,
    );
    const counterMeasureCreateList: ContractorRiskCounterMeasureCategory[] = [];
    riskMetaRiskFactorCategories.forEach((factor) => {
      riskMetaSubCategories.forEach((sub) => {
        riskMetaMajorCategories.forEach((major) => {
          if (
            sub.majorCategoryUUID === major.uuid &&
            factor.subCategoryUUID === sub.uuid
          ) {
            counterMeasureCreateList.push(
              queryRunner.manager.create(ContractorRiskCounterMeasureCategory, {
                text: isString(params[major.text][sub.text][factor.text])
                  ? params[major.text][sub.text][factor.text].normalize('NFC')
                  : map(params[major.text][sub.text][factor.text], 'text')
                      .join('')
                      .normalize('NFC'),
                default: isDefault,
                riskFactorCategoryUUID: factor.uuid,
              }),
            );
          }
        });
      });
    });
    await queryRunner.manager.save(
      ContractorRiskCounterMeasureCategory,
      counterMeasureCreateList,
    );
    return riskMetaMajorCategories;
  }

  async insertTongPlaceConstructionTypesFromExcel(
    params: RiskMajorCategoryRecordType,
    tongPlaceUUID: string,
    isDefault = false,
    queryRunner: QueryRunner,
  ) {
    const riskMetaMajorCategories = await queryRunner.manager.save(
      TongPlaceRiskMajorCategory,
      Object.keys(params).map((majorCategoryText: string) =>
        queryRunner.manager.create(TongPlaceRiskMajorCategory, {
          text: majorCategoryText,
          tongPlaceUUID,
          default: isDefault,
        }),
      ),
    );
    const riskMetaSubCategories = await queryRunner.manager.save(
      TongPlaceRiskSubCategory,
      riskMetaMajorCategories
        .map((riskMetaMajorCategory) => {
          return Object.keys(params[riskMetaMajorCategory.text]).map(
            (subCategoryText: string) =>
              queryRunner.manager.create(TongPlaceRiskSubCategory, {
                text: subCategoryText,
                default: isDefault,
                majorCategoryUUID: riskMetaMajorCategory.uuid,
              }),
          );
        })
        .flat(),
    );
    const factorCreateList: TongPlaceRiskRiskFactorCategory[] = [];

    riskMetaSubCategories.forEach((sub) => {
      riskMetaMajorCategories.forEach((major) => {
        if (sub.majorCategoryUUID === major.uuid) {
          Object.keys(params[major.text][sub.text]).forEach((factorText) => {
            factorCreateList.push(
              queryRunner.manager.create(TongPlaceRiskRiskFactorCategory, {
                text: factorText,
                default: isDefault,
                subCategoryUUID: sub.uuid,
              }),
            );
          });
        }
      });
    });

    const riskMetaRiskFactorCategories = await queryRunner.manager.save(
      TongPlaceRiskRiskFactorCategory,
      factorCreateList,
    );
    const counterMeasureCreateList: TongPlaceRiskCounterMeasureCategory[] = [];
    riskMetaRiskFactorCategories.forEach((factor) => {
      riskMetaSubCategories.forEach((sub) => {
        riskMetaMajorCategories.forEach((major) => {
          if (
            sub.majorCategoryUUID === major.uuid &&
            factor.subCategoryUUID === sub.uuid
          ) {
            counterMeasureCreateList.push(
              queryRunner.manager.create(TongPlaceRiskCounterMeasureCategory, {
                text: isString(params[major.text][sub.text][factor.text])
                  ? params[major.text][sub.text][factor.text].normalize('NFC')
                  : map(params[major.text][sub.text][factor.text], 'text')
                      .join('')
                      .normalize('NFC'),
                default: isDefault,
                riskFactorCategoryUUID: factor.uuid,
              }),
            );
          }
        });
      });
    });
    await queryRunner.manager.save(
      TongPlaceRiskCounterMeasureCategory,
      counterMeasureCreateList,
    );
    return riskMetaMajorCategories;
  }

  private getTargetCounterMeasureCategoryUUIDList(
    targetMajorCategory:
      | ContractorRiskMajorCategory
      | TongPlaceRiskMajorCategory,
  ) {
    return targetMajorCategory.subCategories
      .map((subCategory) =>
        subCategory.riskFactors.map((riskFactor) =>
          riskFactor.counterMeasures.map(
            (counterMeasure) => counterMeasure.uuid,
          ),
        ),
      )
      .flat(2);
  }

  private getTargetRiskFactorCategoryUUIDList(
    targetMajorCategory:
      | ContractorRiskMajorCategory
      | TongPlaceRiskMajorCategory,
  ) {
    return targetMajorCategory.subCategories
      .map((subCategory) =>
        subCategory.riskFactors.map((riskFactor) => riskFactor.uuid),
      )
      .flat();
  }

  private getTargetCounterMeasureCategoryUUIDListFromSubCategory(
    targetSubCategory: ContractorRiskSubCategory | TongPlaceRiskSubCategory,
  ) {
    return targetSubCategory.riskFactors
      .map((riskFactor) =>
        riskFactor.counterMeasures.map((counterMeasure) => counterMeasure.uuid),
      )
      .flat();
  }

  private getTargetRiskFactorCategoryUUIDListFromSubCategory(
    targetSubCategory: ContractorRiskSubCategory | TongPlaceRiskSubCategory,
  ) {
    return targetSubCategory.riskFactors
      .map((riskFactor) => riskFactor.uuid)
      .flat();
  }
}
