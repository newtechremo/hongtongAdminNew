import { SwaggerDocumentBuilder } from './SwaggerDocumentBuilder';
import { Test } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule } from '@nestjs/swagger';
import { isErrorNull } from '../utils/TestUtil';

describe('SwaggerDocumentBuilder spec', () => {
  let app: NestExpressApplication;
  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [],
    }).compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    await app.init();
  });
  afterEach(() => {
    jest.clearAllMocks();
  });
  afterAll(async () => {
    await app.close();
  });
  it('should exported & defined', () => {
    expect(SwaggerDocumentBuilder).toBeDefined();
  });
  it('should return instance', () => {
    const params: any = {};
    expect(SwaggerDocumentBuilder.getInstance(params)).toBeDefined();
  });
  it('should return app', () => {
    const params: any = {};
    expect(SwaggerDocumentBuilder.getInstance(params).app).toBeDefined();
  });
  it('should throw Error', () => {
    let isError = null;
    try {
      SwaggerDocumentBuilder.getInstance(app).setup();
    } catch (e) {
      isError = e;
    }
    isError = isErrorNull(isError);
    expect(isError).not.toBeNull();
    expect(isError.message).toEqual(
      `${SwaggerDocumentBuilder.name}.setup must be called after build`,
    );
  });
  it('should return self instance', () => {
    jest.spyOn(SwaggerModule, 'createDocument').mockImplementation(() => {
      return {} as any;
    });
    const instance = SwaggerDocumentBuilder.getInstance(app).build();
    expect(instance).toBeDefined();
    expect(instance).toBeInstanceOf(SwaggerDocumentBuilder);
  });
});
