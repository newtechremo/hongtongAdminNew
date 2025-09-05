import { Inject, Injectable } from '@nestjs/common';
import {
  DATA_SOURCE,
  PAYMENT_METHOD_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  DataSource,
  Equal,
  FindManyOptions,
  In,
  QueryRunner,
  Repository,
} from 'typeorm';
import { PaymentMethod } from './entities/payment-method.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { RemoLogger } from '../../logger/RemoLogger';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { instanceToPlain } from 'class-transformer';
import {
  FindOnePaymentMethodWithTongPlaceUUIDDto,
  FindPaymentMethodWithContractorUUIDDto,
  FindPaymentMethodWithTongPlaceUUIDDto,
} from './dto/find-payment-method.dto';
import {
  PaymentMethodWithTongPlaceDefaultSelect,
  PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect,
} from './constants/payment-method.relation-select';
import {
  DeletePaymentMethodWithContractorUUIDDto,
  DeletePaymentMethodWithTongPlaceUUIDDto,
} from './dto/delete-payment-method.dto';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';

@Injectable()
export class PaymentMethodService {
  constructor(
    @Inject(PAYMENT_METHOD_REPOSITORY)
    private paymentMethodRepository: Repository<PaymentMethod>,
    @Inject(TONG_PLACES_REPOSITORY)
    private tongPlaceRepository: Repository<TongPlace>,
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly logger: RemoLogger,
  ) {}
  createPaymentMethod(
    params: CreatePaymentMethodDto,
    queryRunner?: QueryRunner,
  ) {
    this.logger.verbose(
      `${PaymentMethodService.name} createPaymentMethod params: ${params}`,
    );
    const tongPlace = params.tongPlace;
    delete params.tongPlace;
    if (queryRunner) {
      const paymentMethod = queryRunner.manager.create(
        PaymentMethod,
        instanceToPlain(params),
      );
      paymentMethod.tongPlace = tongPlace;
      return queryRunner.manager.save(PaymentMethod, paymentMethod);
    }

    const paymentMethod = this.paymentMethodRepository.create(
      instanceToPlain(params),
    );
    paymentMethod.tongPlace = tongPlace;
    return paymentMethod.save();
  }
  findPaymentMethodWithTongPlaceUUID(
    params: FindPaymentMethodWithTongPlaceUUIDDto,
    isPrivate = true,
    queryRunner?: QueryRunner,
  ) {
    this.logger.verbose(
      `${PaymentMethodService.name} findPaymentMethodWithTongPlaceUUID params: ${params}`,
    );
    const findManyOptions: FindManyOptions<PaymentMethod> = {
      select: isPrivate
        ? PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect
        : PaymentMethodWithTongPlaceDefaultSelect,
      where: {
        tongPlace: params.uuid,
      },
      relations: {
        tongPlace: true,
      },
    };
    if (queryRunner) {
      return queryRunner.manager.find<PaymentMethod>(
        PaymentMethod,
        findManyOptions,
      );
    }
    return this.paymentMethodRepository.find(findManyOptions);
  }
  findOnePaymentMethodWithTongPlaceUUID(
    params: FindOnePaymentMethodWithTongPlaceUUIDDto,
    isPrivate = true,
    queryRunner?: QueryRunner,
  ) {
    this.logger.verbose(
      `${PaymentMethodService.name} findOnePaymentMethodWithTongPlaceUUID params: ${params}`,
    );

    const relations = params.withTongPlace
      ? {
          tongPlace: true,
        }
      : undefined;
    const findOneOptions: FindOneOptions<PaymentMethod> = {
      select: isPrivate
        ? PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect
        : PaymentMethodWithTongPlaceDefaultSelect,
      where: { tongPlace: params.uuid },
      relations,
    };
    if (queryRunner) {
      return queryRunner.manager.findOne<PaymentMethod>(
        PaymentMethod,
        findOneOptions,
      );
    }
    return this.paymentMethodRepository.findOne(findOneOptions);
  }
  async findPaymentMethodFromContractorUUID(
    params: FindPaymentMethodWithContractorUUIDDto,
    isPrivate = true,
    queryRunner?: QueryRunner,
  ) {
    this.logger.verbose(
      `${PaymentMethodService.name} findPaymentMethodFromContractorUUID params: ${params}`,
    );
    const tongPlaceListFindManyOptions: FindManyOptions<TongPlace> = {
      select: { uuid: true },
      where: { contractor: Equal(params.uuid) },
    };
    const paymentMethodFindManyOptions: FindManyOptions<PaymentMethod> = {
      select: isPrivate
        ? PaymentMethodWithTongPlaceWithOutBillingKeyDefaultSelect
        : PaymentMethodWithTongPlaceDefaultSelect,
      relations: {
        tongPlace: true,
      },
    };
    if (queryRunner) {
      const tongPlaceList = await queryRunner.manager.find(
        TongPlace,
        tongPlaceListFindManyOptions,
      );
      const tongPlaceUUIDList = tongPlaceList.map((place) => place.uuid);
      paymentMethodFindManyOptions.where = {
        tongPlace: In(tongPlaceUUIDList),
      };
      return queryRunner.manager.find<PaymentMethod>(
        PaymentMethod,
        paymentMethodFindManyOptions,
      );
    }
    const tongPlaceList = await this.tongPlaceRepository.find(
      tongPlaceListFindManyOptions,
    );
    const tongPlaceUUIDList = tongPlaceList.map((place) => place.uuid);
    paymentMethodFindManyOptions.where = {
      tongPlace: In(tongPlaceUUIDList),
    };
    return this.paymentMethodRepository.find(paymentMethodFindManyOptions);
  }
  async deletePaymentMethodWithTongPlaceUUID(
    params: DeletePaymentMethodWithTongPlaceUUIDDto,
    queryRunner?: QueryRunner,
  ) {
    this.logger.verbose(
      `${PaymentMethodService.name} deletePaymentMethodWithTongPlaceUUID params: ${params}`,
    );
    const criteria = {
      uuid: params.paymentMethodUUID,
      tongPlace: params.tongPlaceUUID,
    };
    if (queryRunner) {
      const { affected } = await queryRunner.manager.softDelete(
        PaymentMethod,
        criteria,
      );
      return !!affected;
    }
    const { affected } = await this.paymentMethodRepository.softDelete(
      criteria,
    );
    return !!affected;
  }
  async deletePaymentMethodFromContractorUUID(
    params: DeletePaymentMethodWithContractorUUIDDto,
    queryRunner?: QueryRunner,
  ) {
    this.logger.verbose(
      `${PaymentMethodService.name} deletePaymentMethodWithTongPlaceUUID params: ${params}`,
    );
    const tongPlaceListFindManyOptions: FindManyOptions<TongPlace> = {
      select: { uuid: true },
      where: { contractor: Equal(params.contractorUUID) },
    };
    if (queryRunner) {
      const tongPlaceList = await queryRunner.manager.find(
        TongPlace,
        tongPlaceListFindManyOptions,
      );
      const tongPlaceUUIDList = tongPlaceList.map((place) => place.uuid);
      const criteria = {
        tongPlace: In(tongPlaceUUIDList),
      };
      const { affected } = await queryRunner.manager.softDelete(
        PaymentMethod,
        criteria,
      );
      return affected;
    }
    const tongPlaceList = await this.tongPlaceRepository.find(
      tongPlaceListFindManyOptions,
    );
    const tongPlaceUUIDList = tongPlaceList.map((place) => place.uuid);
    const criteria = {
      tongPlace: In(tongPlaceUUIDList),
    };
    const { affected } = await this.paymentMethodRepository.softDelete(
      criteria,
    );
    return affected;
  }
}
