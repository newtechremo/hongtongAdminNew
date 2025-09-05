import { NestExpressApplication } from '@nestjs/platform-express';
import * as fs from 'fs';
import * as path from 'path';
import {
  AsyncApiDocumentBuilder,
  AsyncApiModule,
  AsyncServerObject,
} from 'nestjs-asyncapi';
import { ConfigService } from '@nestjs/config';
import { Environment } from '../utils/EnvValidator';
import { AsyncApiDocument } from 'nestjs-asyncapi/lib/interface';
import { WEB_SOCKET_PATH_ENUM } from '../handler/message-gate-way/paths/WebSocketPath';
import { MessagesNameSpaces } from '../handler/message-gate-way/namespaces/MessagesNameSpaces';

export class WsAsyncAPIDocumentBuilder {
  private static instance: WsAsyncAPIDocumentBuilder;
  private readonly _app: NestExpressApplication;
  private _document_settings: AsyncApiDocument;

  constructor(app: NestExpressApplication) {
    this._app = app;
  }

  get app(): NestExpressApplication {
    return this._app;
  }

  public static getInstance(
    app: NestExpressApplication,
  ): WsAsyncAPIDocumentBuilder {
    if (!WsAsyncAPIDocumentBuilder.instance) {
      WsAsyncAPIDocumentBuilder.instance = new WsAsyncAPIDocumentBuilder(app);
    }
    return WsAsyncAPIDocumentBuilder.instance;
  }
  public build(): WsAsyncAPIDocumentBuilder {
    const changeLog = fs.readFileSync(path.join(process.cwd(), 'CHANGELOG.md'));
    // 변경 사항 분할
    const changes = changeLog.toString().split(/(?=### \[0\.\d+\.\d+)/g);
    const configService = this.app.get<ConfigService>(ConfigService);
    const HOST = configService.get('HOST');
    const PORT = configService.get('PORT');
    const NODE_ENV = configService.get('NODE_ENV');
    const PROTOCOL =
      NODE_ENV === Environment.Production ||
      NODE_ENV === Environment.Development
        ? 'wss'
        : 'ws';
    const rootGateWay: AsyncServerObject = {
      url: `${PROTOCOL}://${HOST}:${PORT}${WEB_SOCKET_PATH_ENUM['/messages']}`,
      protocol: 'socket.io',
      protocolVersion: '4',
      description:
        'Allows you to connect using the websocket protocol to our Socket.io server.',
      security: [{ 'user-password': [] }],
      variables: {
        port: {
          description: 'Secure connection (TLS) is available through port 443.',
          default: '443',
        },
      },
      bindings: {},
    };
    const tongPlaceGateWay: AsyncServerObject = {
      url: `${PROTOCOL}://${HOST}:${PORT}${MessagesNameSpaces['/tong-places']}`,
      protocol: 'socket.io',
      protocolVersion: '4',
      description: '출근 승인 여부와 상관없이 현장 권한자 네임스페이스',
      security: [{ 'user-password': [] }],
      variables: {
        port: {
          description: 'Secure connection (TLS) is available through port 443.',
          default: '443',
        },
      },
      bindings: {},
    };
    const tongPlaceApprovedAttendanceGateWay: AsyncServerObject = {
      url: `${PROTOCOL}://${HOST}:${PORT}${MessagesNameSpaces['/tong-places/approved-attendances']}`,
      protocol: 'socket.io',
      protocolVersion: '4',
      description: '츌근 승인자 연결 네임스페이스',
      security: [{ 'user-password': [] }],
      variables: {
        port: {
          description: 'Secure connection (TLS) is available through port 443.',
          default: '443',
        },
      },
      bindings: {},
    };
    // 최근 5개의 변경 사항 추출
    const recentChanges = changes.slice(0, 5).join('\n');
    const options = new AsyncApiDocumentBuilder()
      .setTitle(process.env.npm_package_name)
      .setDescription(
        process.env.npm_package_description + '\n' + recentChanges,
      )
      .setVersion(process.env.npm_package_version)
      .setDefaultContentType('application/json')
      .addSecurity('user-password', { type: 'userPassword' })
      .addServers([
        {
          name: '루트게이트웨이',
          server: rootGateWay,
        },
        {
          name: '출근 승인 여부와 상관없이 현장 권한자 네임스페이스',
          server: tongPlaceGateWay,
        },
        {
          name: '츌근 승인자 연결 네임스페이스',
          server: tongPlaceApprovedAttendanceGateWay,
        },
      ])
      .build();

    this.setDocumentSettings(AsyncApiModule.createDocument(this.app, options));
    return this;
  }
  public async setup(): Promise<void> {
    await AsyncApiModule.setup('socket', this._app, this.getDocumentSettings());
  }
  private getDocumentSettings(): AsyncApiDocument {
    return this._document_settings;
  }

  private setDocumentSettings(value: AsyncApiDocument) {
    this._document_settings = value;
  }
}
