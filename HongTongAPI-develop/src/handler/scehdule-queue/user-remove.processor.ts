import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import {
  USER_REMOVE_QUEUE,
  USER_REMOVE_QUEUE_PREFIX,
} from '../../constants/QueueNameConstants';
import { Job, Queue, WorkerOptions } from 'bullmq';
import { Promise } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { RemoLogger } from '../../logger/RemoLogger';
import { Inject } from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { UsersService } from '../users/users.service';
import { InjectUserRemoveQueue } from '../../decorators/inject-queue.decorator';

const workerOptions: WorkerOptions = {
  concurrency: 1000,
  prefix: USER_REMOVE_QUEUE_PREFIX,
} as any;
@Processor(USER_REMOVE_QUEUE, workerOptions)
export class UserRemoveProcessor extends WorkerHost {
  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    private readonly usersService: UsersService,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @InjectUserRemoveQueue() private readonly queue: Queue,
  ) {
    super();
  }
  process(job: Job, token: string | undefined): Promise<any> {
    return Promise.resolve(undefined);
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
}
