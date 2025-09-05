import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import {
  ATTENDANCE_QUEUE,
  ATTENDANCE_QUEUE_PREFIX,
} from '../../constants/QueueNameConstants';
import { Inject } from '@nestjs/common';
import { Job, Queue, WorkerOptions } from 'bullmq';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { RemoLogger } from '../../logger/RemoLogger';
import { DataSource, QueryRunner } from 'typeorm';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { AttendancesService } from '../attendances/attendances.service';
import { AttendanceCountsService } from '../attendance-counts/attendance-counts.service';
import { ContractorAttendanceInfosService } from '../contractor-attendance-infos/contractor-attendance-infos.service';
import { PartnerCompanyAttendanceInfosService } from '../partner-company-attendance-infos/partner-company-attendance-infos.service';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { differenceInMilliseconds } from 'date-fns';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { HongTongAttendanceEntity } from '../../base/hongTongBaseEntity';
import {
  generateSystemLeaveJobId,
  getContractorUUIDFromContractorAttendanceEntity,
  getPartnerCompanyUUIDFromPartnerCompanyAttendanceEntity,
  getTongPlaceUUIDFromHongTongAttendanceEntity,
} from '../../utils/UUIDUtils';
import { JobsOptions } from 'bullmq/dist/esm/types';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { DEVELOPMENT_SYSTEM_LEAVE_ALARM_MINUTE } from '../../constants/SystemLeaveConstants';
import { Environment } from '../../utils/EnvValidator';
import {
  UpdateContractorAttendanceCountDto,
  UpdatePartnerCompanyAttendanceCountDto,
  UpdateTongPlaceAttendanceCountDto,
} from '../attendance-counts/dto/update-attendance-counts.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import * as moment from 'moment-timezone';
import { FcmService } from '../emergency-sirens/fcm.service';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from '../emergency-sirens/dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { SendSystemLeaveAlarmDto } from './dto/send-system-leave-alarm.dto';
import { instanceToPlain } from 'class-transformer';
import { CreateFCMMessageTypeDto } from '../emergency-sirens/dto/create-fcm-notification.dto';
import { UsersService } from '../users/users.service';
import { FcmMessageTypeEnum } from '../emergency-sirens/enum/fcm-message.enum';
import { InjectAttendanceQueue } from '../../decorators/inject-queue.decorator';

const workerOptions: WorkerOptions = {
  concurrency: 1000,
  prefix: ATTENDANCE_QUEUE_PREFIX,
} as any;
export type TongPlaceAttendanceJobItemType = {
  attendance: TongPlaceAttendance;
  attendanceInfo: TongPlaceAttendanceInfo;
};
export type PartnerCompanyAttendanceJobItemType = {
  attendance: PartnerCompanyAttendance;
  attendanceInfo: PartnerCompanyAttendanceInfo;
};
export type ContractorAttendanceJobItemType = {
  attendance: ContractorAttendance;
  attendanceInfo: ContractorAttendanceInfo;
};
export type SystemLeaveAttendanceItemType = {
  tongPlaceAttendance?: TongPlaceAttendanceJobItemType;
  partnerCompanyAttendance?: PartnerCompanyAttendanceJobItemType;
  contractorAttendance?: ContractorAttendanceJobItemType;
};
export type SystemLeaveJobDataType = {
  attendances: SystemLeaveAttendanceItemType;
  jobSequenceNo: number;
  jobName: string;
  alarmDate: Date;
  leaveDate: Date;
};

export enum SystemLeaveJobProcessState {
  'ALREADY_LEAVE' = 'ALREADY_LEAVE',
  'NOT_APPROVED' = 'NOT_APPROVED',
  'SEND_ALARM' = 'SEND_ALARM',
  'LEAVE' = 'LEAVE',
  'REMOVED' = 'REMOVED',
}

export const SystemLeaveJobResult = {
  ALREADY_LEAVE: 'ALREADY_LEAVE',
  NOT_APPROVED: 'NOT_APPROVED',
  SEND_ALARM: 'SEND_ALARM',
  LEAVE: 'LEAVE',
} as const;
export type SystemLeaveTransactionResulType = {
  state: SystemLeaveJobProcessState;
  attendances?: SystemLeaveAttendanceItemType;
};
export const generateSystemLeaveJobOptions = (
  jobId: string,
  alarmDate: Date,
  now: Date,
): JobsOptions => {
  return {
    jobId,
    delay: differenceInMilliseconds(alarmDate, now),
    // delay: 1000 * 60,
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

@Processor(ATTENDANCE_QUEUE, workerOptions)
export class AttendanceProcessor extends WorkerHost {
  private readonly LOG_LABEL = AttendanceProcessor.name;
  private readonly ONE_MINUTE = 1000 * 60;
  private readonly DEFAULT_INTERVAL = this.ONE_MINUTE * 15;

  constructor(
    private readonly fcmService: FcmService,
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    private readonly attendancesService: AttendancesService,
    private readonly attendanceCountsService: AttendanceCountsService,
    private readonly contractorAttendanceInfosService: ContractorAttendanceInfosService,
    private readonly partnerCompanyAttendanceInfosService: PartnerCompanyAttendanceInfosService,
    private readonly tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @InjectAttendanceQueue() private readonly queue: Queue,
  ) {
    super();
  }

  async process(
    job: Job<SystemLeaveJobDataType, SystemLeaveJobDataType, string>,
  ): Promise<any> {
    this.logger.log(`Processing ${job.id}`);

    await this.updateProgress(job, 0);
    const { attendances, jobName, jobSequenceNo, alarmDate, leaveDate } =
      job.data;
    const isNeedSystemLeave = this.checkIsNeedSystemLeave(jobSequenceNo);
    const newJobSequenceNo = jobSequenceNo + 1;
    await this.updateProgress(job, 10);
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner): Promise<SystemLeaveTransactionResulType> => {
        return await this.processAttendanceQueue(
          attendances,
          job,
          isNeedSystemLeave,
          newJobSequenceNo,
          jobName,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
    if (result.state === SystemLeaveJobProcessState.ALREADY_LEAVE) {
      await this.updateProgress(job, 100);
    } else if (result.state === SystemLeaveJobProcessState.REMOVED) {
      await this.updateProgress(job, 100);
    } else {
      await this.sendAlarmNotification(result);
      await this.updateProgress(job, 100);
    }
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

  async findAttendanceAndAttendanceInfo(
    attendances: SystemLeaveAttendanceItemType,
    job: Job<SystemLeaveJobDataType, SystemLeaveJobDataType, string>,
    queryRunner?: QueryRunner,
  ) {
    if (attendances) {
      const [
        existContractorAttendance,
        existPartnerCompanyAttendance,
        existTongPlaceAttendance,
      ] = await Promise.all([
        this.attendancesService.findContractorAttendanceForSystemLeave(
          attendances.contractorAttendance,
          queryRunner,
        ),
        this.attendancesService.findPartnerCompanyAttendanceForSystemLeave(
          attendances.partnerCompanyAttendance,
          queryRunner,
        ),
        this.attendancesService.findTongPlaceAttendanceForSystemLeave(
          attendances.tongPlaceAttendance,
          queryRunner,
        ),
      ]);
      return {
        existContractorAttendance,
        existPartnerCompanyAttendance,
        existTongPlaceAttendance,
      };
    } else {
      /**
       * 잘못 세팅한 작업.
       * 작업 종료 시킨다.
       */
      await this.queue.remove(job.id);
    }
  }

  onApplicationShutdown(signal?: string): Promise<void> {
    this.logger.log(`onApplicationShutdown ${signal}`);
    return super.onApplicationShutdown(signal);
  }

  async sendAlarmNotification(params: SystemLeaveTransactionResulType) {
    const nodeENV = this.configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageParam = new CreateFCMMessageDto<TongPlaceAttendanceInfo>();
    const dataPayloadDto = new SendSystemLeaveAlarmDto({
      resourceType: 'TongPlaceAttendanceInfo',
      data: instanceToPlain(
        params.attendances.tongPlaceAttendance.attendanceInfo,
      ),
    });
    const notification = {
      title: `시스템 퇴근 알림`,
      body: `퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다.`,
    };
    const userData = await this.usersService.findUserTokenForSendFCMByUserUUID(
      params.attendances.tongPlaceAttendance.attendance.user.toString(),
    );
    if (!userData) return;
    const messageTypeDto = new CreateFCMMessageTypeDto();
    messageTypeDto.tokens = [];
    if (userData.deviceToken) messageTypeDto.tokens.push(userData.deviceToken);
    if (userData.webDeviceToken)
      messageTypeDto.tokens.push(userData.webDeviceToken);
    if (userData.appleDeviceToken)
      messageTypeDto.tokens.push(userData.appleDeviceToken);
    messageParam.notification = notification;
    messageParam.webpush = {
      notification: {
        ...notification,
        lang: 'ko-KR',
        timestamp: Date.now(),
        vibrate: [200],
      },
      data: dataPayloadDto,
    };
    messageParam.apns = {
      headers: {
        'apns-expiration': '0',
        'apns-priority': '10',
      },
      payload: {
        aps: {
          contentAvailable: true,
          alert: notification,
          category: 'NEW_MESSAGE_CATEGORY',
        },
        data: dataPayloadDto,
      },
    };
    messageParam.android = {
      priority: AndroidMessagePriorityEnum.high,
      notification: {
        ...notification,
        priority: FCMNotificationPriorityEnum.max,
      },
      data: dataPayloadDto,
    };
    const message = (await this.fcmService.generateFCMMessage(
      messageParam,
      messageTypeDto,
      FcmMessageTypeEnum.MULTICAST,
    )) as FCMMulticastMessage<TongPlaceAttendanceInfo>;
    await this.fcmService.sendMulticastMessageList([message], dryRun, null, 0);
  }

  async createLeaveInfoTask(
    attendance: HongTongAttendanceEntity,
    leaveWorkTime: Date,
    leaveWorkDateUTC: Date,
    queryRunner: QueryRunner,
  ) {
    if (!attendance) return null;
    attendance.attendanceApproved = true;
    attendance.leaveWorkTime = leaveWorkTime;
    attendance.leaveWorkDateUTC = leaveWorkDateUTC;
    attendance.note = ATTENDANCE_NOTE.SYSTEM_OUT;
    const targetDay = attendance.attendanceDateLocal;
    if (attendance instanceof TongPlaceAttendance) {
      const updateTongPlaceAttendanceCountDto =
        new UpdateTongPlaceAttendanceCountDto({
          targetDay,
          leaveWorkCounting: 0,
          leaveWorkAdministratorCounting: 0,
          leaveWorkCommonMemberCounting: 0,
          leaveWorkAdministratorAccidentCounting: 0,
          leaveWorkCommonMemberAccidentCounting: 0,
          tongPlaceUUID:
            getTongPlaceUUIDFromHongTongAttendanceEntity(attendance),
        });
      await this.attendanceCountsService.updateTongPlaceAttendanceLeaveWorkCountWithRole(
        updateTongPlaceAttendanceCountDto,
        attendance.role as USER_TYPE,
        false,
        queryRunner,
      );
      return await queryRunner.manager.update(
        TongPlaceAttendance,
        { uuid: attendance.uuid },
        attendance,
      );
    } else if (attendance instanceof PartnerCompanyAttendance) {
      const updatePartnerCompanyAttendanceCountDto =
        new UpdatePartnerCompanyAttendanceCountDto({
          targetDay,
          leaveWorkCounting: 0,
          leaveWorkAdministratorCounting: 0,
          leaveWorkCommonMemberCounting: 0,
          leaveWorkAdministratorAccidentCounting: 0,
          leaveWorkCommonMemberAccidentCounting: 0,
          partnerCompanyUUID:
            getPartnerCompanyUUIDFromPartnerCompanyAttendanceEntity(attendance),
          tongPlaceUUID:
            getTongPlaceUUIDFromHongTongAttendanceEntity(attendance),
        });
      await this.attendanceCountsService.updatePartnerCompanyAttendanceLeaveWorkCountWithRole(
        updatePartnerCompanyAttendanceCountDto,
        attendance.role as USER_TYPE,
        false,
        queryRunner,
      );
      return await queryRunner.manager.update(
        PartnerCompanyAttendance,
        { uuid: attendance.uuid },
        attendance,
      );
    } else if (attendance instanceof ContractorAttendance) {
      const updateContractorAttendanceCountDto =
        new UpdateContractorAttendanceCountDto({
          targetDay,
          leaveWorkCounting: 0,
          leaveWorkAdministratorCounting: 0,
          leaveWorkCommonMemberCounting: 0,
          leaveWorkAdministratorAccidentCounting: 0,
          leaveWorkCommonMemberAccidentCounting: 0,
          contractorUUID:
            getContractorUUIDFromContractorAttendanceEntity(attendance),
          tongPlaceUUID:
            getTongPlaceUUIDFromHongTongAttendanceEntity(attendance),
        });
      await this.attendanceCountsService.updateContractorAttendanceLeaveWorkCountWithRole(
        updateContractorAttendanceCountDto,
        attendance.role as USER_TYPE,
        false,
        queryRunner,
      );
      return await queryRunner.manager.update(
        ContractorAttendance,
        { uuid: attendance.uuid },
        attendance,
      );
    } else {
      return null;
    }
  }

  async processAttendanceQueue(
    attendances: SystemLeaveAttendanceItemType,
    job: Job<SystemLeaveJobDataType, SystemLeaveJobDataType, string>,
    isNeedSystemLeave: boolean,
    newJobSequenceNo: number,
    jobName: string,
    queryRunner: QueryRunner,
  ): Promise<SystemLeaveTransactionResulType> {
    const nodeEnv = this.configService.get('NODE_ENV');
    /**
     * - isNeedSystemLeave true 인 경우 시스템 퇴근 처리하고 작업 완료 처리.
     * - false 이면 조회 해봐서 퇴근 처리 안되어있으면 시스템 퇴근 알림 전송하고 15분뒤 다음 작업으로 추가하고 완료 처리.
     */
    const {
      existContractorAttendance,
      existPartnerCompanyAttendance,
      existTongPlaceAttendance,
    } = await this.findAttendanceAndAttendanceInfo(
      attendances,
      job,
      queryRunner,
    );
    if (
      !existTongPlaceAttendance &&
      !existPartnerCompanyAttendance &&
      !existContractorAttendance
    )
      return { state: SystemLeaveJobProcessState.REMOVED, attendances };
    if (isNeedSystemLeave) {
      /**
       * 퇴근 처리.
       */
      const leaveWorkTime = new Date();
      const leaveWorkDateUTC = moment(leaveWorkTime).startOf('day').toDate();
      await Promise.all([
        this.createLeaveInfoTask(
          existTongPlaceAttendance,
          leaveWorkTime,
          leaveWorkDateUTC,
          queryRunner,
        ),
        this.createLeaveInfoTask(
          existPartnerCompanyAttendance,
          leaveWorkTime,
          leaveWorkDateUTC,
          queryRunner,
        ),
        this.createLeaveInfoTask(
          existContractorAttendance,
          leaveWorkTime,
          leaveWorkDateUTC,
          queryRunner,
        ),
      ]);

      // await job.updateProgress(80);
      return { state: SystemLeaveJobProcessState.LEAVE, attendances };
    }
    /**
     * 조회 후 퇴근 처리 안되어있으면 시스템 퇴근 알림 전송 그리고 15분뒤 다음 작업으로 추가하고 완료 처리.
     */
    await this.updateProgress(job, 30);
    if (
      existTongPlaceAttendance &&
      existTongPlaceAttendance.leaveWorkTime &&
      existTongPlaceAttendance.leaveWorkDateUTC
    ) {
      /**
       * 이미 퇴근 되어있다고 처리.
       */
      await this.updateProgress(job, 80);
      return { state: SystemLeaveJobProcessState.ALREADY_LEAVE };
    }
    if (
      existTongPlaceAttendance &&
      !existTongPlaceAttendance.attendanceApproved
    ) {
      /**
       * 출근 승인이 안되어 있는 출근자로 출근 승인 요청하라고 알림 보내야함.
       */
      await this.updateProgress(job, 80);
      return { state: SystemLeaveJobProcessState.NOT_APPROVED, attendances };
    }
    /**
     * 퇴근 안되었으므로 알림 보내야함.
     */
    job.data.jobSequenceNo = newJobSequenceNo;
    const test = await this.queue.add(`${jobName}`, job.data, {
      jobId: generateSystemLeaveJobId(
        attendances.tongPlaceAttendance.attendance,
        newJobSequenceNo,
      ),
      delay:
        nodeEnv === Environment.Development
          ? this.ONE_MINUTE * DEVELOPMENT_SYSTEM_LEAVE_ALARM_MINUTE
          : this.DEFAULT_INTERVAL,
      // delay: this.ONE_MINUTE * DEVELOPMENT_SYSTEM_LEAVE_ALARM_MINUTE,
      removeOnComplete: {
        age: 3600 * 24 * 365 * 3, // keep up to 3 year
        count: 1000, // keep up to 1000 jobs
      },
      removeOnFail: {
        age: 3600 * 24 * 365 * 3, // keep up to 3 year
        count: 1000,
      },
    });
    this.logger.log('after add job to queue nextJob');
    return {
      state: SystemLeaveJobProcessState.SEND_ALARM,
      attendances,
    };
  }

  async updateProgress(
    job: Job<SystemLeaveJobDataType, SystemLeaveJobDataType, string>,
    progress: number,
  ) {
    await job.updateProgress(progress);
  }

  checkIsNeedSystemLeave(jobSequenceNo: number) {
    return jobSequenceNo > 2;
  }
}
