import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { Document } from '../../handler/documents/entities/document.entity';
import { DocumentDefaultSelect } from '../../handler/documents/constants/document.default-select';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';

export const findDocument = async (
  documentUUID: string,
  documentsRepository: Repository<Document>,
  queryRunner?: QueryRunner,
) => {
  const findOneOption: FindOneOptions<Document> = {
    select: DocumentDefaultSelect,
    where: { uuid: documentUUID },
  };
  let document: Document;
  if (queryRunner) {
    document = await queryRunner.manager.findOne<Document>(
      Document,
      findOneOption,
    );
  } else {
    document = await documentsRepository.findOne(findOneOption);
  }
  if (!document) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} document.`,
    });
  }
  return document;
};
