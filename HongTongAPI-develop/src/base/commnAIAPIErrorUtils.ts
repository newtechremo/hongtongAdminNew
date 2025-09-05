import { HttpStatusCode } from 'axios';
import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { TooManyRequestException } from '../exceptions/http/tooManyRequestException';

export const generateAIAPIFailedError = (err) => {
  const statusCode: HttpStatusCode = err.response ? err.response.status : null;
  switch (statusCode) {
    case HttpStatusCode.BadRequest:
      return new BadRequestException({
        message: `AI API Bad Request, ${
          err.response ? err.response.message : ''
        }`,
      });
    case HttpStatusCode.Unauthorized:
      return new BadRequestException({ message: 'AI API Unauthorized' });
    case HttpStatusCode.Forbidden:
      return new ForbiddenException({ message: 'AI API Forbidden' });
    case HttpStatusCode.NotFound:
      return new NotFoundException({ message: 'AI API NotFound' });
    case HttpStatusCode.TooManyRequests:
      return new TooManyRequestException({
        message: 'AI API TooManyRequests',
      });
    default:
      return new InternalServerErrorException({
        message: `AI API Something was wrong. given statusCode ${statusCode}`,
      });
  }
};
export const generateSENSAPIFailedError = (err) => {
  const statusCode: HttpStatusCode = err.response ? err.response.status : null;
  switch (statusCode) {
    case HttpStatusCode.BadRequest:
      return new BadRequestException({
        message: `SENS API Bad Request, ${
          err.response ? err.response.message : ''
        }`,
      });
    case HttpStatusCode.Unauthorized:
      return new BadRequestException({ message: 'SENS API Unauthorized' });
    case HttpStatusCode.Forbidden:
      return new ForbiddenException({ message: 'SENS API Forbidden' });
    case HttpStatusCode.NotFound:
      return new NotFoundException({ message: 'SENS API NotFound' });
    case HttpStatusCode.TooManyRequests:
      return new TooManyRequestException({
        message: 'SENS API TooManyRequests',
      });
    default:
      return new InternalServerErrorException({
        message: `SENS API Something was wrong. given statusCode ${statusCode}`,
      });
  }
};
export const generateSLACKAPIFailedError = (err) => {
  const statusCode: HttpStatusCode = err.response ? err.response.status : null;
  switch (statusCode) {
    case HttpStatusCode.BadRequest:
      return new BadRequestException({
        message: `SLACK API Bad Request, ${
          err.response ? err.response.message : ''
        }`,
      });
    case HttpStatusCode.Unauthorized:
      return new BadRequestException({ message: 'SLACK API Unauthorized' });
    case HttpStatusCode.Forbidden:
      return new ForbiddenException({ message: 'SLACK API Forbidden' });
    case HttpStatusCode.NotFound:
      return new NotFoundException({ message: 'SLACK API NotFound' });
    case HttpStatusCode.TooManyRequests:
      return new TooManyRequestException({
        message: 'SLACK API TooManyRequests',
      });
    default:
      return new InternalServerErrorException({
        message: `SLACK API Something was wrong. given statusCode ${statusCode}`,
      });
  }
};
export const throwAiApiInternalServerErrorException = (
  isErrors: ValidationError[],
) => {
  throw new InternalServerErrorException(isErrors);
};
