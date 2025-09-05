import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { ApprovalLine } from '../../handler/approval-lines/entities/approval-line.entity';
import { ApprovalLineWithRelationSelect } from '../../handler/approval-lines/constants/approval-line.relation-select';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';

export const findApprovalLine = async (
  approvalLineUUID: string,
  approvalLinesRepository: Repository<ApprovalLine>,
  queryRunner?: QueryRunner,
): Promise<ApprovalLine> => {
  const findOneOption: FindOneOptions<ApprovalLine> = {
    select: ApprovalLineWithRelationSelect,
    where: { uuid: approvalLineUUID },
    relations: {
      approvalItemList: true,
    },
  };
  let approvalLine: ApprovalLine;
  if (queryRunner) {
    approvalLine = await queryRunner.manager.findOne<ApprovalLine>(
      ApprovalLine,
      findOneOption,
    );
  } else {
    approvalLine = await approvalLinesRepository.findOne(findOneOption);
  }
  if (!approvalLine) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} approval line.`,
    });
  }
  return approvalLine;
};
