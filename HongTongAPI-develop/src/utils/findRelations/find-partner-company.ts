import { FindOneOptions, QueryRunner, Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { PartnerCompany } from '../../handler/partner-companies/entities/partner-company.entity';
import { PartnerCompanyDefaultSelect } from '../../handler/partner-companies/constants/partner-company.default-select';

export const findPartnerCompany = async (
  partnerCompanyUUID: string,
  partnerCompaniesRepository: Repository<PartnerCompany>,
  queryRunner?: QueryRunner,
): Promise<PartnerCompany> => {
  const findOneOption: FindOneOptions<PartnerCompany> = {
    select: PartnerCompanyDefaultSelect,
    where: { uuid: partnerCompanyUUID },
  };
  let partnerCompany: PartnerCompany;
  if (queryRunner) {
    partnerCompany = await queryRunner.manager.findOne<PartnerCompany>(
      PartnerCompany,
      findOneOption,
    );
  } else {
    partnerCompany = await partnerCompaniesRepository.findOne(findOneOption);
  }
  if (!partnerCompany) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
    });
  }
  return partnerCompany;
};

export const findPartnerCompanyWithDeleted = async (
  partnerCompanyUUID: string,
  partnerCompaniesRepository: Repository<PartnerCompany>,
  queryRunner?: QueryRunner,
): Promise<PartnerCompany> => {
  const findOneOption: FindOneOptions<PartnerCompany> = {
    withDeleted: true,
    select: PartnerCompanyDefaultSelect,
    where: { uuid: partnerCompanyUUID },
  };
  let partnerCompany: PartnerCompany;
  if (queryRunner) {
    partnerCompany = await queryRunner.manager.findOne<PartnerCompany>(
      PartnerCompany,
      findOneOption,
    );
  } else {
    partnerCompany = await partnerCompaniesRepository.findOne(findOneOption);
  }
  if (!partnerCompany) {
    throw new NotFoundException({
      message: `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
    });
  }
  return partnerCompany;
};
