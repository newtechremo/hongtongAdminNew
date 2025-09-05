import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import {
  FCM_QUEUE,
  FCM_QUEUE_PREFIX,
} from '../../constants/QueueNameConstants';
import { Job, Queue, WorkerOptions } from 'bullmq';
import { FcmService } from '../emergency-sirens/fcm.service';
import { UsersService } from '../users/users.service';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { RemoLogger } from '../../logger/RemoLogger';
import { BadRequestException, Inject } from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource, QueryRunner } from 'typeorm';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FcmTransactionEntity } from '../emergency-sirens/entities/fcm-transaction.entity';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { FindOneRetryFCMTransactionDto } from '../emergency-sirens/dto/find-fcm-transaction.dto';
import { FCMMulticastMessage } from '../emergency-sirens/dto/fcm-module-base.dto';
import { plainToInstance } from 'class-transformer';
import { Environment } from '../../utils/EnvValidator';
import { InjectFCMQueue } from '../../decorators/inject-queue.decorator';

const workerOptions: WorkerOptions = {
  concurrency: 1000,
  prefix: FCM_QUEUE_PREFIX,
} as any;
export type RetryAttemptSendFCMJobDataType<T> = {
  transactionUUID: string;
  jobSequenceNo: number;
  jobName: string;
  issuedAt: Date;
  executedAt?: Date;
};

@Processor(FCM_QUEUE, workerOptions)
export class FCMProcessor extends WorkerHost {
  private readonly LOG_LABEL = FCMProcessor.name;
  constructor(
    private readonly fcmService: FcmService,
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @InjectFCMQueue() private readonly queue: Queue,
  ) {
    super();
  }

  async process(
    job: Job<
      RetryAttemptSendFCMJobDataType<any>,
      RetryAttemptSendFCMJobDataType<any>,
      string
    >,
  ): Promise<{
    fcmTransaction: FcmTransactionEntity;
    isSendFCM: boolean;
    job: Job<
      RetryAttemptSendFCMJobDataType<any>,
      RetryAttemptSendFCMJobDataType<any>,
      string
    >;
  }> {
    this.logger.log(`Processing ${job.id}`);

    const nodeENV = this.configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const { transactionUUID, jobSequenceNo, jobName, issuedAt, executedAt } =
      job.data;
    const nextJobSequenceNo = jobSequenceNo + 1;

    await this.updateProgress(job, 10);
    const params = new FindOneRetryFCMTransactionDto({
      uuid: transactionUUID,
      isRetryTransaction: true,
    });
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner: QueryRunner) => {
        const fcmTransaction = await this.fcmService.getOneFCMTransaction(
          params,
          queryRunner,
        );
        if (!fcmTransaction)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid FCM Transaction UUID.`,
          });
        if (nextJobSequenceNo > 2) {
          return { fcmTransaction, isSendFCM: false, job };
        }
        /**
         * retry fcm send message
         */
        const retryTargetMessageInstances = plainToInstance(
          Array<FCMMulticastMessage<any>>,
          fcmTransaction.messages,
        );
        const sendResult = await this.fcmService.sendMulticastMessageList(
          retryTargetMessageInstances,
          dryRun,
          queryRunner,
          nextJobSequenceNo,
        );

        return { fcmTransaction, isSendFCM: true, job: sendResult.job };
      },
      getSerializedErrorHandler(this.logger),
    );
    await this.updateProgress(job, 100);
    return result;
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
    // console.log(job.returnvalue);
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

  onApplicationShutdown(signal?: string): Promise<void> {
    this.logger.log(`onApplicationShutdown ${signal}`);
    return super.onApplicationShutdown(signal);
  }

  async updateProgress(
    job: Job<
      RetryAttemptSendFCMJobDataType<any>,
      RetryAttemptSendFCMJobDataType<any>,
      string
    >,
    progress: number,
  ) {
    await job.updateProgress(progress);
  }
}
