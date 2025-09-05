import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job, JobsOptions, Queue, WorkerOptions } from 'bullmq';
import {
  TONG_PLACE_STATE_QUEUE,
  TONG_PLACE_STATE_QUEUE_PREFIX,
} from '../../constants/QueueNameConstants';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { Inject } from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource, QueryRunner } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { RemoLogger } from '../../logger/RemoLogger';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { generateTongPlaceStateJobId } from '../../utils/UUIDUtils';
import {
  PERMISSION_STATE,
  PermissionStateType,
} from '../../settings/QuotaManager';
import { differenceInMilliseconds } from 'date-fns';
import {
  TongPlaceStateEnum,
  TongPlaceStateType,
} from '../tong-places/enum/tong-place-state.enum';
import { InjectTongPlaceStateQueue } from '../../decorators/inject-queue.decorator';

// export const InjectTongPlaceStateQueue = (): ParameterDecorator =>
//   InjectQueue(TONG_PLACE_STATE_QUEUE);
const workerOptions: WorkerOptions = {
  concurrency: 1000,
  prefix: TONG_PLACE_STATE_QUEUE_PREFIX,
} as any;
export type TongPlaceStateJobItemType = {
  tongPlace: TongPlace;
  jobName: string;
};

export enum TongPlaceStateJobProcessState {
  NOT_STARTED = 'NOT_STARTED',
  IN_OPERATION = 'IN_OPERATION',
  STOPPED = 'STOPPED',
  COMPLETED = 'COMPLETED',
  REQUESTED = 'REQUESTED',
  DISALLOWED = 'DISALLOWED',
}

export type TongPlaceStateTransactionResultType = {
  message: string;
};

export const generateTongPlaceStateJobOptions = (
  jobId: string,
  tongPlaceState: TongPlaceStateType,
  constructionStartDate: Date,
  constructionEndDate: Date,
  now: Date,
): JobsOptions => {
  let delay;
  if (tongPlaceState === TongPlaceStateEnum.NOT_STARTED) {
    delay = differenceInMilliseconds(constructionStartDate, now);
  } else if (tongPlaceState === TongPlaceStateEnum.IN_OPERATION) {
    delay = differenceInMilliseconds(constructionEndDate, now);
  }
  return {
    jobId,
    delay,
    removeOnComplete: {
      age: 3600 * 24 * 365 * 3, // keep up to 3 year
      count: 1000, // keep up to 1000 jobs
    },
    removeOnFail: {
      age: 3600 * 24 * 365 * 3, // keep up to 3 year
      count: 1000,
    },
  };
};

// jobName: `${tongPlace.name}-${tongPlace.uuid}`
// jobId: `${tongPlace.uuid}|${tongPlace.id}|${state}`
@Processor(TONG_PLACE_STATE_QUEUE, workerOptions)
export class TongPlaceStateProcessor extends WorkerHost {
  constructor(
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private tongPlacesService: TongPlacesService,
    @InjectTongPlaceStateQueue() private readonly queue: Queue,
  ) {
    super();
  }

  async process(
    job: Job<TongPlaceStateJobItemType, TongPlaceStateJobItemType, string>,
  ): Promise<any> {
    this.logger.log(`Processing ${job.id}`);
    await this.updateProgress(job, 0);
    const { tongPlace, jobName } = job.data;
    const isTongPlaceAllowed = this.checkIsTongPlaceAllowed(
      tongPlace.allowState,
    );
    if (tongPlace.constructionStartDate) {
      tongPlace.constructionStartDate = new Date(
        tongPlace.constructionStartDate,
      );
    }
    if (tongPlace.constructionEndDate) {
      tongPlace.constructionEndDate = new Date(tongPlace.constructionEndDate);
    }
    await this.updateProgress(job, 10);
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.processTongPlaceStateQueue(
          tongPlace,
          job,
          isTongPlaceAllowed,
          jobName,
          queryRunner,
        );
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

  async processTongPlaceStateQueue(
    tongPlace: TongPlace,
    job: Job<TongPlaceStateJobItemType, TongPlaceStateJobItemType, string>,
    isTongPlaceAllowed: boolean,
    jobName: string,
    queryRunner?: QueryRunner,
  ): Promise<TongPlaceStateTransactionResultType> {
    const now = new Date();
    // 현장이 승인된 현장일때
    if (isTongPlaceAllowed === true) {
      const updatedStateTongPlace =
        await this.tongPlacesService.updateTongPlaceStateFromFindAPI(
          tongPlace,
          queryRunner,
        );
      const jobOptions: JobsOptions = generateTongPlaceStateJobOptions(
        generateTongPlaceStateJobId(
          updatedStateTongPlace,
          updatedStateTongPlace.state,
        ),
        updatedStateTongPlace.state,
        new Date(updatedStateTongPlace.constructionStartDate),
        new Date(updatedStateTongPlace.constructionEndDate),
        now,
      );
      if (updatedStateTongPlace.state === TongPlaceStateEnum.NOT_STARTED) {
        // 공사 시작 queue 등록
        await this.queue.add(`${jobName}`, job.data, jobOptions);
        this.logger.log(`NOT_STARTED tong place add IN_OPERATION queue.`);
        return {
          message: `${updatedStateTongPlace.name} add IN_OPERATION queue.`,
        };
      } else if (
        updatedStateTongPlace.state === TongPlaceStateEnum.IN_OPERATION
      ) {
        // 공사 종료 queue 등록
        await this.queue.add(`${jobName}`, job.data, jobOptions);
        this.logger.log(`IN_OPERATION tong place add COMPLETED queue.`);
        return {
          message: `${updatedStateTongPlace.name} add COMPLETED queue.`,
        };
      } else {
        return {
          message: `${updatedStateTongPlace.state} ${updatedStateTongPlace.name} not need add queue.`,
        };
      }
    } else {
      return { message: `${tongPlace.name} not allowed.` };
    }
  }

  async updateProgress(
    job: Job<TongPlaceStateJobItemType, TongPlaceStateJobItemType, string>,
    progress: number,
  ) {
    await job.updateProgress(progress);
  }

  checkIsTongPlaceAllowed(allowState: PermissionStateType) {
    return allowState === PERMISSION_STATE.ALLOWED;
  }
}
