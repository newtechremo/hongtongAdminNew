import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import {
  INITIALIZATION_QUEUE,
  INITIALIZATION_QUEUE_PREFIX,
} from '../../constants/QueueNameConstants';
import { Job, Queue, WorkerOptions } from 'bullmq';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { ContractorsService } from '../contractors/contractors.service';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';
import { RemoLogger } from '../../logger/RemoLogger';
import { Inject, InternalServerErrorException } from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource, QueryRunner } from 'typeorm';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { INITIALIZATION_STATE } from '../../settings/QuotaManager';
import { INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import {
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  CreateDefaultContractorRiskCategoryParamsDto,
  CreateDefaultTongPlaceRiskCategoryParamsDto,
} from '../risk-categories/dto/create-risk-category.dto';
import {
  generateContractorInitializationOption,
  generateTongPlaceInitializationOption,
} from './utils/generate-options';
import { FcmService } from '../emergency-sirens/fcm.service';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from '../emergency-sirens/dto/fcm-module-base.dto';
import { CreateFCMMessageTypeDto } from '../emergency-sirens/dto/create-fcm-notification.dto';
import { FcmMessageTypeEnum } from '../emergency-sirens/enum/fcm-message.enum';
import { UsersService } from '../users/users.service';
import { PermissionsService } from '../permissions/permissions.service';
import { OrganizationQuotaEnum } from '../organization-quota/enums/organization-quota.enum';
import { User } from '../users/entities/user.entity';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { Environment } from '../../utils/EnvValidator';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  SendContractorInitializationStateDto,
  SendTongPlaceInitializationStateDto,
} from './dto/send-initialization-state.dto';
import { InjectInitializationQueue } from '../../decorators/inject-queue.decorator';

const workerOptions: WorkerOptions = {
  concurrency: 1000,
  prefix: INITIALIZATION_QUEUE_PREFIX,
} as any;
export const InitializationTypeEnum = {
  Team: 'Team',
  JobTitle: 'JobTitle',
  RiskAssessment: 'RiskAssessment',
} as const;

export const InitializationStepEnum = {
  0: 'JobTitle',
  1: 'Team',
  2: 'RiskAssessment',
  JobTitle: 0,
  Team: 1,
  RiskAssessment: 2,
} as const;
export type TongPlaceInitializationJobParamType = {
  tongPlace: TongPlace;
};
export type ContractorInitializationJobParamType = {
  contractor: Contractor;
};
export type InitializationJobDataType = {
  tongPlaceInitParam?: TongPlaceInitializationJobParamType;
  contractorInitParam?: ContractorInitializationJobParamType;
  initializationType: keyof typeof InitializationTypeEnum;
};
export type InitializationJobReturnType = {
  tongPlaceResult?: INITIALIZATION_STATE;
  contractorResult?: INITIALIZATION_STATE;
  nextInitJobStep: keyof typeof InitializationTypeEnum | null;
};
export type InitializationJobType = Job<
  InitializationJobDataType,
  InitializationJobReturnType
>;

@Processor(INITIALIZATION_QUEUE, workerOptions)
export class InitializationProcessor extends WorkerHost {
  constructor(
    private readonly usersService: UsersService,
    private readonly permissionsService: PermissionsService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly contractorsService: ContractorsService,
    private readonly teamsService: TeamsService,
    private readonly jobTitlesService: JobTitlesService,
    private readonly riskCategoriesService: RiskCategoriesService,
    private readonly fcmService: FcmService,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @InjectInitializationQueue() private readonly queue: Queue,
  ) {
    super();
  }

  async process(
    job: InitializationJobType,
  ): Promise<InitializationJobReturnType> {
    const { id, data } = job;
    const isContractorJobToken = 'Contractor';
    const isTongPlaceJobToken = 'TongPlace';
    const idElements = id.split('-');
    const jobTargetResourceTypeToken = idElements[0];
    const initJobType = data.initializationType;
    if (jobTargetResourceTypeToken === isContractorJobToken) {
      const { initResult, nextInitJobStep } =
        await executeQueryAndOperationWithTransaction(
          this.dataSource,
          async (queryRunner, session) => {
            const initResult = await this.getInitializationTask(
              jobTargetResourceTypeToken,
              initJobType,
              data.contractorInitParam.contractor,
              queryRunner,
            );
            if (
              initResult !== INITIALIZATION_STATE.RISK_ASSESSMENT_INITIALIZED
            ) {
              await queryRunner.manager.update(
                Contractor,
                { uuid: data.contractorInitParam.contractor.uuid },
                { initializationState: initResult },
              );
            } else {
              await queryRunner.manager.update(
                Contractor,
                { uuid: data.contractorInitParam.contractor.uuid },
                { initializationState: INITIALIZATION_STATE.ALL_INITIALIZED },
              );
            }
            const nextInitJobStep =
              InitializationStepEnum[InitializationStepEnum[initJobType] + 1];
            this.logger.debug(
              `Contractor nextInitJobStep ${nextInitJobStep} initJobType ${initJobType} initResult ${initResult}`,
            );

            return {
              initResult,
              nextInitJobStep: nextInitJobStep ? nextInitJobStep : null,
            };
          },
          getSerializedErrorHandler(this.logger),
        );
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          await this.sendInitStateFCMMulticastMessage(
            jobTargetResourceTypeToken,
            data,
            initJobType,
            initResult,
            queryRunner,
          );
        },
        getSerializedErrorHandler(this.logger),
      );
      return Promise.resolve({
        contractorResult: initResult,
        nextInitJobStep,
      });
    } else if (jobTargetResourceTypeToken === isTongPlaceJobToken) {
      this.logger.debug(`job is TongPlace ${initJobType} initialization Job`);

      const { initResult, nextInitJobStep } =
        await executeQueryAndOperationWithTransaction(
          this.dataSource,
          async (queryRunner, session) => {
            const initResult = await this.getInitializationTask(
              jobTargetResourceTypeToken,
              initJobType,
              data.tongPlaceInitParam.tongPlace,
              queryRunner,
            );
            if (
              initResult !== INITIALIZATION_STATE.RISK_ASSESSMENT_INITIALIZED
            ) {
              await queryRunner.manager.update(
                TongPlace,
                { uuid: data.tongPlaceInitParam.tongPlace.uuid },
                { initializationState: initResult },
              );
            } else {
              await queryRunner.manager.update(
                TongPlace,
                { uuid: data.tongPlaceInitParam.tongPlace.uuid },
                { initializationState: INITIALIZATION_STATE.ALL_INITIALIZED },
              );
            }
            const nextInitJobStep =
              InitializationStepEnum[InitializationStepEnum[initJobType] + 1];
            this.logger.debug(
              `TongPlace nextInitJobStep ${nextInitJobStep} initJobType ${initJobType} initResult ${initResult}`,
            );
            return {
              initResult,
              nextInitJobStep: nextInitJobStep ? nextInitJobStep : null,
            };
          },
          getSerializedErrorHandler(this.logger),
        );
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          await this.sendInitStateFCMMulticastMessage(
            jobTargetResourceTypeToken,
            data,
            initJobType,
            initResult,
            queryRunner,
          );
        },
        getSerializedErrorHandler(this.logger),
      );
      return Promise.resolve({
        tongPlaceResult: initResult,
        nextInitJobStep,
      });
    }
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} InitializationProcessor unsupported Organization Resource`,
    });
  }

  async getJobTitleInitializationTask(
    jobToken: 'Contractor' | 'TongPlace',
    organizationResource: Contractor & TongPlace,
    queryRunner: QueryRunner,
  ) {
    return jobToken === 'Contractor'
      ? this.jobTitlesService.createContractorDefaultJobTitles(
          organizationResource,
          queryRunner,
        )
      : this.jobTitlesService.createTongPLaceDefaultJobTitles(
          organizationResource,
          queryRunner,
        );
  }

  async getTeamInitializationTask(
    jobToken: 'Contractor' | 'TongPlace',
    organizationResource: Contractor & TongPlace,
    queryRunner: QueryRunner,
  ) {
    return jobToken === 'Contractor'
      ? this.teamsService.createContractorDefaultTeam(
          organizationResource,
          organizationResource.ownerUUID,
          queryRunner,
        )
      : this.teamsService.createTongPlaceDefaultTeam(
          organizationResource,
          organizationResource.ownerUUID,
          queryRunner,
        );
  }

  async getRiskAssessmentInitializationTask(
    jobToken: 'Contractor' | 'TongPlace',
    organizationResource: Contractor & TongPlace,
    queryRunner: QueryRunner,
  ) {
    if (jobToken === 'Contractor') {
      const createDefaultContractorRiskCategoryParamsDto =
        new CreateDefaultContractorRiskCategoryParamsDto();
      createDefaultContractorRiskCategoryParamsDto.contractorUUID =
        organizationResource.uuid;
      createDefaultContractorRiskCategoryParamsDto.default = true;
      return this.riskCategoriesService.saveDefaultAllRiskCategories(
        createDefaultContractorRiskCategoryParamsDto,
        queryRunner,
      );
    }
    const createDefaultTongPlaceRiskCategoryParamsDto =
      new CreateDefaultTongPlaceRiskCategoryParamsDto();
    createDefaultTongPlaceRiskCategoryParamsDto.tongPlaceUUID =
      organizationResource.uuid;
    createDefaultTongPlaceRiskCategoryParamsDto.default = true;
    return this.riskCategoriesService.saveDefaultAllRiskCategories(
      createDefaultTongPlaceRiskCategoryParamsDto,
      queryRunner,
    );
  }

  async getInitializationTask(
    jobToken: 'Contractor' | 'TongPlace',
    initJobType: keyof typeof InitializationTypeEnum,
    organizationResource: any,
    queryRunner: QueryRunner,
  ): Promise<INITIALIZATION_STATE> {
    if (initJobType === InitializationTypeEnum.JobTitle) {
      await this.getJobTitleInitializationTask(
        jobToken,
        organizationResource,
        queryRunner,
      );
      return INITIALIZATION_STATE.JOB_TITLE_INITIALIZED;
    } else if (initJobType === InitializationTypeEnum.Team) {
      await this.getTeamInitializationTask(
        jobToken,
        organizationResource,
        queryRunner,
      );
      return INITIALIZATION_STATE.TEAM_INITIALIZED;
    } else if (initJobType === InitializationTypeEnum.RiskAssessment) {
      await this.getRiskAssessmentInitializationTask(
        jobToken,
        organizationResource,
        queryRunner,
      );
      return INITIALIZATION_STATE.RISK_ASSESSMENT_INITIALIZED;
    }
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} InitializationProcessor unsupported initialization job type`,
    });
  }

  @OnWorkerEvent('ready')
  async onReady() {
    this.logger.log(`Ready Worker`);
  }

  @OnWorkerEvent('resumed')
  async onResume() {
    this.logger.log(`Resume Worker`);
  }

  @OnWorkerEvent('stalled')
  async onStalled(jobId: string, prev: string) {
    this.logger.log(`Stalled jobId: ${jobId} prev: ${prev}`);
  }

  @OnWorkerEvent('active')
  async onActive(job: Job) {
    this.logger.log(`Active ${job.id}`);
    await job.updateProgress(0);
  }

  @OnWorkerEvent('completed')
  async onCompleted({ id }: Job) {
    this.logger.log(`Completed ${id}`);
    const job = await Job.fromId(this.queue, id);
    const { data } = job;
    const isContractorJobToken = 'Contractor';
    const isTongPlaceJobToken = 'TongPlace';
    const idElements = id.split('-');
    const jobTargetResourceTypeToken = idElements[0];
    if (jobTargetResourceTypeToken === isContractorJobToken) {
      if (job.returnvalue.nextInitJobStep) {
        /**
         * Add Next init job.
         */
        data.initializationType = job.returnvalue.nextInitJobStep;
        const contractorInitJobOptions = generateContractorInitializationOption(
          data.contractorInitParam.contractor,
          job.returnvalue.nextInitJobStep,
        );
        const newJob = await this.queue.add(
          contractorInitJobOptions.jobName,
          contractorInitJobOptions.jobData,
          contractorInitJobOptions.jobOptions,
        );
        return newJob;
      }
      /**
       * 새로운 작업 등록이 필요하지 않은 경우임.
       */
      return;
    } else if (jobTargetResourceTypeToken === isTongPlaceJobToken) {
      if (job.returnvalue.nextInitJobStep) {
        /**
         * Add Next init job.
         */
        data.initializationType = job.returnvalue.nextInitJobStep;
        const tongPlaceInitJobOptions = generateTongPlaceInitializationOption(
          data.tongPlaceInitParam.tongPlace,
          job.returnvalue.nextInitJobStep,
        );
        const newJob = await this.queue.add(
          tongPlaceInitJobOptions.jobName,
          tongPlaceInitJobOptions.jobData,
          tongPlaceInitJobOptions.jobOptions,
        );
        return newJob;
      }
      /**
       * 새로운 작업 등록이 필요하지 않은 경우임.
       */
      return;
    }
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} InitializationProcessor unsupported Organization Resource`,
    });
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job) {
    this.logger.log(`Failed ${job.id}`);
  }

  @OnWorkerEvent('paused')
  async onPause() {
    this.logger.log(`Paused Worker`);
  }

  @OnWorkerEvent('closing')
  async onClosing(msg: string) {
    this.logger.log(`Closing Worker msg: ${msg}`);
  }

  @OnWorkerEvent('closed')
  async onClosed() {
    this.logger.log(`Closed Worker`);
  }

  private async sendInitStateFCMMulticastMessage(
    jobTargetResourceTypeToken: 'Contractor' | 'TongPlace',
    data: InitializationJobDataType,
    initJobType: 'RiskAssessment' | 'Team' | 'JobTitle',
    initResult: INITIALIZATION_STATE,
    queryRunner: QueryRunner,
  ) {
    const nodeENV = this.configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    if (dryRun) {
      return generateUUID();
    }
    const { permissions } =
      await this.permissionsService.findAllParticipatedPermissionByOrgUUID(
        jobTargetResourceTypeToken === 'Contractor'
          ? data.contractorInitParam.contractor.uuid
          : data.tongPlaceInitParam.tongPlace.uuid,
        jobTargetResourceTypeToken === 'Contractor'
          ? OrganizationQuotaEnum.Contractor
          : OrganizationQuotaEnum.TongPlace,
        queryRunner,
      );

    const androidDeviceToken = (permissions as any[])
      .filter((permission: any) => (permission.user as User).deviceToken)
      .map((permission: any) => (permission.user as User).deviceToken);
    const appleDeviceToken = (permissions as any[])
      .filter((permission) => (permission.user as User).appleDeviceToken)
      .map((permission) => (permission.user as User).appleDeviceToken);
    const webDeviceToken = (permissions as any[])
      .filter((permission) => (permission.user as User).webDeviceToken)
      .map((permission) => (permission.user as User).webDeviceToken);
    const deviceTokenList = [].concat(
      androidDeviceToken,
      appleDeviceToken,
      webDeviceToken,
    );
    if (deviceTokenList.length) {
      const createMessage =
        jobTargetResourceTypeToken === 'Contractor'
          ? new CreateFCMMessageDto<Contractor>()
          : new CreateFCMMessageDto<TongPlace>();
      const dataPayloadDto =
        jobTargetResourceTypeToken === 'Contractor'
          ? new SendContractorInitializationStateDto({
              resourceType: jobTargetResourceTypeToken,
              data: data.contractorInitParam.contractor,
            })
          : new SendTongPlaceInitializationStateDto({
              resourceType: jobTargetResourceTypeToken,
              data: data.tongPlaceInitParam.tongPlace,
            });
      createMessage.notification = {
        title: `초기화 완료.`,
        body:
          jobTargetResourceTypeToken === 'Contractor'
            ? `시공사 ${initJobType} 초기화 완료`
            : `현장 ${initJobType} 초기화 완료`,
      };
      createMessage.webpush = {
        notification: {
          title: `초기화 완료.`,
          body:
            jobTargetResourceTypeToken === 'Contractor'
              ? `시공사 ${initJobType} 초기화 완료`
              : `현장 ${initJobType} 초기화 완료`,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      createMessage.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: {
              title: '초기화 완료',
              subtitle:
                jobTargetResourceTypeToken === 'Contractor'
                  ? `시공사 ${initJobType} 초기화 완료`
                  : `현장 ${initJobType} 초기화 완료`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
          },
          data: dataPayloadDto,
        },
      };
      createMessage.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: '초기화 완료',
          body:
            jobTargetResourceTypeToken === 'Contractor'
              ? `시공사 ${initJobType} 초기화 완료`
              : `현장 ${initJobType} 초기화 완료`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      const createMessageTypeParam = new CreateFCMMessageTypeDto();
      createMessageTypeParam.tokens = deviceTokenList;
      if (jobTargetResourceTypeToken === 'Contractor') {
        const message = (await this.fcmService.generateFCMMessage(
          createMessage,
          createMessageTypeParam,
          FcmMessageTypeEnum.MULTICAST,
        )) as FCMMulticastMessage<Contractor>;
        await this.fcmService.sendMulticastMessageList(
          [message],
          dryRun,
          null,
          0,
        );
      }
      const message = (await this.fcmService.generateFCMMessage(
        createMessage,
        createMessageTypeParam,
        FcmMessageTypeEnum.MULTICAST,
      )) as FCMMulticastMessage<TongPlace>;
      await this.fcmService.sendMulticastMessageList(
        [message],
        dryRun,
        null,
        0,
      );
    }
  }
}
