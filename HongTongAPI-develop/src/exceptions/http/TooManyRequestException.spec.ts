import { TooManyRequestException } from './tooManyRequestException';
import { HttpException, HttpStatus } from '@nestjs/common';

describe('TooManyRequestException spec', () => {
  it('should exported & defined', function () {
    expect(TooManyRequestException).toBeDefined();
  });
  it('should return instance with message', function () {
    const message = 'message';
    const exceptionWithStringParam = new TooManyRequestException('message');
    expect(exceptionWithStringParam).toBeDefined();
    expect(exceptionWithStringParam).toBeInstanceOf(TooManyRequestException);
    expect(exceptionWithStringParam).toBeInstanceOf(HttpException);
    expect(exceptionWithStringParam.message).toBe(
      `Too Many Requests. ${message}`,
    );
    expect(exceptionWithStringParam.getStatus()).toBe(
      HttpStatus.TOO_MANY_REQUESTS,
    );
    const exceptionWithObjectParam = new TooManyRequestException({ message });
    expect(exceptionWithObjectParam).toBeDefined();
    expect(exceptionWithObjectParam).toBeInstanceOf(TooManyRequestException);
    expect(exceptionWithObjectParam).toBeInstanceOf(HttpException);
    expect(exceptionWithObjectParam.message).toBe(message);
    expect(exceptionWithObjectParam.getStatus()).toBe(
      HttpStatus.TOO_MANY_REQUESTS,
    );
    const exceptionWithObjectParamNotIncludeMessage =
      new TooManyRequestException({ message: null });
    expect(exceptionWithObjectParamNotIncludeMessage).toBeDefined();
    expect(exceptionWithObjectParamNotIncludeMessage).toBeInstanceOf(
      TooManyRequestException,
    );
    expect(exceptionWithObjectParamNotIncludeMessage).toBeInstanceOf(
      HttpException,
    );
    expect(exceptionWithObjectParamNotIncludeMessage.message).toBe(
      `Too Many Requests.`,
    );
    expect(exceptionWithObjectParamNotIncludeMessage.getStatus()).toBe(
      HttpStatus.TOO_MANY_REQUESTS,
    );
    const errorBody = {
      message: 'Temporary Not Found. cause locked.',
      status: 'temporary',
    };
    const exceptionWithObjectParamIncludeMessageAndCode =
      new TooManyRequestException(errorBody);
    expect(exceptionWithObjectParamIncludeMessageAndCode).toBeDefined();
    expect(exceptionWithObjectParamIncludeMessageAndCode).toBeInstanceOf(
      TooManyRequestException,
    );
    expect(exceptionWithObjectParamIncludeMessageAndCode).toBeInstanceOf(
      HttpException,
    );
    expect(exceptionWithObjectParamIncludeMessageAndCode.message).toBe(
      `Temporary Not Found. cause locked.`,
    );
    const errorResponse: any =
      exceptionWithObjectParamIncludeMessageAndCode.getResponse();
    expect(errorResponse).toBeDefined();
    expect(errorResponse.message).toBeDefined();
    expect(errorResponse.status).toBeDefined();
    expect(errorResponse).toEqual(errorBody);
    expect(exceptionWithObjectParamIncludeMessageAndCode.getStatus()).toBe(
      HttpStatus.TOO_MANY_REQUESTS,
    );
  });
});
