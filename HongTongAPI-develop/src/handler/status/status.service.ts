import {
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateStatusBodyDto } from './dto/create-status-body.dto';
import { HealthStatusEnum } from './enums/health-status-enum';
import {
  DATA_SOURCE,
  STATUS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  DataSource,
  FindManyOptions,
  IsNull,
  Not,
  QueryRunner,
  Repository,
} from 'typeorm';
import { Status } from './entities/status.entity';
import { addMinutes } from 'date-fns';
import { RemoLogger } from '../../logger/RemoLogger';
import {
  FindAllNormalAnnouncementsStatusDto,
  FindAllStatusDto,
} from './dto/find-status.dto';
import { DeleteStatusDto } from './dto/delete-status.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { instanceToPlain } from 'class-transformer';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { GetPageNo } from '../../utils/PageNationUtils';
import {
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { DEFAULT_PAGE_ITEM_COUNT } from '../../base/pageNation';
import { SystemStatusDefaultSelect } from './constants/status.relation-select';

@Injectable()
export class StatusService {
  constructor(
    @Inject(STATUS_REPOSITORY) private statusRepository: Repository<Status>,
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly logger: RemoLogger,
  ) {}
  async createNormalAnnouncementStatus(createStatusDto: CreateStatusBodyDto) {
    const now = new Date();
    const healthStatus =
      this.getHealthStatusFromCreateStatusBodyDto(createStatusDto);
    const params = {
      ...createStatusDto,
      isNormalAnnouncement: true,
      isClosed: false,
      issuedAt: now,
      healthStatus,
    };
    try {
      return await this.statusRepository.save(params);
    } catch (e) {
      throw new InternalServerErrorException(e);
    }
  }
  async createOperatingNormallyStatus(createStatusDto: CreateStatusBodyDto) {
    const now = new Date();
    const healthStatus =
      this.getHealthStatusFromCreateStatusBodyDto(createStatusDto);
    const params = {
      ...createStatusDto,
      isNormalAnnouncement: false,
      isClosed: false,
      issuedAt: now,
      healthStatus,
    };
    try {
      if (healthStatus === HealthStatusEnum.OperatingNormally)
        await this.statusRepository.update(
          {
            isClosed: false,
            healthStatus: Not(HealthStatusEnum.OperatingNormally),
            isNormalAnnouncement: false,
          },
          { isClosed: true },
        );
      return await this.statusRepository.save(params);
    } catch (e) {
      throw new InternalServerErrorException(e);
    }
  }

  async createUnNormalOperatingStatus(createStatusDto: CreateStatusBodyDto) {
    const now = new Date();
    const estimatedCompletionTime = createStatusDto.estimatedCompletionTime
      ? new Date(
          new Date(createStatusDto.estimatedCompletionTime).toISOString(),
        )
      : addMinutes(now, 30);
    if (createStatusDto.parentStatusUUID) {
      return await executeQueryWithTransaction(
        this.dataSource,
        this.getCreateChildStatusTask(
          createStatusDto,
          now,
          estimatedCompletionTime,
        ),
        (e) => {
          this.logger.error(e);
          return new InternalServerErrorException({
            message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE}`,
          });
        },
      );
    }
    try {
      const params = {
        ...createStatusDto,
        isNormalAnnouncement: false,
        isClosed: false,
        issuedAt: now,
        estimatedCompletionTime,
      };
      return await this.statusRepository.save(params);
    } catch (e) {
      throw new InternalServerErrorException(e);
    }
  }

  getCreateChildStatusTask(
    createStatusDto: CreateStatusBodyDto,
    now: Date,
    estimatedCompletionTime: Date,
  ) {
    return async (queryRunner: QueryRunner) => {
      const copyDto = Object.assign({}, createStatusDto);
      const parentStatus = await queryRunner.manager.findOne(Status, {
        where: {
          uuid: copyDto.parentStatusUUID,
        },
        relations: {
          parentStatus: true,
          childStatusHistoryList: true,
        },
      });
      delete copyDto.parentStatusUUID;
      const params = {
        ...copyDto,
        isClosed: false,
        isNormalAnnouncement: false,
        issuedAt: now,
        estimatedCompletionTime,
      };
      const childStatus = await queryRunner.manager.save(Status, params);
      parentStatus.childStatusHistoryList.push(childStatus);
      childStatus.parentStatus = parentStatus;
      await queryRunner.manager.save(Status, parentStatus);
      await queryRunner.manager.save(Status, childStatus);
      return childStatus;
    };
  }

  async findAllOperatingStatus(query: FindAllStatusDto) {
    const where = query.healthStatus
      ? {
          healthStatus: query.healthStatus,
          isNormalAnnouncement: false,
          parentStatusUUID: null,
        }
      : { isNormalAnnouncement: false, parentStatusUUID: IsNull() };
    try {
      const [statuses, totalCount] = await this.statusRepository.findAndCount({
        select: SystemStatusDefaultSelect,
        where,
        relations: {
          parentStatus: true,
          childStatusHistoryList: true,
        },
        order: {
          createdAt: 'DESC',
        },
        take: query.count,
        skip: GetPageNo(query.page) * query.count,
      });
      return { statuses, totalCount };
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(e);
    }
  }
  async findAllNormalStatus(query: FindAllNormalAnnouncementsStatusDto) {
    const pageItemCount = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
    const findManyOptions: FindManyOptions<Status> = {
      where: {
        isNormalAnnouncement: true,
      },
      relations: {
        parentStatus: true,
        childStatusHistoryList: true,
      },
      order: {
        createdAt: 'DESC',
      },
      take: pageItemCount,
      skip: GetPageNo(query.page) * pageItemCount,
    };
    try {
      const [statuses, totalCount] = await this.statusRepository.findAndCount(
        findManyOptions,
      );
      return { statuses, totalCount };
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(e);
    }
  }

  async deleteOne(query: DeleteStatusDto) {
    const deletedStatus = await this.statusRepository.softDelete({
      uuid: query.statusUUID,
    });
    if (!deletedStatus.affected)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} status`,
      });
    return true;
  }

  async modifyStatus(updateStatusDto: UpdateStatusDto) {
    return await executeQueryWithTransaction(
      this.dataSource,
      this.getModifyStatusTask(updateStatusDto),
      (e) => {
        this.logger.error(e);
        if (e instanceof HttpException) {
          return e;
        }
        return new InternalServerErrorException({
          message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE}`,
        });
      },
    );
  }

  getModifyStatusTask(updateStatusDto: UpdateStatusDto) {
    return async (queryRunner: QueryRunner) => {
      const params = Object.assign({}, instanceToPlain(updateStatusDto));
      const targetStatus = await queryRunner.manager.findOne(Status, {
        where: {
          uuid: params.statusUUID,
        },
      });
      delete params.statusUUID;
      if (!targetStatus)
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} status`,
        });
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'isClosed') {
          targetStatus.closedAt = new Date();
        }
        targetStatus[key] = value;
      });
      targetStatus.updatedAt = new Date();
      return await queryRunner.manager.save(Status, targetStatus);
    };
  }

  async isOperatingNormally() {
    const status = await this.statusRepository.findOne({
      where: {
        isClosed: false,
        healthStatus: Not(HealthStatusEnum.OperatingNormally),
        parentStatusUUID: IsNull(),
        isNormalAnnouncement: false,
      },
      relations: {
        parentStatus: true,
        childStatusHistoryList: true,
      },
      order: {
        createdAt: 'desc',
      },
    });
    return { isOperatingNormally: status === null, status };
  }

  private getHealthStatusFromCreateStatusBodyDto(
    createStatusDto: CreateStatusBodyDto,
  ) {
    if (createStatusDto.isNormalAnnouncement) return null;
    return createStatusDto.healthStatus
      ? createStatusDto.healthStatus
      : HealthStatusEnum.OperatingNormally;
  }
}
