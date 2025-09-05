import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateConsentLinkDto } from './dto/create-consent-link.dto';
import { UpdateConsentLinkDto } from './dto/update-consent-link.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { CONSENT_LINKS_REPOSITORY } from '../../constants/ProvideConstants';
import { QueryRunner, Repository } from 'typeorm';
import { ConsentLink } from './entities/consent-link.entity';
import { validate } from 'class-validator';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { instanceToPlain } from 'class-transformer';

@Injectable()
export class ConsentLinksService {
  constructor(
    @Inject(CONSENT_LINKS_REPOSITORY)
    private readonly consentLinksRepository: Repository<ConsentLink>,
  ) {}
  async create(
    createConsentLinkDto: CreateConsentLinkDto,
    queryRunner?: QueryRunner,
  ) {
    const isErrors = await validate(createConsentLinkDto);
    if (isErrors.length)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid parameter`,
        errors: isErrors,
      });
    const transactionUUID = generateUUID();
    const pickForCreateParams =
      createConsentLinkDto.createUserWithShortURLList.map((dto) => {
        const data = {
          transactionUUID,
          state: createConsentLinkDto.state,
          stateIndex: createConsentLinkDto.stateIndex,
        };
        const plain = instanceToPlain(dto);
        Object.entries(plain).forEach(([key, value]) => {
          if (
            key === 'phone' ||
            key === 'locale' ||
            key === 'tongPlaceUUID' ||
            key === 'contractorUUID' ||
            key === 'partnerCompanyUUID' ||
            key === 'teamUUID' ||
            key === 'jobTitleUUID' ||
            key === 'role' ||
            key === 'nationality' ||
            key === 'gender' ||
            key === 'birthDay' ||
            key === 'name' ||
            key === 'affiliatedCompany' ||
            key === 'affiliatedCompanyType'
          ) {
            data[key] = value;
          }
        });
        return data;
      });
    if (queryRunner) {
      const consentLinkEntities = queryRunner.manager.create(
        ConsentLink,
        pickForCreateParams,
      );
      return await queryRunner.manager.save(ConsentLink, consentLinkEntities);
    }
    const consentLinkEntities =
      this.consentLinksRepository.create(pickForCreateParams);
    return await this.consentLinksRepository.save(consentLinkEntities);
  }

  findAll() {
    return `This action returns all consentLinks`;
  }

  findOne(id: number) {
    return `This action returns a #${id} consentLink`;
  }

  update(id: number, updateConsentLinkDto: UpdateConsentLinkDto) {
    return `This action updates a #${id} consentLink`;
  }

  remove(id: number) {
    return `This action removes a #${id} consentLink`;
  }
}
