import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { CreateTongPlacesTransactionEntity } from '../../handler/create-tong-places-transaction/entities/create-tong-places-transaction.entity';
import { CreateTongPlacesTransactionDefaultSelect } from '../../handler/create-tong-places-transaction/constants/create-tong-places-transaction.default-select';

export const findCreateTongPlaceTransaction = async (
  createTongPlaceTransactionUUID: string,
  createTongPlaceTransactionsRepository: Repository<CreateTongPlacesTransactionEntity>,
  queryRunner?: QueryRunner,
): Promise<CreateTongPlacesTransactionEntity> => {
  const findOneOption: FindOneOptions<CreateTongPlacesTransactionEntity> = {
    select: CreateTongPlacesTransactionDefaultSelect,
    where: { uuid: createTongPlaceTransactionUUID },
  };
  let createTongPlaceTransaction: CreateTongPlacesTransactionEntity;
  if (queryRunner) {
    createTongPlaceTransaction =
      await queryRunner.manager.findOne<CreateTongPlacesTransactionEntity>(
        CreateTongPlacesTransactionEntity,
        findOneOption,
      );
  } else {
    createTongPlaceTransaction =
      await createTongPlaceTransactionsRepository.findOne(findOneOption);
  }
  if (!createTongPlaceTransaction) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} createTongPlaceTransaction.`,
    });
  }
  return createTongPlaceTransaction;
};
