import { IsNull, MigrationInterface, Not, QueryRunner } from 'typeorm';
import { SubscribePlan } from '../entities/subscribe-plan.entity';
import { getKeysFromEnum } from '../../../utils/EnumUtil';
import {
  SubscriptionDuration,
  SubscriptionType,
} from '../enums/subscribe-plan.enum';
import { DefaultQuotaRecord } from '../../../settings/quota-constants';
import { createAtomicQuotaDTO } from '../utils/quota-dto-factory';
import { AtomicQuota } from '../../atomic-quota/entities/atomic-quota.entity';
import { SubscribePlanAtomicQuota } from '../../subscribe-plan-atomic-quota/entities/subscribe-plan-atomic-quota.entity';
import { instanceToPlain } from 'class-transformer';
import { OrganizationQuotaEnum } from '../../organization-quota/enums/organization-quota.enum';
import { ServiceQuotaEnum } from '../../service-quota/enums/service-quota.enum';
import { TOrganizationResourceKey } from '../../../types/quota-type';
import { TRemoSubscribePlanType } from '../../../types/goods/subscribe-plan-type';
import { CreateServiceQuotaDto } from '../../service-quota/dto/create-service-quota.dto';
import { ServiceQuota } from '../../service-quota/entities/service-quota.entity';
import { CreateOrganizationQuotaDto } from '../../organization-quota/dto/create-organization-quota.dto';
import { OrganizationQuota } from '../../organization-quota/entities/organization-quota.entity';
import { CreateSubscribePlanDto } from '../dto/create-subscribe-plan.dto';

export class SubscribePlanMigration1706001833511 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const SubscribePlanEntityTableName = 'subscribe_plan';
    const AtomicQuotaEntityTableName = 'atomic_quota';
    const SubscribePlanAtomicQuotaEntityTableName =
      'subscribe_plan_atomic_quota';
    const OrganizationQuotaEntityTableName = 'organization_quota';

    const DEFAULT_SUBSCRIBE_PLAN_NAMES = getKeysFromEnum(SubscriptionType);
    const [
      isSubscribePlanTableExist,
      isAtomicQuotaTableExist,
      isSubscribePlanAtomicQuotaTableExist,
      isOrganizationQuotaTableExist,
    ] = await Promise.all([
      queryRunner.hasTable(SubscribePlanEntityTableName),
      queryRunner.hasTable(AtomicQuotaEntityTableName),
      queryRunner.hasTable(SubscribePlanAtomicQuotaEntityTableName),
      queryRunner.hasTable(OrganizationQuotaEntityTableName),
    ]);
    if (!isSubscribePlanTableExist) {
      console.info(
        '해당 마이그레이션 코드는 SubscribePlan Entity 의 초기 데이터 세팅을 위한 스크립트입니다.' +
          'DB Sync 가 이뤄진 상태에서만 실행 되어야하며 단 한번 실행 이후(Revert 한 경우 제외)에는 실행이 안되야 합니다.',
      );
      return;
    }
    if (!isAtomicQuotaTableExist) {
      console.info(
        '해당 마이그레이션 코드는 AtomicQuota Entity 의 초기 데이터 세팅을 위한 스크립트입니다.' +
          'DB Sync 가 이뤄진 상태에서만 실행 되어야하며 단 한번 실행 이후(Revert 한 경우 제외)에는 실행이 안되야 합니다.',
      );
      return;
    }
    if (!isSubscribePlanAtomicQuotaTableExist) {
      console.info(
        '해당 마이그레이션 코드는 SubscribePlanAtomicQuota Entity 의 초기 데이터 세팅을 위한 스크립트입니다.' +
          'DB Sync 가 이뤄진 상태에서만 실행 되어야하며 단 한번 실행 이후(Revert 한 경우 제외)에는 실행이 안되야 합니다.',
      );
      return;
    }
    if (!isOrganizationQuotaTableExist) {
      console.info(
        '해당 마이그레이션 코드는 OrganizationQuota Entity 의 초기 데이터 세팅을 위한 스크립트입니다.' +
          'DB Sync 가 이뤄진 상태에서만 실행 되어야하며 단 한번 실행 이후(Revert 한 경우 제외)에는 실행이 안되야 합니다.',
      );
      return;
    }
    const organizationQuotas = [];
    for (const organizationKey of getKeysFromEnum(OrganizationQuotaEnum)) {
      const organizationQuotaDTO = new CreateOrganizationQuotaDto();
      organizationQuotaDTO.type = organizationKey as TOrganizationResourceKey;
      organizationQuotaDTO.atomicQuota = [];
      const organizationQuota = queryRunner.manager.create(
        OrganizationQuota,
        instanceToPlain(organizationQuotaDTO),
      );
      for (const serviceKey of getKeysFromEnum(ServiceQuotaEnum)) {
        const serviceQuotaDTO = new CreateServiceQuotaDto();
        serviceQuotaDTO.type = serviceKey;
        serviceQuotaDTO.atomicQuota = [];
        const serviceQuota = queryRunner.manager.create(
          ServiceQuota,
          instanceToPlain(serviceQuotaDTO),
        );
        for (const planKey of getKeysFromEnum(SubscriptionType)) {
          const createResult = createAtomicQuotaDTO(
            DefaultQuotaRecord,
            organizationKey as TOrganizationResourceKey,
            serviceKey,
            planKey as TRemoSubscribePlanType,
          );
          if (!createResult) continue;
          const { createSubscribePlanAtomicQuotaDto, childDTOList } =
            createResult;
          const Contractor_Storage_Basic_Quota = queryRunner.manager.create(
            SubscribePlanAtomicQuota,
            instanceToPlain(createSubscribePlanAtomicQuotaDto),
          );
          const Contractor_Storage_Basic_Atomic_Quota =
            queryRunner.manager.create(
              AtomicQuota,
              childDTOList.map((dto) => instanceToPlain(dto)),
            );
          const savedAtomicQuota = await Promise.all(
            Contractor_Storage_Basic_Atomic_Quota.map((quota) => quota.save()),
          );
          Contractor_Storage_Basic_Quota.atomicQuota = [...savedAtomicQuota];
          const planQuota = await Contractor_Storage_Basic_Quota.save();
          serviceQuota.atomicQuota.push(planQuota);
        }
        await serviceQuota.save();
        organizationQuota.atomicQuota.push(serviceQuota);
      }
      await organizationQuota.save();
      organizationQuotas.push(organizationQuota);
    }
    const createSubscribePlanPromotionDto = new CreateSubscribePlanDto();
    createSubscribePlanPromotionDto.name = '2023 연간 구독 PROMOTION 상품.';
    createSubscribePlanPromotionDto.price = 0;
    createSubscribePlanPromotionDto.duration = SubscriptionDuration.Annual;
    createSubscribePlanPromotionDto.description = 'test subscribe plan';
    const subscribePlanPromotion = queryRunner.manager.create(
      SubscribePlan,
      instanceToPlain(createSubscribePlanPromotionDto),
    );
    subscribePlanPromotion.quota = organizationQuotas;
    await subscribePlanPromotion.save();
    const createSubscribePlanStandardDto = new CreateSubscribePlanDto();
    createSubscribePlanStandardDto.name = '2023 연간 구독 Standard 상품.';
    createSubscribePlanStandardDto.price = 77000;
    createSubscribePlanStandardDto.duration = SubscriptionDuration.Annual;
    createSubscribePlanStandardDto.description = 'test subscribe plan';
    const subscribePlanStandard = queryRunner.manager.create(
      SubscribePlan,
      instanceToPlain(createSubscribePlanStandardDto),
    );
    subscribePlanStandard.quota = organizationQuotas;
    await subscribePlanStandard.save();

    const createSubscribePlanProDto = new CreateSubscribePlanDto();
    createSubscribePlanProDto.name = '2023 연간 구독 PRO 상품.';
    createSubscribePlanProDto.price = 143000;
    createSubscribePlanProDto.duration = SubscriptionDuration.Annual;
    createSubscribePlanProDto.description = 'test subscribe plan';
    const subscribePlanPro = queryRunner.manager.create(
      SubscribePlan,
      instanceToPlain(createSubscribePlanProDto),
    );
    subscribePlanPro.quota = organizationQuotas;
    await subscribePlanPro.save();
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const [
      existSubscribePlan,
      existOrganizationQuota,
      existServiceQuota,
      existSubscribePlanAtomicQuota,
      existAtomicQuota,
    ] = await Promise.all([
      queryRunner.manager.find(SubscribePlan, {
        where: { uuid: Not(IsNull()) },
      }),
      queryRunner.manager.find(OrganizationQuota, {
        where: { uuid: Not(IsNull()) },
      }),
      queryRunner.manager.find(ServiceQuota, {
        where: {
          uuid: Not(IsNull()),
        },
      }),
      queryRunner.manager.find(SubscribePlanAtomicQuota, {
        where: { uuid: Not(IsNull()) },
      }),
      queryRunner.manager.find(AtomicQuota, {
        where: { uuid: Not(IsNull()) },
      }),
    ]);

    await queryRunner.manager.remove(existAtomicQuota, {});
    await queryRunner.manager.remove(existSubscribePlanAtomicQuota, {});
    await queryRunner.manager.remove(existServiceQuota, {});
    await queryRunner.manager.remove(existOrganizationQuota, {});
    await queryRunner.manager.remove(existSubscribePlan, {});
  }
}
