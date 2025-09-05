import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
  PROFILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { ApprovalItem } from './entities/approval-item.entity';
import { CreateApprovalItemDto } from './dto/create-approval-item.dto';
import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { Profile } from '../profiles/entities/profile.entity';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { FindApprovalItemDto } from './dto/find-approval-item.dto';
import { ApprovalItemWithPKSelect } from './constants/approval-item.default-select';
import { findProfileWithUserUUID } from '../../utils/findRelations/find-profile';
import { findApprovalLine } from '../../utils/findRelations/find-approval-line';
import { ApprovalLine } from '../approval-lines/entities/approval-line.entity';

@Injectable()
export class ApprovalItemsService {
  constructor(
    @Inject(APPROVAL_ITEMS_REPOSITORY)
    private readonly approvalItemsRepository: Repository<ApprovalItem>,
    @Inject(PROFILES_REPOSITORY)
    private readonly profilesRepository: Repository<Profile>,
    @Inject(APPROVAL_LINES_REPOSITORY)
    private readonly approvalLinesRepository: Repository<ApprovalLine>,
  ) {}

  async createApprovalItem(
    params: CreateApprovalItemDto,
    queryRunner?: QueryRunner,
  ): Promise<ApprovalItem> {
    const profile = await findProfileWithUserUUID(
      params.userUUID,
      this.profilesRepository,
      queryRunner,
    );
    if (queryRunner) {
      const approvalItem = queryRunner.manager.create(ApprovalItem);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        approvalItem[key] = value;
      });
      approvalItem.profile = profile;
      if (params.approvalLineUUID) {
        const approvalLine = await findApprovalLine(
          params.approvalLineUUID,
          this.approvalLinesRepository,
          queryRunner,
        );
        approvalItem.approvalLine = approvalLine;
      }
      await queryRunner.manager.save(ApprovalItem, approvalItem);
      return approvalItem;
    } else {
      const approvalItem = this.approvalItemsRepository.create();
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        approvalItem[key] = value;
      });
      approvalItem.profile = profile;
      if (params.approvalLineUUID) {
        const approvalLine = await findApprovalLine(
          params.approvalLineUUID,
          this.approvalLinesRepository,
        );
        approvalItem.approvalLine = approvalLine;
      }
      await this.approvalItemsRepository.save(approvalItem);
      return approvalItem;
    }
  }

  async findApprovalItem(
    params: FindApprovalItemDto,
    queryRunner?: QueryRunner,
  ): Promise<ApprovalItem> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'approvalItemUUID') {
        where['uuid'] = value;
      } else {
        where[key] = value;
      }
    });
    const findOneOption: FindOneOptions<ApprovalItem> = {
      select: ApprovalItemWithPKSelect,
      where,
    };
    let approvalItem: ApprovalItem;
    if (queryRunner) {
      approvalItem = await queryRunner.manager.findOne<ApprovalItem>(
        ApprovalItem,
        findOneOption,
      );
    } else {
      approvalItem = await this.approvalItemsRepository.findOne(findOneOption);
    }
    if (!approvalItem) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} approval item.`,
      });
    }
    return approvalItem;
  }

  async removeApproveItem(
    params: FindApprovalItemDto,
    queryRunner?: QueryRunner,
  ): Promise<ApprovalItem> {
    const approvalItem = await this.findApprovalItem(params, queryRunner);
    const criteria = {
      uuid: approvalItem.uuid,
      sequenceNo: approvalItem.sequenceNo,
      profile: approvalItem.profile,
    };
    if (queryRunner) {
      await queryRunner.manager.softDelete(ApprovalItem, criteria);
      const removedApprovalItem =
        await queryRunner.manager.findOne<ApprovalItem>(ApprovalItem, {
          withDeleted: true,
          where: { uuid: approvalItem.uuid },
        });
      return removedApprovalItem;
    } else {
      await this.approvalItemsRepository.softDelete(criteria);
      const removedApprovalItem = await this.approvalItemsRepository.findOne({
        withDeleted: true,
        where: { uuid: approvalItem.uuid },
      });
      return removedApprovalItem;
    }
  }
}
