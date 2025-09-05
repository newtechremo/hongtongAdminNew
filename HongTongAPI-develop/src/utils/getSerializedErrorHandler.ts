import {
  BadRequestException,
  ConflictException,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';
import { RemoLogger } from '../logger/RemoLogger';
import {
  MYSQL_CAN_NOT_NULL_ERROR_NO,
  MYSQL_DATA_TOO_LONG_ERROR_NO,
  MYSQL_DEFAULT_FOR_FIELD_ERROR_NO,
  MYSQL_DUPLICATED_ERROR_NO,
  MYSQL_FK_DELETE_EXIST_CHILD_ERROR_NO,
  MYSQL_FK_NOT_EXIST_IN_PARENT_ERROR_NO,
  MYSQL_FK_NOT_EXIST_PARENT_ERROR_NO,
  MYSQL_INCORRECT_DATE_ERROR_NO,
  MYSQL_INCORRECT_STRING_VALUE_ERROR_NO,
  MYSQL_INVALID_DATA_TYPE_ERROR_NO,
  MYSQL_LOCKED_ERROR_NO,
  MYSQL_NOT_MATCH_COLUMN_COUNT_ERROR_NO,
} from '../constants/MySQLErrorConstants';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
} from '../constants/ErrorDescriptionConstants';
import mongoose from 'mongoose';

export type MYSQL_ERROR_HANDLER_MODE = 'throw' | 'return';
export const MYSQLErrorHandler = (
  e: Error | any,
  mode: MYSQL_ERROR_HANDLER_MODE = 'throw',
) => {
  if (e.errno === undefined || e.errno === null) {
    const error = new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} MySQL Error Handler Something was wrong`,
    });
    if (mode === 'throw') throw error;
    return error;
  }
  const conflictException = new ConflictException({
    message: `${CONFLICT_RESPONSE_MESSAGE} invalid conflict params.`,
  });
  const badRequestExceptionWithDefaultValue = new BadRequestException({
    message: `Bad request. invalid params. not has default value ${
      e.sqlMessage ? e.sqlMessage : ''
    }`,
  });

  const badRequestExceptionWithCommonIssue = new BadRequestException({
    message: `Bad request. invalid params. in DB ${
      e.sqlMessage ? e.sqlMessage : ''
    }`,
  });
  const badRequestExceptionWithLock = new BadRequestException({
    message: `Bad request. These API must be requested one by one. Concurrent requests are blocked.`,
  });
  const commonInternalServerErrorException = new InternalServerErrorException({
    message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} in DB ${
      e.sqlMessage ? e.sqlMessage : ''
    }`,
  });
  switch (e.errno) {
    case MYSQL_DUPLICATED_ERROR_NO:
      if (mode === 'throw') throw conflictException;
      return conflictException;
    case MYSQL_DEFAULT_FOR_FIELD_ERROR_NO:
      if (mode === 'throw') throw badRequestExceptionWithDefaultValue;
      return badRequestExceptionWithDefaultValue;
    case MYSQL_LOCKED_ERROR_NO:
      if (mode === 'throw') throw badRequestExceptionWithLock;
      return badRequestExceptionWithLock;
    case MYSQL_CAN_NOT_NULL_ERROR_NO:
    case MYSQL_NOT_MATCH_COLUMN_COUNT_ERROR_NO:
    case MYSQL_FK_NOT_EXIST_PARENT_ERROR_NO:
    case MYSQL_FK_DELETE_EXIST_CHILD_ERROR_NO:
    case MYSQL_INVALID_DATA_TYPE_ERROR_NO:
    case MYSQL_INCORRECT_DATE_ERROR_NO:
    case MYSQL_INCORRECT_STRING_VALUE_ERROR_NO:
    case MYSQL_DATA_TOO_LONG_ERROR_NO:
    case MYSQL_FK_NOT_EXIST_IN_PARENT_ERROR_NO:
      if (mode === 'throw') throw badRequestExceptionWithCommonIssue;
      return badRequestExceptionWithCommonIssue;
    default:
      if (mode === 'throw') throw commonInternalServerErrorException;
      return commonInternalServerErrorException;
  }
};
export const getSerializedErrorHandler = (logger: RemoLogger) => {
  return (e: Error | HttpException | any) => {
    logger.error(e);
    // console.log('getSerializedErrorHandler', e);
    if (e instanceof HttpException) {
      return e;
    }
    // if (e.errno === MYSQL_LOCKED_ERROR_NO) {
    //   return new BadRequestException({
    //     message: `Bad request. These API must be requested one by one. Concurrent requests are blocked.`,
    //   });
    // }
    if (e.errno) MYSQLErrorHandler(e);
    if (e instanceof mongoose.Error.ValidationError) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} MongoDB validate error.`,
        mongoValidationError: e.errors,
      });
    }
    return new InternalServerErrorException({
      message: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    });
  };
};
