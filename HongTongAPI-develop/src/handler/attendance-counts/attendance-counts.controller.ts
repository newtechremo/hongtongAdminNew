import {
  Controller,
  Get,
  Inject,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiGoneResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { RemoLogger } from '../../logger/RemoLogger';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { addDays, differenceInDays } from 'date-fns';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  GONE_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { RequestParam } from '../../decorators/RequestParam';
import { RequestQuery } from '../../decorators/RequestQuery';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  FindContractorAttendanceDto,
  FindPartnerCompanyAttendanceDto,
  FindTongPlaceAttendanceDto,
} from '../attendances/dto/find-attendance.dto';
import { FindPartnerCompanyJoinToTongPlaceDto } from '../partner-company-join-to-tong-place/dto/find-partner-company-join-to-tong-place.dto';
import {
  GetResourceCountsSuccessResponse,
  GetResourceCountSumSuccessResponse,
} from '../tong-place-attendances/responses/get-attendance-count.success.response';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  FindAttendanceCountControllerDto,
  FindAttendanceCountDto,
  FindContractorAttendanceCountDto,
  FindPartnerCompanyAttendanceCountDto,
  FindTongPlaceAttendanceCountDto,
} from './dto/find-attendance-counts.dto';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { ContractorAttendanceCountsService } from '../contractor-attendance-counts/contractor-attendance-counts.service';
import { PartnerCompanyAttendanceCountsService } from '../partner-company-attendance-counts/partner-company-attendance-counts.service';
import { PartnerCompanyAttendancesService } from '../partner-company-attendances/partner-company-attendances.service';
import { TongPlaceAttendanceCountsService } from '../tong-place-attendance-counts/tong-place-attendance-counts.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { ContractorAttendancesService } from '../contractor-attendances/contractor-attendances.service';
import { FindAttendanceCountSumDto } from './dto/find-attendance-count-sum.dto';
import * as moment from 'moment-timezone';
import { AttendanceAccidentsService } from '../attendance-accidents/attendance-accidents.service';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/attendance-counts'])
@Controller({ version: '1', path: RESOURCE_ENUM['/attendance-counts'] })
export class AttendanceCountsController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly tongPlacesService: TongPlacesService,
    private readonly contractorAttendancesService: ContractorAttendancesService,
    private readonly contractorAttendanceCountsService: ContractorAttendanceCountsService,
    private readonly partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
    private readonly partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService,
    private readonly partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlaceAttendanceCountsService: TongPlaceAttendanceCountsService,
    private readonly attendanceAccidentsService: AttendanceAccidentsService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `현장 resource별 attendance count 조회 API.`,
    description: `현장 resource별 attendance count 조회 API. query의 targetDay는 date-time 형식으로 보낸다.${lineBreakFromMD}
    만약 현장에 연결된 시공사나 협력사가 없다면 null값으로 리턴된다.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: GetResourceCountsSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: GONE_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `조회할 현장의 uuid`,
  })
  @ApiQuery({ type: () => FindAttendanceCountDto })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/resource-attendance-count-infos/:tongPlaceUUID')
  async attendanceCountInfos(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindAttendanceCountControllerDto,
  ) {
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        // resource find
        const findContractorParams = new FindTongPlaceDto();
        findContractorParams.tongPlaceUUID = params.tongPlaceUUID;
        const tongPlaceWithContractor =
          await this.tongPlacesService.findOneTongPlaceWithContractor(
            findContractorParams,
            queryRunner,
          );
        const tongPlace = plainToInstance(
          TongPlace,
          instanceToPlain(tongPlaceWithContractor, {
            excludePrefixes: ['__'],
          }),
        );
        const contractor = await tongPlaceWithContractor.contractor;
        const findPartnerCompanyParams =
          new FindPartnerCompanyJoinToTongPlaceDto({
            tongPlaceUUID: params.tongPlaceUUID,
          });
        const partnerCompanyListBefore =
          await this.partnerCompanyJoinToTongPlacesService.findPartnerCompanyJoinedTongPlaceWithDeleted(
            findPartnerCompanyParams,
            queryRunner,
          );
        const partnerCompanyList = partnerCompanyListBefore.filter((item) => {
          if (item.deletedAt) {
            return item.deletedAt > query.targetDay;
          } else {
            return item;
          }
        });

        query.targetDay = moment
          .tz(query.targetDay, tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();

        const nullDefaultResponse = {
          uuid: null,
          createdAt: null,
          updatedAt: null,
          deletedAt: null,
          targetDay: query.targetDay,
          targetDayUTC: moment(query.targetDay).startOf('day').toDate(),
          counting: 0,
          firstAttendanceCounting: 0,
          administratorCounting: 0,
          commonMemberCounting: 0,
          standbyAttendanceCounting: 0,
          administratorAccidentCounting: 0,
          commonMemberAccidentCounting: 0,
          leaveWorkCounting: 0,
          leaveWorkAdministratorCounting: 0,
          leaveWorkCommonMemberCounting: 0,
          leaveWorkAdministratorAccidentCounting: 0,
          leaveWorkCommonMemberAccidentCounting: 0,
        };

        let contractorAttendanceCount;
        if (contractor) {
          // contractor attendance count
          const findContractorAttendanceCountParams =
            new FindContractorAttendanceCountDto({
              targetDay: query.targetDay,
              contractorUUID: contractor.uuid,
              tongPlaceUUID: params.tongPlaceUUID,
            });
          contractorAttendanceCount =
            await this.contractorAttendanceCountsService.findOneContractorAttendanceCount(
              findContractorAttendanceCountParams,
              queryRunner,
            );
          // find contractor standby attendance
          const findContractorAttendanceListParams =
            new FindContractorAttendanceDto({
              targetDay: query.targetDay,
              attendanceApproved: false,
              contractorUUID: contractor.uuid,
              tongPlaceUUID: params.tongPlaceUUID,
            });
          const contractorAttendanceList =
            await this.contractorAttendancesService.findContractorAttendance(
              findContractorAttendanceListParams,
              queryRunner,
            );

          if (contractorAttendanceCount) {
            Object.assign(contractorAttendanceCount, {
              standbyAttendanceCounting: contractorAttendanceList.length,
              contractor,
            });
          } else {
            contractorAttendanceCount = {
              ...nullDefaultResponse,
              contractor,
            } as any;
          }
        } else {
          contractorAttendanceCount = null;
        }

        let partnerCompanyAttendanceCountList;
        if (partnerCompanyList.length !== 0) {
          // partner company attendance count
          partnerCompanyAttendanceCountList = await Promise.all(
            Array.from({ length: partnerCompanyList.length }, (k, v) => {
              const findPartnerCompanyAttendanceParams =
                new FindPartnerCompanyAttendanceCountDto({
                  targetDay: query.targetDay,
                  partnerCompanyUUID: partnerCompanyList[v].uuid,
                  tongPlaceUUID: params.tongPlaceUUID,
                });
              return this.partnerCompanyAttendanceCountsService.findOnePartnerCompanyAttendanceCount(
                findPartnerCompanyAttendanceParams,
                queryRunner,
              );
            }),
          );
          // find partner company standby attendance
          const partnerCompanyAttendanceList = await Promise.all(
            Array.from({ length: partnerCompanyList.length }, (k, v) => {
              const findPartnerCompanyAttendanceListParams =
                new FindPartnerCompanyAttendanceDto({
                  targetDay: query.targetDay,
                  attendanceApproved: false,
                  partnerCompanyUUID: partnerCompanyList[v].uuid,
                  tongPlaceUUID: params.tongPlaceUUID,
                });
              return this.partnerCompanyAttendancesService.findPartnerCompanyAttendance(
                findPartnerCompanyAttendanceListParams,
                queryRunner,
              );
            }),
          );

          partnerCompanyAttendanceCountList =
            partnerCompanyAttendanceCountList.map((item, idx) => {
              if (
                partnerCompanyAttendanceCountList[idx] !== null &&
                partnerCompanyAttendanceCountList[idx] !== undefined
              ) {
                return Object.assign(item, {
                  standbyAttendanceCounting:
                    partnerCompanyAttendanceList[idx].length,
                  partnerCompany: partnerCompanyList[idx],
                });
              } else {
                return {
                  ...nullDefaultResponse,
                  partnerCompany: partnerCompanyList[idx],
                } as any;
              }
            });
        } else {
          partnerCompanyAttendanceCountList = null;
        }

        // tong place attendance count
        const findTongPlaceAttendanceParams =
          new FindTongPlaceAttendanceCountDto({
            targetDay: query.targetDay,
            tongPlaceUUID: params.tongPlaceUUID,
          });
        let tongPlaceAttendanceCount =
          await this.tongPlaceAttendanceCountsService.findOneTongPlaceAttendanceCount(
            findTongPlaceAttendanceParams,
            queryRunner,
          );
        // find tong place standby attendance
        const findTongPlaceAttendanceListParams =
          new FindTongPlaceAttendanceDto({
            targetDay: query.targetDay,
            attendanceApproved: false,
            tongPlaceUUID: tongPlace.uuid,
          });
        const tongPlaceAttendanceList =
          await this.tongPlaceAttendancesService.findTongPlaceAttendance(
            findTongPlaceAttendanceListParams,
            queryRunner,
          );

        if (tongPlaceAttendanceCount) {
          Object.assign(tongPlaceAttendanceCount, {
            standbyAttendanceCounting: tongPlaceAttendanceList.length,
            tongPlace,
          });
        } else {
          tongPlaceAttendanceCount = {
            ...nullDefaultResponse,
            tongPlace,
          } as any;
        }

        return {
          contractorAttendanceCount,
          partnerCompanyAttendanceCountList,
          tongPlaceAttendanceCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `현장 resource 기간별 attendance count 합계 조회 API.`,
    description: `현장 resource 기간별 attendance count 합계 조회 API. query의 targetDay는 date-time 형식으로 보낸다.${lineBreakFromMD}
    만약 현장에 연결된 시공사나 협력사가 없다면 null값으로 리턴된다.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: GetResourceCountSumSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: GONE_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `조회할 현장의 uuid`,
  })
  @ApiQuery({
    type: FindAttendanceCountSumDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/resource-attendance-count-sum-infos/:tongPlaceUUID')
  async attendanceCountSumInfos(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindAttendanceCountSumDto,
  ) {
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        // resource find
        const findContractorParams = new FindTongPlaceDto();
        findContractorParams.tongPlaceUUID = params.tongPlaceUUID;
        const tongPlaceWithContractor =
          await this.tongPlacesService.findOneTongPlaceWithContractor(
            findContractorParams,
            queryRunner,
          );
        const tongPlace = plainToInstance(
          TongPlace,
          instanceToPlain(tongPlaceWithContractor, {
            excludePrefixes: ['__'],
          }),
        );
        query.startDate = moment
          .tz(query.startDate, tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        query.endDate = moment
          .tz(query.endDate, tongPlace.timeZoneLocale)
          .endOf('day')
          .toDate();
        const differenceDays = differenceInDays(query.endDate, query.startDate);

        const contractor = await tongPlaceWithContractor.contractor;
        const findPartnerCompanyParams =
          new FindPartnerCompanyJoinToTongPlaceDto({
            tongPlaceUUID: params.tongPlaceUUID,
          });
        const partnerCompanyListBefore =
          await this.partnerCompanyJoinToTongPlacesService.findPartnerCompanyJoinedTongPlaceWithDeleted(
            findPartnerCompanyParams,
            queryRunner,
          );
        const partnerCompanyList = partnerCompanyListBefore.filter((item) => {
          if (item.deletedAt) {
            return item.deletedAt > query.startDate;
          } else {
            return item;
          }
        });
        const nullDefaultResponse = {
          startDate: query.startDate,
          endDate: query.endDate,
          counting: 0,
          administratorCounting: 0,
          commonMemberCounting: 0,
          firstAttendanceAdministratorCounting: 0,
          firstAttendanceCommonMemberCounting: 0,
          elderlyAdministratorCounting: 0,
          elderlyCommonMemberCounting: 0,
          leaveWorkCounting: 0,
          leaveWorkAdministratorCounting: 0,
          leaveWorkCommonMemberCounting: 0,
          leaveWorkAdministratorAccidentCounting: 0,
          leaveWorkCommonMemberAccidentCounting: 0,
        };

        let contractorAttendanceCountSum;
        if (contractor) {
          // contractor attendance count
          const contractorAttendanceCountListBefore = await Promise.all(
            Array.from({ length: differenceDays + 1 }, (k, v) => {
              const findContractorAttendanceCountParams =
                new FindContractorAttendanceCountDto({
                  targetDay: addDays(query.startDate, v),
                  contractorUUID: contractor.uuid,
                  tongPlaceUUID: params.tongPlaceUUID,
                });
              return this.contractorAttendanceCountsService.findOneContractorAttendanceCount(
                findContractorAttendanceCountParams,
                queryRunner,
              );
            }),
          );
          const contractorAttendanceCountList =
            contractorAttendanceCountListBefore.filter(
              (item) => item !== null && item !== undefined,
            );
          if (contractorAttendanceCountList.length !== 0) {
            contractorAttendanceCountSum = {
              ...nullDefaultResponse,
              counting: contractorAttendanceCountList.reduce(
                (acc, curr) => acc + curr.counting,
                0,
              ),
              administratorCounting: contractorAttendanceCountList.reduce(
                (acc, curr) => acc + curr.administratorCounting,
                0,
              ),
              commonMemberCounting: contractorAttendanceCountList.reduce(
                (acc, curr) => acc + curr.commonMemberCounting,
                0,
              ),
              firstAttendanceAdministratorCounting:
                contractorAttendanceCountList.reduce(
                  (acc, curr) =>
                    acc + curr.firstAttendanceAdministratorCounting,
                  0,
                ),
              firstAttendanceCommonMemberCounting:
                contractorAttendanceCountList.reduce(
                  (acc, curr) => acc + curr.firstAttendanceCommonMemberCounting,
                  0,
                ),
              elderlyAdministratorCounting:
                contractorAttendanceCountList.reduce(
                  (acc, curr) => acc + curr.elderlyAdministratorCounting,
                  0,
                ),
              elderlyCommonMemberCounting: contractorAttendanceCountList.reduce(
                (acc, curr) => acc + curr.elderlyCommonMemberCounting,
                0,
              ),
              leaveWorkCounting: contractorAttendanceCountList.reduce(
                (acc, curr) => acc + curr.leaveWorkCounting,
                0,
              ),
              leaveWorkAdministratorCounting:
                contractorAttendanceCountList.reduce(
                  (acc, curr) => acc + curr.leaveWorkAdministratorCounting,
                  0,
                ),
              leaveWorkCommonMemberCounting:
                contractorAttendanceCountList.reduce(
                  (acc, curr) => acc + curr.leaveWorkCommonMemberCounting,
                  0,
                ),
              leaveWorkAdministratorAccidentCounting:
                contractorAttendanceCountList.reduce(
                  (acc, curr) =>
                    acc + curr.leaveWorkAdministratorAccidentCounting,
                  0,
                ),
              leaveWorkCommonMemberAccidentCounting:
                contractorAttendanceCountList.reduce(
                  (acc, curr) =>
                    acc + curr.leaveWorkCommonMemberAccidentCounting,
                  0,
                ),
            };
            Object.assign(contractorAttendanceCountSum, {
              contractor,
            });
          } else {
            contractorAttendanceCountSum = {
              ...nullDefaultResponse,
              contractor,
            } as any;
          }
        } else {
          contractorAttendanceCountSum = null;
        }

        let partnerCompanyAttendanceCountSumList;
        if (partnerCompanyList.length !== 0) {
          // partner company attendance count
          const partnerCompanyAttendanceCountListBefore = await Promise.all(
            Array.from({ length: partnerCompanyList.length }, (k, v) => {
              return Promise.all(
                Array.from({ length: differenceDays + 1 }, (innerK, innerV) => {
                  const findPartnerCompanyAttendanceParams =
                    new FindPartnerCompanyAttendanceCountDto({
                      targetDay: addDays(query.startDate, innerV),
                      partnerCompanyUUID: partnerCompanyList[v].uuid,
                      tongPlaceUUID: params.tongPlaceUUID,
                    });
                  return this.partnerCompanyAttendanceCountsService.findOnePartnerCompanyAttendanceCount(
                    findPartnerCompanyAttendanceParams,
                    queryRunner,
                  );
                }),
              );
            }),
          );
          const partnerCompanyAttendanceCountList =
            partnerCompanyAttendanceCountListBefore.map((innerArray) =>
              innerArray.filter((item) => item !== null && item !== undefined),
            );
          partnerCompanyAttendanceCountSumList =
            partnerCompanyAttendanceCountList.map((item, idx) => {
              if (partnerCompanyAttendanceCountList[idx].length !== 0) {
                const partnerCompanyAttendanceCountSum = {
                  ...nullDefaultResponse,
                  counting: partnerCompanyAttendanceCountList[idx].reduce(
                    (acc, curr) => acc + curr.counting,
                    0,
                  ),
                  administratorCounting: partnerCompanyAttendanceCountList[
                    idx
                  ].reduce((acc, curr) => acc + curr.administratorCounting, 0),
                  commonMemberCounting: partnerCompanyAttendanceCountList[
                    idx
                  ].reduce((acc, curr) => acc + curr.commonMemberCounting, 0),
                  firstAttendanceAdministratorCounting:
                    partnerCompanyAttendanceCountList[idx].reduce(
                      (acc, curr) =>
                        acc + curr.firstAttendanceAdministratorCounting,
                      0,
                    ),
                  firstAttendanceCommonMemberCounting:
                    partnerCompanyAttendanceCountList[idx].reduce(
                      (acc, curr) =>
                        acc + curr.firstAttendanceCommonMemberCounting,
                      0,
                    ),
                  elderlyAdministratorCounting:
                    partnerCompanyAttendanceCountList[idx].reduce(
                      (acc, curr) => acc + curr.elderlyAdministratorCounting,
                      0,
                    ),
                  elderlyCommonMemberCounting:
                    partnerCompanyAttendanceCountList[idx].reduce(
                      (acc, curr) => acc + curr.elderlyCommonMemberCounting,
                      0,
                    ),
                  leaveWorkCounting: partnerCompanyAttendanceCountList[
                    idx
                  ].reduce((acc, curr) => acc + curr.leaveWorkCounting, 0),
                  leaveWorkAdministratorCounting:
                    partnerCompanyAttendanceCountList[idx].reduce(
                      (acc, curr) => acc + curr.leaveWorkAdministratorCounting,
                      0,
                    ),
                  leaveWorkCommonMemberCounting:
                    partnerCompanyAttendanceCountList[idx].reduce(
                      (acc, curr) => acc + curr.leaveWorkCommonMemberCounting,
                      0,
                    ),
                  leaveWorkAdministratorAccidentCounting:
                    partnerCompanyAttendanceCountList[idx].reduce(
                      (acc, curr) =>
                        acc + curr.leaveWorkAdministratorAccidentCounting,
                      0,
                    ),
                  leaveWorkCommonMemberAccidentCounting:
                    partnerCompanyAttendanceCountList[idx].reduce(
                      (acc, curr) =>
                        acc + curr.leaveWorkCommonMemberAccidentCounting,
                      0,
                    ),
                };
                return Object.assign(partnerCompanyAttendanceCountSum, {
                  partnerCompany: partnerCompanyList[idx],
                });
              } else {
                return {
                  ...nullDefaultResponse,
                  partnerCompany: partnerCompanyList[idx],
                } as any;
              }
            });
        } else {
          partnerCompanyAttendanceCountSumList = null;
        }

        let tongPlaceAttendanceCountSum;
        // tong place attendance count
        const tongPlaceAttendanceCountListBefore = await Promise.all(
          Array.from({ length: differenceDays + 1 }, (k, v) => {
            const findTongPlaceAttendanceParams =
              new FindTongPlaceAttendanceCountDto({
                targetDay: addDays(query.startDate, v),
                tongPlaceUUID: params.tongPlaceUUID,
              });
            return this.tongPlaceAttendanceCountsService.findOneTongPlaceAttendanceCount(
              findTongPlaceAttendanceParams,
              queryRunner,
            );
          }),
        );
        const tongPlaceAttendanceCountList =
          tongPlaceAttendanceCountListBefore.filter(
            (item) => item !== null && item !== undefined,
          );

        if (tongPlaceAttendanceCountList.length !== 0) {
          tongPlaceAttendanceCountSum = {
            ...nullDefaultResponse,
            counting: tongPlaceAttendanceCountList.reduce(
              (acc, curr) => acc + curr.counting,
              0,
            ),
            administratorCounting: tongPlaceAttendanceCountList.reduce(
              (acc, curr) => acc + curr.administratorCounting,
              0,
            ),
            commonMemberCounting: tongPlaceAttendanceCountList.reduce(
              (acc, curr) => acc + curr.commonMemberCounting,
              0,
            ),
            firstAttendanceAdministratorCounting:
              tongPlaceAttendanceCountList.reduce(
                (acc, curr) => acc + curr.firstAttendanceAdministratorCounting,
                0,
              ),
            firstAttendanceCommonMemberCounting:
              tongPlaceAttendanceCountList.reduce(
                (acc, curr) => acc + curr.firstAttendanceCommonMemberCounting,
                0,
              ),
            elderlyAdministratorCounting: tongPlaceAttendanceCountList.reduce(
              (acc, curr) => acc + curr.elderlyAdministratorCounting,
              0,
            ),
            elderlyCommonMemberCounting: tongPlaceAttendanceCountList.reduce(
              (acc, curr) => acc + curr.elderlyCommonMemberCounting,
              0,
            ),
            leaveWorkCounting: tongPlaceAttendanceCountList.reduce(
              (acc, curr) => acc + curr.leaveWorkCounting,
              0,
            ),
            leaveWorkAdministratorCounting: tongPlaceAttendanceCountList.reduce(
              (acc, curr) => acc + curr.leaveWorkAdministratorCounting,
              0,
            ),
            leaveWorkCommonMemberCounting: tongPlaceAttendanceCountList.reduce(
              (acc, curr) => acc + curr.leaveWorkCommonMemberCounting,
              0,
            ),
            leaveWorkAdministratorAccidentCounting:
              tongPlaceAttendanceCountList.reduce(
                (acc, curr) =>
                  acc + curr.leaveWorkAdministratorAccidentCounting,
                0,
              ),
            leaveWorkCommonMemberAccidentCounting:
              tongPlaceAttendanceCountList.reduce(
                (acc, curr) => acc + curr.leaveWorkCommonMemberAccidentCounting,
                0,
              ),
          };
          Object.assign(tongPlaceAttendanceCountSum, {
            tongPlace,
          });
        } else {
          tongPlaceAttendanceCountSum = {
            ...nullDefaultResponse,
            tongPlace,
          } as any;
        }

        return {
          contractorAttendanceCountSum,
          partnerCompanyAttendanceCountSumList,
          tongPlaceAttendanceCountSum,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
}
