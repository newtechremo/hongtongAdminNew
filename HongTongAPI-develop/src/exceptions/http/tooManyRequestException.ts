import { HttpException, HttpStatus } from '@nestjs/common';

export class TooManyRequestException extends HttpException {
  constructor(message: string | Record<string, any>) {
    const isString = typeof message === 'string';
    if (isString) {
      super(`Too Many Requests. ${message}`, HttpStatus.TOO_MANY_REQUESTS);
      return;
    }
    if (!message['message']) {
      super(`Too Many Requests.`, HttpStatus.TOO_MANY_REQUESTS);
      return;
    }
    super(HttpException.createBody(message), HttpStatus.TOO_MANY_REQUESTS);
  }
}
