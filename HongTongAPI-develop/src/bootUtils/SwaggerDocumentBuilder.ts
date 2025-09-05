import { NestExpressApplication } from '@nestjs/platform-express';
import { OpenAPIObject } from '@nestjs/swagger/dist/interfaces';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../settings/QuotaManager';
import * as fs from 'fs';
import * as path from 'path';
import { Environment } from '../utils/EnvValidator';

export class SwaggerDocumentBuilder {
  private static instance: SwaggerDocumentBuilder;
  private readonly _app: NestExpressApplication;
  private _document_settings: OpenAPIObject;

  constructor(app: NestExpressApplication) {
    this._app = app;
  }

  get app(): NestExpressApplication {
    return this._app;
  }

  public static getInstance(
    app: NestExpressApplication,
  ): SwaggerDocumentBuilder {
    if (!SwaggerDocumentBuilder.instance) {
      SwaggerDocumentBuilder.instance = new SwaggerDocumentBuilder(app);
    }
    return SwaggerDocumentBuilder.instance;
  }

  public build(): SwaggerDocumentBuilder {
    const versionTagRegExp = /##{1,2} \[\d{1,10}\.\d{1,10}\.\d{1,10}]/g;
    const changeLog = fs.readFileSync(path.join(process.cwd(), 'CHANGELOG.md'));
    // 변경 사항 분할
    const changes = changeLog.toString().split(versionTagRegExp);
    const versionMatches = [...changeLog.toString().matchAll(versionTagRegExp)];
    // 최근 5개의 변경 사항 추출
    const recentChanges = changes
      .slice(0, 5)
      .map((changeString, index) => {
        if (index === 0) return;
        if (!versionMatches[index - 1]) return;
        return `${versionMatches[index - 1][0]}${changeString}`;
      })
      .join('\n');

    const apiDocumentBuilder = new DocumentBuilder()
      .setTitle(process.env.npm_package_name)
      .setDescription(
        process.env.npm_package_description + '\n' + recentChanges,
      )
      .setVersion(process.env.npm_package_version)
      .addBearerAuth(
        {
          // I was also testing it without prefix 'Bearer ' before the JWT
          description: `[just text field] Please enter token(센터 관리자의 본인 API 호출시에는 센터관리자 토큰과 동일한 값 들어가면 됨) in following format: Bearer <JWT>`,
          name: 'authorization',
          bearerFormat: 'Bearer', // I`ve tested not to use this field, but the result was the same
          scheme: 'Bearer',
          type: 'http', // I`ve attempted type: 'apiKey' too
          in: 'Header',
        },
        'authorization', // This name here is important for matching up with @ApiBearerAuth() in your controller!
      );
    for (const key of Object.values(RESOURCE_ENUM)) {
      apiDocumentBuilder.addTag(key, `${key} resource api`);
    }
    const options = apiDocumentBuilder.build();
    this.setDocumentSettings(SwaggerModule.createDocument(this.app, options));
    return this;
  }

  public setup(): void {
    const directoryPath = '/client/swagger';
    if (!this.getDocumentSettings()) {
      throw new Error(
        `${SwaggerDocumentBuilder.name}.setup must be called after build`,
      );
    }
    if (!this.app) {
      throw new Error(`${SwaggerDocumentBuilder.name}.app must be set.`);
    }
    try {
      fs.accessSync(path.join(process.cwd(), directoryPath), fs.constants.F_OK);
    } catch (e) {
      fs.mkdirSync(path.join(process.cwd(), directoryPath), {
        recursive: true,
      });
    }
    if (process.env.NODE_ENV === Environment.Production) {
      fs.writeFileSync(
        path.join(process.cwd(), directoryPath, 'api.json'),
        JSON.stringify(this.getDocumentSettings()),
      );
    }
    fs.writeFileSync(
      path.join(process.cwd(), directoryPath, 'api.json'),
      JSON.stringify(this.getDocumentSettings()),
    );
    SwaggerModule.setup('api', this.app, this.getDocumentSettings(), {
      swaggerOptions: { docExpansion: 'none' },
    });
  }

  private getDocumentSettings(): OpenAPIObject {
    return this._document_settings;
  }

  private setDocumentSettings(value: OpenAPIObject) {
    this._document_settings = value;
  }
}
