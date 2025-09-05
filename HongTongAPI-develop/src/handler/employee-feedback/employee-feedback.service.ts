import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  CreateAfterEmployeeFeedbackDto,
  CreateEmployeeFeedbackDto,
} from './dto/create-employee-feedback.dto';
import { EMPLOYEE_FEED_BACK_REPOSITORY } from '../../constants/ProvideConstants';
import {
  Between,
  Equal,
  FindManyOptions,
  IsNull,
  QueryRunner,
  Repository,
} from 'typeorm';
import { EmployeeFeedback } from './entities/employee-feedback.entity';
import { instanceToPlain } from 'class-transformer';
import {
  FindEmployeeFeedBackByTongPlaceDto,
  FindEmployeeFeedbackDto,
  FindOneForDetailEmployeeFeedbackDto,
} from './dto/find-employee-feedback.dto';
import {
  EmployeeFeedBackAllRelationForDeleteSelect,
  EmployeeFeedBackAllRelationSelect,
} from './constants/employee-feedback.relation-select';
import { GetPageNo } from '../../utils/PageNationUtils';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import {
  ToggleEmployeeFeedBackPublicStateDto,
  UpdateAfterEmployeeFeedBackInformationDto,
  UpdateBeforeEmployeeFeedBackInformationDto,
  UpdateEmployeeFeedBackInformationBaseDto,
} from './dto/update-employee-feedback.dto';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { EmployeeFeedBackDefaultSelect } from './constants/employee-feedback.default-select';
import { DeleteEmployeeFeedbackDto } from './dto/delete-employee-feedback.dto';
import { Query } from 'mongoose';

@Injectable()
export class EmployeeFeedbackService {
  constructor(
    @Inject(EMPLOYEE_FEED_BACK_REPOSITORY)
    private employeeFeedBackRepository: Repository<EmployeeFeedback>,
  ) {}
  async create(
    paramsDto: CreateEmployeeFeedbackDto,
    queryRunner?: QueryRunner,
  ) {
    if (this.isCreateAfterEmployeeFeedbackDto(paramsDto)) {
      const afterEmployeeFeedBackDto = new CreateAfterEmployeeFeedbackDto({
        ...paramsDto,
        beforeFeedBackUUID: paramsDto.beforeFeedBackUUID,
      });
      return await this.createAfterEmployeeFeedBack(
        afterEmployeeFeedBackDto,
        queryRunner,
      );
    }
    const plainParam = instanceToPlain(paramsDto);
    if (queryRunner) {
      const employeeFeedBackEntity = queryRunner.manager.create(
        EmployeeFeedback,
        plainParam,
      );
      return await queryRunner.manager.save(
        EmployeeFeedback,
        employeeFeedBackEntity,
      );
    }
    const employeeFeedBackEntity =
      this.employeeFeedBackRepository.create(plainParam);
    return await this.employeeFeedBackRepository.save(employeeFeedBackEntity);
  }
  async createAfterEmployeeFeedBack(
    paramsDto: CreateAfterEmployeeFeedbackDto,
    queryRunner?: QueryRunner,
  ) {
    const plainParam = instanceToPlain(paramsDto);
    if (queryRunner) {
      const employeeFeedBackEntity = queryRunner.manager.create(
        EmployeeFeedback,
        plainParam,
      );
      employeeFeedBackEntity.isProcessing = false;
      const beforeFeedBack = await queryRunner.manager.findOne(
        EmployeeFeedback,
        { where: { uuid: paramsDto.beforeFeedBackUUID } },
      );

      const afterEmployeeFeedBack = await queryRunner.manager.save(
        EmployeeFeedback,
        employeeFeedBackEntity,
      );
      beforeFeedBack.afterFeedBackUUID = afterEmployeeFeedBack.uuid;
      beforeFeedBack.isProcessing = false;
      await queryRunner.manager.save(EmployeeFeedback, beforeFeedBack);
      return afterEmployeeFeedBack;
    }
    const employeeFeedBackEntity =
      this.employeeFeedBackRepository.create(plainParam);

    employeeFeedBackEntity.isProcessing = false;
    const beforeFeedBack = await this.employeeFeedBackRepository.findOne({
      where: { uuid: paramsDto.beforeFeedBackUUID },
    });
    const afterEmployeeFeedBack = await this.employeeFeedBackRepository.save(
      employeeFeedBackEntity,
    );
    beforeFeedBack.afterFeedBackUUID = afterEmployeeFeedBack.uuid;
    beforeFeedBack.isProcessing = false;
    await this.employeeFeedBackRepository.save(beforeFeedBack);
    return afterEmployeeFeedBack;
  }
  isCreateAfterEmployeeFeedbackDto(
    dto: CreateEmployeeFeedbackDto,
  ): dto is CreateAfterEmployeeFeedbackDto {
    return dto.isProcessing && dto.beforeFeedBackUUID !== undefined;
  }

  async findAll(params: FindEmployeeFeedbackDto, queryRunner?: QueryRunner) {
    const pageItemCount = params.count ? params.count : DEFAULT_PAGE_ITEM_COUNT;
    const where = params.isPublic
      ? [
          {
            tongPlaceUUID: params.tongPlaceUUID,
            authorUUID: params.userUUID,
            isPublic: params.isPublic,
            beforeFeedBackUUID: IsNull(),
          },
          {
            tongPlaceUUID: params.tongPlaceUUID,
            isPublic: params.isPublic,
            beforeFeedBackUUID: IsNull(),
          },
          {
            tongPlaceUUID: params.tongPlaceUUID,
            authorUUID: params.userUUID,
            beforeFeedBackUUID: IsNull(),
          },
        ]
      : { tongPlaceUUID: params.tongPlaceUUID, beforeFeedBackUUID: IsNull() };
    const findManyOptions: FindManyOptions<EmployeeFeedback> = {
      select: EmployeeFeedBackAllRelationSelect,
      where,
      relations: {
        author: true,
        images: true,
        tongPlace: true,
        partnerCompany: true,
        contractor: true,
        beforeFeedBack: true,
        afterFeedBack: {
          images: true,
        },
      },
      skip: GetPageNo(params.page) * pageItemCount,
      take: pageItemCount,
      order: { isProcessing: 'DESC', createdAt: 'DESC' },
    };

    if (queryRunner) {
      const [list, totalCount] = await queryRunner.manager.findAndCount(
        EmployeeFeedback,
        findManyOptions,
      );
      return { list, totalCount };
    }
    const [list, totalCount] =
      await this.employeeFeedBackRepository.findAndCount(findManyOptions);
    return { list, totalCount };
  }

  async togglePublicState(
    params: ToggleEmployeeFeedBackPublicStateDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<EmployeeFeedback> = {
      select: EmployeeFeedBackDefaultSelect,
      where: {
        tongPlaceUUID: params.tongPlaceUUID,
        uuid: params.employeeFeedBackUUID,
      },
    };
    if (queryRunner) {
      const employeeFeedBack = await queryRunner.manager.findOne(
        EmployeeFeedback,
        findOneOptions,
      );
      if (!employeeFeedBack)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
        });
      employeeFeedBack.isPublic = !employeeFeedBack.isPublic;
      await queryRunner.manager.save(EmployeeFeedback, employeeFeedBack);
      return employeeFeedBack;
    }
    const employeeFeedBack = await this.employeeFeedBackRepository.findOne(
      findOneOptions,
    );
    if (!employeeFeedBack)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
      });
    employeeFeedBack.isPublic = !employeeFeedBack.isPublic;
    await this.employeeFeedBackRepository.save(employeeFeedBack);
    return employeeFeedBack;
  }

  async updateEmployeeFeedbackInformation(
    params: UpdateEmployeeFeedBackInformationBaseDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<EmployeeFeedback> = {
      select: EmployeeFeedBackDefaultSelect,
      where: {
        uuid: params.employeeFeedBackUUID,
        tongPlaceUUID: params.tongPlaceUUID,
      },
      relations: {
        images: true,
      },
    };
    if (queryRunner) {
      if (params instanceof UpdateBeforeEmployeeFeedBackInformationDto) {
        const feedback = await queryRunner.manager.findOne(
          EmployeeFeedback,
          findOneOptions,
        );
        if (!feedback)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
          });
        if (params.isProcessing !== undefined)
          feedback.isProcessing = params.isProcessing;
        if (params.content !== undefined) feedback.content = params.content;
        if (params.place !== undefined) feedback.place = params.place;
        await queryRunner.manager.save(EmployeeFeedback, feedback);
        return feedback;
      } else if (params instanceof UpdateAfterEmployeeFeedBackInformationDto) {
        const feedback = await queryRunner.manager.findOne(
          EmployeeFeedback,
          findOneOptions,
        );
        if (!feedback)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
          });
        if (params.isProcessing !== undefined)
          feedback.isProcessing = params.isProcessing;
        if (params.content !== undefined) feedback.content = params.content;
        if (params.place !== undefined) feedback.place = params.place;
        if (params.riskType !== undefined) feedback.riskType = params.riskType;
        await queryRunner.manager.save(EmployeeFeedback, feedback);
        return feedback;
      } else
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} unsupported update params.`,
        });
    }
    if (params instanceof UpdateBeforeEmployeeFeedBackInformationDto) {
      const feedback = await this.employeeFeedBackRepository.findOne(
        findOneOptions,
      );
      if (!feedback)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
        });
      if (params.isProcessing !== undefined)
        feedback.isProcessing = params.isProcessing;
      if (params.content !== undefined) feedback.content = params.content;
      if (params.place !== undefined) feedback.place = params.place;
      await this.employeeFeedBackRepository.save(feedback);
      return feedback;
    } else if (params instanceof UpdateAfterEmployeeFeedBackInformationDto) {
      const feedback = await this.employeeFeedBackRepository.findOne(
        findOneOptions,
      );
      if (!feedback)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
        });
      if (params.isProcessing !== undefined)
        feedback.isProcessing = params.isProcessing;
      if (params.content !== undefined) feedback.content = params.content;
      if (params.place !== undefined) feedback.place = params.place;
      if (params.riskType !== undefined) feedback.riskType = params.riskType;
      await this.employeeFeedBackRepository.save(feedback);
      return feedback;
    } else
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} unsupported update params.`,
      });
  }

  async removeEmployeeFeedBackByContractorManager(
    paramsDto: DeleteEmployeeFeedbackDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<EmployeeFeedback> = {
      select: EmployeeFeedBackAllRelationForDeleteSelect,
      where: {
        uuid: paramsDto.employeeFeedBackUUID,
        tongPlaceUUID: paramsDto.tongPlaceUUID,
      },
      relations: {
        images: true,
        beforeFeedBack: true,
        afterFeedBack: {
          images: true,
        },
      },
      withDeleted: true,
    };
    if (queryRunner) {
      const employeeFeedBack = await queryRunner.manager.findOne(
        EmployeeFeedback,
        findOneOptions,
      );
      if (!employeeFeedBack)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employee feedback uuid. not exist.`,
        });
      if (employeeFeedBack.afterFeedBackUUID) {
        await Promise.all([
          queryRunner.manager.softDelete(EmployeeFeedback, {
            uuid: employeeFeedBack.afterFeedBackUUID,
          }),
          queryRunner.manager.softRemove(EmployeeFeedback, employeeFeedBack),
        ]);
        return employeeFeedBack;
      } else if (employeeFeedBack.beforeFeedBackUUID) {
        await Promise.all([
          queryRunner.manager.update(
            EmployeeFeedback,
            {
              uuid: employeeFeedBack.beforeFeedBackUUID,
            },
            { afterFeedBackUUID: null },
          ),
          queryRunner.manager.softRemove(EmployeeFeedback, employeeFeedBack),
        ]);
        return employeeFeedBack;
      }
      await queryRunner.manager.softRemove(EmployeeFeedback, employeeFeedBack);
      return employeeFeedBack;
    }

    const employeeFeedBack = await this.employeeFeedBackRepository.findOne(
      findOneOptions,
    );
    if (!employeeFeedBack)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employee feedback uuid. not exist.`,
      });
    if (employeeFeedBack.afterFeedBackUUID) {
      await Promise.all([
        this.employeeFeedBackRepository.softDelete({
          uuid: employeeFeedBack.afterFeedBackUUID,
        }),
        this.employeeFeedBackRepository.softRemove(employeeFeedBack),
      ]);
      return employeeFeedBack;
    } else if (employeeFeedBack.beforeFeedBackUUID) {
      await Promise.all([
        this.employeeFeedBackRepository.update(
          {
            uuid: employeeFeedBack.beforeFeedBackUUID,
          },
          { afterFeedBackUUID: null },
        ),
        this.employeeFeedBackRepository.softRemove(employeeFeedBack),
      ]);
      return employeeFeedBack;
    }
    await this.employeeFeedBackRepository.softRemove(employeeFeedBack);
    return employeeFeedBack;
  }

  async findOnePublicForDetail(
    paramsDto: FindOneForDetailEmployeeFeedbackDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<EmployeeFeedback> = {
      select: EmployeeFeedBackAllRelationSelect,
      where: [
        {
          uuid: paramsDto.employeeFeedBackUUID,
          tongPlaceUUID: paramsDto.tongPlaceUUID,
          authorUUID: paramsDto.userUUID,
          isPublic: true,
          beforeFeedBackUUID: IsNull(),
        },
        {
          uuid: paramsDto.employeeFeedBackUUID,
          tongPlaceUUID: paramsDto.tongPlaceUUID,
          isPublic: true,
          beforeFeedBackUUID: IsNull(),
        },
        {
          uuid: paramsDto.employeeFeedBackUUID,
          tongPlaceUUID: paramsDto.tongPlaceUUID,
          authorUUID: paramsDto.userUUID,
          beforeFeedBackUUID: IsNull(),
        },
      ],
      relations: {
        author: true,
        images: true,
        tongPlace: true,
        partnerCompany: true,
        contractor: true,
        beforeFeedBack: true,
        afterFeedBack: {
          images: true,
        },
      },
      withDeleted: false,
    };
    if (queryRunner) {
      const employeeFeedback = await queryRunner.manager.findOne(
        EmployeeFeedback,
        findOneOptions,
      );
      if (!employeeFeedback)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
        });
      return employeeFeedback;
    }
    const employeeFeedback = await this.employeeFeedBackRepository.findOne(
      findOneOptions,
    );
    if (!employeeFeedback)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
      });
    return employeeFeedback;
  }
  async findOneAllForDetailForContractorManager(
    paramsDto: FindOneForDetailEmployeeFeedbackDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<EmployeeFeedback> = {
      select: EmployeeFeedBackAllRelationSelect,
      where: {
        uuid: paramsDto.employeeFeedBackUUID,
        tongPlaceUUID: paramsDto.tongPlaceUUID,
        beforeFeedBackUUID: IsNull(),
      },
      relations: {
        author: true,
        images: true,
        tongPlace: true,
        partnerCompany: true,
        contractor: true,
        beforeFeedBack: true,
        afterFeedBack: {
          images: true,
        },
      },
      withDeleted: false,
    };
    if (queryRunner) {
      const employeeFeedback = await queryRunner.manager.findOne(
        EmployeeFeedback,
        findOneOptions,
      );
      if (!employeeFeedback)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
        });
      return employeeFeedback;
    }
    const employeeFeedback = await this.employeeFeedBackRepository.findOne(
      findOneOptions,
    );
    if (!employeeFeedback)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
      });
    return employeeFeedback;
  }

  // 각 현장의 종사자 의견청취 count
  async countEmployeeFeedbackByTongPlace(
    params: FindEmployeeFeedBackByTongPlaceDto,
    startDate: Date,
    endDate: Date,
    queryRunner?: QueryRunner,
  ) {
    //처리 이전 문서(isProcessing = true)
    const beforeCondition = {
      tongPlace: Equal(params.tongPlaceUUID),
      createdAt: Between(startDate, endDate),
      deletedAt: IsNull(),
      isProcessing: Equal(true),
    };

    // 처리 이후 문서(isProcessing = false이면서 beforeFeedBackUUID가 null)
    const afterCondition = {
      tongPlace: Equal(params.tongPlaceUUID),
      createdAt: Between(startDate, endDate),
      deletedAt: IsNull(),
      isProcessing: Equal(false),
      beforeFeedBackUUID: IsNull(),
    };

    if (queryRunner) {
      const beforeProcessCount = await queryRunner.manager.count(
        EmployeeFeedback,
        {
          where: beforeCondition,
        },
      );
      const afterProcessCount = await queryRunner.manager.count(
        EmployeeFeedback,
        {
          where: afterCondition,
        },
      );
      const totalCount = beforeProcessCount + afterProcessCount;
      const processedRate =
        totalCount > 0 ? (afterProcessCount / totalCount) * 100 : 0;
      return { totalCount, afterProcessCount, processedRate };
    }

    const beforeProcessCount = await this.employeeFeedBackRepository.count({
      where: beforeCondition,
    });
    const afterProcessCount = await this.employeeFeedBackRepository.count({
      where: afterCondition,
    });
    const totalCount = beforeProcessCount + afterProcessCount;
    const processedRate =
      totalCount > 0 ? (afterProcessCount / totalCount) * 100 : 0;
    return { totalCount, afterProcessCount, processedRate };
  }
}
