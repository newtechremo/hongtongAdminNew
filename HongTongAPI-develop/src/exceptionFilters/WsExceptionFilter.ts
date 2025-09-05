import { BaseWsExceptionFilter, WsException } from '@nestjs/websockets';
import { ArgumentsHost, Injectable, Logger } from '@nestjs/common';
import { RemoLogger } from '../logger/RemoLogger';
import { ConfigService } from '@nestjs/config';
import { Environment } from '../utils/EnvValidator';

@Injectable()
export class WsExceptionFilter extends BaseWsExceptionFilter {
  private readonly logger = new RemoLogger(new Logger(WsExceptionFilter.name));
  constructor(private readonly configService: ConfigService) {
    super();
  }
  catch(exception: WsException, host: ArgumentsHost) {
    const client = host.switchToWs().getClient();
    const error =
      exception instanceof WsException ? exception.getError() : exception;
    this.logger.error(exception);
    const details =
      typeof error === 'string'
        ? { message: error }
        : { message: error.toString() };
    console.log('WsExceptionFilter');
    console.log({
      status: 'error',
      ...details,
      error,
    });
    // Send error response to the client
    const nodeENV = this.configService.get('NODE_ENV');
    if (nodeENV === Environment.Production) delete (error as Error).stack;
    client.emit(
      'error',
      JSON.stringify({
        status: 'error',
        ...details,
        error,
      }),
    );
  }
}
