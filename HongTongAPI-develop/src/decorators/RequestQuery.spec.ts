import { createMock } from '@golevelup/ts-jest';
import { ExecutionContext } from '@nestjs/common';
import { RequestQuery, RequestQueryDecoratorFactory } from './RequestQuery';

describe('RequestQuery Decorator spec', () => {
  let mockExecutionContext;
  const mockParams = {
    query: {
      authorization: `Bearer test`,
      '1': 1,
      '@': '@',
    },
  };
  beforeEach(() => {
    mockExecutionContext = createMock<ExecutionContext>({
      switchToHttp: () => ({
        getRequest: () => {
          return mockParams;
        },
      }),
    });
  });
  afterEach(() => {
    jest.clearAllMocks();
  });
  it('should exported & defined', () => {
    expect(RequestQuery).toBeDefined();
  });
  it('should return decorator', () => {
    const requestParam = RequestQuery();
    expect(requestParam).toBeDefined();
  });
  it('RequestParamDecoratorFactory spec', async () => {
    let result = await RequestQueryDecoratorFactory(
      'authorization',
      mockExecutionContext,
    );
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.query.authorization);
    result = await RequestQueryDecoratorFactory(1, mockExecutionContext);
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.query['1']);
    result = await RequestQueryDecoratorFactory(
      'authorization',
      mockExecutionContext,
    );
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.query.authorization);
    result = await RequestQueryDecoratorFactory('@', mockExecutionContext);
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.query['@']);
    result = await RequestQueryDecoratorFactory(
      {} as any,
      mockExecutionContext,
    );
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.query);
  });
});
