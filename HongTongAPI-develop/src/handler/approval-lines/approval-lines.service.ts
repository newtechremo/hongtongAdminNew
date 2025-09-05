import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  APPROVAL_LINES_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  Equal,
  FindManyOptions,
  FindOneOptions,
  QueryRunner,
  Repository,
} from 'typeorm';
import { ApprovalLine } from './entities/approval-line.entity';
import { CreateApprovalLineDto } from './dto/create-approval-line.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { findTongPlace } from '../../utils/findRelations/find-tong-place';
import { UpdatePinStateApprovalLineDto } from './dto/update-approval-line.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  FindApprovalLineDto,
  FindApprovalLineQueryDto,
} from './dto/find-approval-line.dto';
import {
  ApprovalLineWithProfileOwnerRelationSelect,
  ApprovalLineWithRelationSelect,
} from './constants/approval-line.relation-select';

@Injectable()
export class ApprovalLinesService {
  constructor(
    @Inject(APPROVAL_LINES_REPOSITORY)
    private readonly approvalLinesRepository: Repository<ApprovalLine>,
    @Inject(TONG_PLACES_REPOSITORY)
    private readonly tongPlacesRepository: Repository<TongPlace>,
  ) {}

  async createApprovalLine(
    params: CreateApprovalLineDto,
    queryRunner?: QueryRunner,
  ): Promise<ApprovalLine> {
    const tongPlace = await findTongPlace(
      params.tongPlaceUUID,
      this.tongPlacesRepository,
      queryRunner,
    );
    if (queryRunner) {
      const approvalLine = queryRunner.manager.create(ApprovalLine);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        approvalLine[key] = value;
      });
      approvalLine.tongPlace = tongPlace;
      if (params.contractorUUID) {
        approvalLine.contractorUUID = params.contractorUUID;
      }
      if (params.partnerCompanyUUID) {
        approvalLine.partnerCompanyUUID = params.partnerCompanyUUID;
      }
      await queryRunner.manager.save(ApprovalLine, approvalLine);
      return approvalLine;
    } else {
      const approvalLine = this.approvalLinesRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        approvalLine[key] = value;
      });
      approvalLine.tongPlace = tongPlace;
      if (params.contractorUUID) {
        approvalLine.contractorUUID = params.contractorUUID;
      }
      if (params.partnerCompanyUUID) {
        approvalLine.partnerCompanyUUID = params.partnerCompanyUUID;
      }
      await this.approvalLinesRepository.save(approvalLine);
      return approvalLine;
    }
  }

  async findOneApprovalLine(
    params: FindApprovalLineDto,
    queryRunner?: QueryRunner,
  ): Promise<ApprovalLine> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'approvalLineUUID') {
        where['uuid'] = value;
      } else if (key === 'tongPlaceUUID') {
        where['tongPlace'] = value;
      } else {
        where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<ApprovalLine> = {
      select: ApprovalLineWithRelationSelect,
      where,
      relations: {
        approvalItemList: {
          profile: true,
        },
      },
      order: {
        approvalItemList: {
          sequenceNo: 'ASC',
        },
      },
    };
    let approvalLine: ApprovalLine;
    if (queryRunner) {
      approvalLine = await queryRunner.manager.findOne<ApprovalLine>(
        ApprovalLine,
        findOneOption,
      );
    } else {
      approvalLine = await this.approvalLinesRepository.findOne(findOneOption);
    }
    if (!approvalLine) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} approval list.`,
      });
    }
    return approvalLine;
  }

  async findOneApprovalLineWithUserRelation(
    params: FindApprovalLineDto,
    queryRunner?: QueryRunner,
  ): Promise<ApprovalLine> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'approvalLineUUID') {
        where['uuid'] = value;
      } else if (key === 'tongPlaceUUID') {
        where['tongPlace'] = value;
      }
    });
    const findOneOption: FindOneOptions<ApprovalLine> = {
      select: ApprovalLineWithProfileOwnerRelationSelect,
      where,
      relations: {
        approvalItemList: {
          profile: {
            owner: true,
          },
        },
      },
      order: {
        approvalItemList: {
          sequenceNo: 'ASC',
        },
      },
    };
    let approvalLine: ApprovalLine;
    if (queryRunner) {
      approvalLine = await queryRunner.manager.findOne<ApprovalLine>(
        ApprovalLine,
        findOneOption,
      );
    } else {
      approvalLine = await this.approvalLinesRepository.findOne(findOneOption);
    }
    if (!approvalLine) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} approval list.`,
      });
    }
    return approvalLine;
  }

  async findTongPlaceApprovalLine(
    params: FindTongPlaceDto,
    query?: FindApprovalLineQueryDto,
    queryRunner?: QueryRunner,
  ): Promise<ApprovalLine[]> {
    const where = { tongPlace: Equal(params.tongPlaceUUID) };
    if (query) {
      Object.assign(where, { category: query.category });
      if (query.contractorUUID) {
        Object.assign(where, { contractorUUID: query.contractorUUID });
      }
      if (query.partnerCompanyUUID) {
        Object.assign(where, { partnerCompanyUUID: query.partnerCompanyUUID });
      }
    }
    const findManyOptions: FindManyOptions<ApprovalLine> = {
      select: ApprovalLineWithRelationSelect,
      where,
      relations: {
        approvalItemList: {
          profile: true,
        },
      },
      order: { category: 'ASC', approvalItemList: { sequenceNo: 'ASC' } },
    };
    let approvalLineList: ApprovalLine[];
    if (queryRunner) {
      approvalLineList = await queryRunner.manager.find<ApprovalLine>(
        ApprovalLine,
        findManyOptions,
      );
    } else {
      approvalLineList = await this.approvalLinesRepository.find(
        findManyOptions,
      );
    }
    return approvalLineList;
  }

  async updatePinStateApprovalLine(
    params: UpdatePinStateApprovalLineDto,
    queryRunner?: QueryRunner,
  ): Promise<ApprovalLine> {
    const updateApprovalLine = await this.findOneApprovalLine(
      new FindApprovalLineDto({
        approvalLineUUID: params.approvalLineUUID,
      }),
      queryRunner,
    );
    const tongPlaceApprovalLine = await this.findTongPlaceApprovalLine(
      new FindTongPlaceDto({ tongPlaceUUID: params.tongPlaceUUID }),
      new FindApprovalLineQueryDto({ category: updateApprovalLine.category }),
      queryRunner,
    );
    if (params.pinState === true) {
      await Promise.all(
        Array.from({ length: tongPlaceApprovalLine.length }, (k, v) => {
          if (queryRunner) {
            return queryRunner.manager.update(
              ApprovalLine,
              { uuid: tongPlaceApprovalLine[v].uuid },
              { pinState: false },
            );
          } else {
            return this.approvalLinesRepository.update(
              { uuid: tongPlaceApprovalLine[v].uuid },
              { pinState: false },
            );
          }
        }),
      );
      updateApprovalLine.pinState = params.pinState;
      if (queryRunner) {
        await queryRunner.manager.update(
          ApprovalLine,
          { uuid: updateApprovalLine.uuid },
          { pinState: params.pinState },
        );
      } else {
        await this.approvalLinesRepository.update(
          { uuid: updateApprovalLine.uuid },
          { pinState: params.pinState },
        );
      }
      return updateApprovalLine;
    } else {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} one approval line must be pinned.`,
      });
    }
  }

  async removeApprovalLine(
    params: FindApprovalLineDto,
    queryRunner?: QueryRunner,
  ): Promise<ApprovalLine> {
    const approvalLine = await this.findOneApprovalLine(params, queryRunner);
    const criteria = {
      uuid: approvalLine.uuid,
      tongPlace: approvalLine.tongPlace,
    };
    if (queryRunner) {
      await queryRunner.manager.softDelete(ApprovalLine, criteria);
      const removedApprovalLine =
        await queryRunner.manager.findOne<ApprovalLine>(ApprovalLine, {
          withDeleted: true,
          select: ApprovalLineWithRelationSelect,
          where: { uuid: approvalLine.uuid },
        });
      return removedApprovalLine;
    } else {
      await this.approvalLinesRepository.softDelete(criteria);
      const removedApprovalLine = await this.approvalLinesRepository.findOne({
        withDeleted: true,
        select: ApprovalLineWithRelationSelect,
        where: { uuid: approvalLine.uuid },
      });
      return removedApprovalLine;
    }
  }
}
