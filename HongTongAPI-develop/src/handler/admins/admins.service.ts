import {
  BadRequestException,
  HttpStatus,
  Inject,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  CheckGoogleAPIResponsesDto,
  DAUPeriodDto,
  DAUQueryDto,
  MAUPeriodDto,
  MAUQueryDto,
  YAUPeriodDto,
  YAUQueryDto,
} from './dto/admins.dto';
import { google } from 'googleapis';
import { TooManyRequestException } from '../../exceptions/http/tooManyRequestException';
import * as moment from 'moment-timezone';
import { plainToInstance } from 'class-transformer';
import { isDateString, validate } from 'class-validator';
import { isDate, isString, map } from 'lodash';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import {
  DATA_SOURCE,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import * as ExcelJS from 'exceljs';
import {
  InsertConstructionTypesFromExcelDto,
  InsertConstructionTypesFromExcelToContractorDto,
  InsertConstructionTypesFromExcelToTongPlaceDto,
} from './dto/upsert-construction-types.dto';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { RiskMajorCategoryRecordType } from '../../types/dto/document/construction-type';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';

@Injectable()
export class AdminsService {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
  ) {}
  //DAU 구하는 함수
  async getDAU(query: DAUQueryDto) {
    const date = await this.transformDate(query.date);

    const response = await this.getGoogleAnalyticsResponse(
      date,
      date,
      0,
      false,
    );
    await this.validateResponseData(response.data);

    if (response.data.rows) {
      const row = response.data.rows[0];
      const dailyActiveUsers = parseInt(row.metricValues[0].value, 10);
      return {
        date,
        dailyActiveUsers,
      };
    }
    return {
      date,
      dailyActiveUsers: 0,
    };
  }

  //MAU 구하는 함수, query는 연/월
  async getMAU(query: MAUQueryDto) {
    const { year, month } = query;

    const lastDay = new Date(parseInt(year, 10), parseInt(month, 10), 0)
      .getDate()
      .toString();
    //transform Date to 'YYYY-MM-DD'
    const startDate = `${year}-${month.padStart(2, '0')}-01`;
    const endDate = `${year}-${month.padStart(2, '0')}-${lastDay.padStart(
      2,
      '0',
    )}`;

    const response = await this.getGoogleAnalyticsResponse(
      startDate,
      endDate,
      0,
      false,
    );
    await this.validateResponseData(response.data);

    if (response.data.rows) {
      const row = response.data.rows[0];
      const monthlyActiveUsers = parseInt(row.metricValues[0].value, 10);
      return {
        startDate,
        endDate,
        monthlyActiveUsers,
      };
    }
    return {
      startDate,
      endDate,
      monthlyActiveUsers: 0,
    };
  }

  //YAU 구하는 함수, query는 연도
  async getYAU(query: YAUQueryDto) {
    const { year } = query;
    //transform Date to 'YYYY-MM-DD'
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    const response = await this.getGoogleAnalyticsResponse(
      startDate,
      endDate,
      0,
      false,
    );
    await this.validateResponseData(response.data);

    if (response.data.rows) {
      const row = response.data.rows[0];
      const yearlyActiveUsers = parseInt(row.metricValues[0].value, 10);
      return {
        startDate,
        endDate,
        yearlyActiveUsers,
      };
    }
    return {
      startDate,
      endDate,
      yearlyActiveUsers: 0,
    };
  }

  //기간 동안의 dau 구하는 함수
  async getDAUPeriod(query: DAUPeriodDto) {
    const dailyActiveUsers = [];
    let totalActiveUsers = 0;
    let offset = 0;
    let isMoreData = true;

    const startDate = await this.transformDate(query.startDate);
    const endDate = await this.transformDate(query.endDate);

    while (isMoreData) {
      const response = await this.getGoogleAnalyticsResponse(
        startDate,
        endDate,
        offset,
        true,
      );
      await this.validateResponseData(response.data);

      if (response.data.rows) {
        response.data.rows.forEach((row) => {
          const date = row.dimensionValues[0].value;
          const activeUsers = parseInt(row.metricValues[0].value, 10);
          dailyActiveUsers.push({ date, activeUsers });
          totalActiveUsers += activeUsers;
        });
        offset += response.data.rows.length;
      } else {
        isMoreData = false;
      }
    }

    return {
      startDate,
      endDate,
      dailyActiveUsers: dailyActiveUsers.sort(
        (l, r) => parseInt(l.date, 10) - parseInt(r.date, 10),
      ),
      totalActiveUsers,
    };
  }

  //기간 동안의 MAU를 listup하는 함수
  async getMAUPeriod(query: MAUPeriodDto) {
    const monthlyActiveUsersinPeriod = [];

    //YYYY-MM-DD
    const startDate = new Date(await this.transformDate(query.startDate));
    const endDate = new Date(await this.transformDate(query.endDate));

    let currentYear = startDate.getFullYear();
    let currentMonth = startDate.getMonth() + 1;
    const endYear = endDate.getFullYear();
    const endMonth = endDate.getMonth() + 1;

    if (
      currentYear > endYear ||
      (currentYear === endYear && currentMonth > endMonth)
    ) {
      throw new BadRequestException(
        'invalid Date. startDate must be earlier than endDate',
      );
    }

    while (
      currentYear < endYear ||
      (currentYear === endYear && currentMonth <= endMonth)
    ) {
      const MAUQuery = new MAUQueryDto();
      MAUQuery.year = currentYear.toString();
      MAUQuery.month = currentMonth.toString();

      const monthlyActiveUsers = await this.getMAU(MAUQuery);
      monthlyActiveUsersinPeriod.push(monthlyActiveUsers);

      currentMonth++;
      if (currentMonth > 12) {
        currentMonth = 1;
        currentYear++;
      }
    }
    return monthlyActiveUsersinPeriod;
  }

  //기간 동안의 YAU를 listup하는 함수
  async getYAUPeriod(query: YAUPeriodDto) {
    const yearlyActiveUsersinPeriod = [];

    const startYear = parseInt(query.startYear, 10);
    const endYear = parseInt(query.endYear, 10);

    let currentYear = parseInt(query.startYear, 10);
    if (currentYear > endYear) {
      throw new BadRequestException(
        'invalid Date. startYear must be earlier than endYear',
      );
    }

    while (currentYear <= endYear) {
      const YAUQuery = new YAUQueryDto();
      YAUQuery.year = currentYear.toString();

      const yearlyActiveUsers = await this.getYAU(YAUQuery);
      yearlyActiveUsersinPeriod.push(yearlyActiveUsers);

      currentYear++;
    }

    return yearlyActiveUsersinPeriod;
  }

  //특정 month를 입력했을 때 해당 month의 1일부터 말일까지의 DAU를 출력하는 기능 구현
  async getDAUInMonth(query: MAUQueryDto) {
    const { year, month } = query;

    const lastDay = new Date(parseInt(year, 10), parseInt(month, 10), 0)
      .getDate()
      .toString();
    //transform Date to 'YYYY-MM-DD'
    const startDate = `${year}-${month.padStart(2, '0')}-01`;
    const endDate = `${year}-${month.padStart(2, '0')}-${lastDay.padStart(
      2,
      '0',
    )}`;

    const DAUQuery = new DAUPeriodDto();
    DAUQuery.startDate = startDate;
    DAUQuery.endDate = endDate;
    const DailyActiveUsersInMonth = await this.getDAUPeriod(DAUQuery);
    return DailyActiveUsersInMonth;
  }

  //기간 동안 중복 없는 유저 집계
  async getUniqueActiveUserInPeriod(query: DAUPeriodDto) {
    const startDate = await this.transformDate(query.startDate);
    const endDate = await this.transformDate(query.endDate);

    const response = await this.getGoogleAnalyticsResponse(
      startDate,
      endDate,
      0,
      false,
    );
    await this.validateResponseData(response.data);

    if (response.data.rows) {
      const row = response.data.rows[0];
      const uniqueUserInPeriod = parseInt(row.metricValues[0].value, 10);
      return {
        startDate,
        endDate,
        uniqueUserInPeriod,
      };
    }
    return {
      startDate,
      endDate,
      uniqueUserInPeriod: 0,
    };
  }

  //총 사용자 수 구하는 함수
  async getAllUsers(queryRunner?: QueryRunner) {
    if (queryRunner) {
      return await queryRunner.manager.count(User);
    } else {
      return await this.usersRepository.count();
    }
  }

  //get google analytics response
  async getGoogleAnalyticsResponse(
    start: string,
    end: string,
    offset: number,
    isDAU: boolean,
  ) {
    const analyticsdata = google.analyticsdata('v1beta');
    const limit = '1000';

    const keyFilePath = process.env.FCM_CREDENTIALS_PATH;
    const auth = new google.auth.GoogleAuth({
      keyFile: keyFilePath,
      scopes: ['https://www.googleapis.com/auth/analytics.readonly'],
    });
    const client = await auth.getClient();
    google.options({ auth: client as any });

    try {
      if (isDAU) {
        const response = await analyticsdata.properties.runReport({
          //Google Analytics property ID
          property: 'properties/429034605',
          requestBody: {
            dateRanges: [{ startDate: start, endDate: end }],
            metrics: [{ name: 'activeUsers' }],
            dimensions: [{ name: 'date' }],
            offset: offset.toString(),
            limit: limit,
          },
        });
        return response;
      } else {
        const response = await analyticsdata.properties.runReport({
          //Google Analytics property ID
          property: 'properties/429034605',
          requestBody: {
            dateRanges: [{ startDate: start, endDate: end }],
            metrics: [{ name: 'activeUsers' }],
            offset: offset.toString(),
            limit: limit,
          },
        });
        return response;
      }
    } catch (error) {
      if (error.status === HttpStatus.TOO_MANY_REQUESTS) {
        throw new TooManyRequestException('Google API: Too many Request');
      } else if (error.status === HttpStatus.SERVICE_UNAVAILABLE) {
        throw new ServiceUnavailableException(
          'Google API: Temporarily Unavailable',
        );
      } else if (error.status === HttpStatus.BAD_REQUEST) {
        throw new BadRequestException('Google API: Bad Request.');
      } else {
        throw new InternalServerErrorException(
          'Google API: Failed to fetch data',
        );
      }
    }
  }

  //new Date를 YYYY-MM-DD form string으로 바꿔주는 함수
  async transformDate(date: Date | string): Promise<string> {
    if (isDate(date)) {
      return moment(date).format('YYYY-MM-DD');
    } else if (isDateString(date, { strict: false })) {
      return moment(date).format('YYYY-MM-DD');
    } else {
      throw new BadRequestException('Invalid Date type to transform');
    }
  }

  async validateResponseData(data: any): Promise<CheckGoogleAPIResponsesDto> {
    const responseDataDto = plainToInstance(CheckGoogleAPIResponsesDto, data);
    const isError = await validate(responseDataDto, {
      skipMissingProperties: false,
    });
    if (isError.length > 0) {
      throw new BadRequestException(
        'invalid API Data Type from Google API response',
      );
    }
    return data;
  }

  async insertConstructionTypesFromExcel(
    paramsDto: InsertConstructionTypesFromExcelDto,
    riskCategoriesService: RiskCategoriesService,
    queryRunner: QueryRunner,
  ) {
    const record = await this.generateRiskMajorCategoryRecordTypeFromExcel(
      paramsDto,
    );
    if (
      !(paramsDto instanceof InsertConstructionTypesFromExcelToContractorDto) &&
      !(paramsDto instanceof InsertConstructionTypesFromExcelToTongPlaceDto)
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} insertConstructionTypesFromExcel unsupported type`,
      });
    if (paramsDto instanceof InsertConstructionTypesFromExcelToContractorDto) {
      const { contractorUUID } = paramsDto;
      return await riskCategoriesService.insertContractorConstructionTypesFromExcel(
        record,
        contractorUUID,
        false,
        queryRunner,
      );
    }
    const { tongPlaceUUID } = paramsDto;
    return await riskCategoriesService.insertTongPlaceConstructionTypesFromExcel(
      record,
      tongPlaceUUID,
      false,
      queryRunner,
    );
  }
  async generateRiskMajorCategoryRecordTypeFromExcel(
    paramsDto: InsertConstructionTypesFromExcelDto,
  ): Promise<RiskMajorCategoryRecordType> {
    const HEADER_ROW_NUMBER = 1;
    const { excelFile, sheetName } = paramsDto;
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(excelFile.buffer);
    const targetSheetIndex = workbook.worksheets.findIndex(
      (sheet) => sheet.name === sheetName,
    );
    if (targetSheetIndex < 0)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sheetName or excel file`,
      });
    const sheet = workbook.worksheets[targetSheetIndex];
    const categoryMap: RiskMajorCategoryRecordType = {};
    sheet.eachRow(function (row, rowNumber) {
      if (HEADER_ROW_NUMBER >= rowNumber) return;
      const majorCategoryValue = isString(row.values[1])
        ? row.values[1].normalize('NFC')
        : map(row.values[1], 'text').join('').normalize('NFC');
      const subCategoryValue = isString(row.values[2])
        ? row.values[2].normalize('NFC')
        : map(row.values[2], 'text').join('').normalize('NFC');
      const riskFactorCategoryValue = isString(row.values[3])
        ? row.values[3].normalize('NFC')
        : map(row.values[3], 'text').join('').normalize('NFC');
      const counterMeasureValue = isString(row.values[4])
        ? row.values[4].normalize('NFC')
        : map(row.values[4], 'text').join('').normalize('NFC');
      categoryMap[majorCategoryValue] = {};
    });
    sheet.eachRow(function (row, rowNumber) {
      if (HEADER_ROW_NUMBER >= rowNumber) return;
      const majorCategoryValue = isString(row.values[1])
        ? row.values[1].normalize('NFC')
        : map(row.values[1], 'text').join('').normalize('NFC');
      const subCategoryValue = isString(row.values[2])
        ? row.values[2].normalize('NFC')
        : map(row.values[2], 'text').join('').normalize('NFC');
      const riskFactorCategoryValue = isString(row.values[3])
        ? row.values[3].normalize('NFC')
        : map(row.values[3], 'text').join('').normalize('NFC');
      const counterMeasureValue = isString(row.values[4])
        ? row.values[4].normalize('NFC')
        : map(row.values[4], 'text').join('').normalize('NFC');
      categoryMap[majorCategoryValue][subCategoryValue] = {};
    });
    sheet.eachRow(function (row, rowNumber) {
      if (HEADER_ROW_NUMBER >= rowNumber) return;
      const majorCategoryValue = isString(row.values[1])
        ? row.values[1].normalize('NFC')
        : map(row.values[1], 'text').join('').normalize('NFC');
      const subCategoryValue = isString(row.values[2])
        ? row.values[2].normalize('NFC')
        : map(row.values[2], 'text').join('').normalize('NFC');
      const riskFactorCategoryValue = isString(row.values[3])
        ? row.values[3].normalize('NFC')
        : map(row.values[3], 'text').join('').normalize('NFC');
      const counterMeasureValue = isString(row.values[4])
        ? row.values[4].normalize('NFC')
        : map(row.values[4], 'text').join('').normalize('NFC');
      categoryMap[majorCategoryValue][subCategoryValue][
        riskFactorCategoryValue
      ] = counterMeasureValue;
    });
    return categoryMap;
  }
}
