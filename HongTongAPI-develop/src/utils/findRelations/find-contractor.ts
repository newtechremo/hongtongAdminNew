import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { Contractor } from '../../handler/contractors/entities/contractor.entity';
import { ContractorDefaultSelect } from '../../handler/contractors/constants/contractor.default-select';

export const findContractor = async (
  contractorUUID: string,
  contractorsRepository: Repository<Contractor>,
  queryRunner?: QueryRunner,
): Promise<Contractor> => {
  const findOneOption: FindOneOptions<Contractor> = {
    select: ContractorDefaultSelect,
    where: { uuid: contractorUUID },
  };
  let contractor: Contractor;
  if (queryRunner) {
    contractor = await queryRunner.manager.findOne<Contractor>(
      Contractor,
      findOneOption,
    );
  } else {
    contractor = await contractorsRepository.findOne(findOneOption);
  }
  if (!contractor) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
    });
  }
  return contractor;
};
