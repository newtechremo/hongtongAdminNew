import { createMock } from '@golevelup/ts-jest';
import { ExecutionContext } from '@nestjs/common';
import { RequestHeader, RequestHeaderDecoratorFactory } from './RequestHeader';

describe('RequestHeader Decorator spec', () => {
  let mockExecutionContext;
  const mockHeaders = {
    headers: {
      authorization: `Bearer test`,
      '1': 1,
      '@': '@',
    },
  };

  beforeEach(() => {
    mockExecutionContext = createMock<ExecutionContext>({
      switchToHttp: () => ({
        getRequest: () => {
          return mockHeaders;
        },
      }),
    });
  });
  afterEach(() => {
    jest.clearAllMocks();
  });
  it('should exported & defined', () => {
    expect(RequestHeader).toBeDefined();
  });
  it('should return decorator', () => {
    const requestHeader = RequestHeader();
    expect(requestHeader).toBeDefined();
  });
  it('RequestHeaderDecoratorFactory spec', async () => {
    let result = await RequestHeaderDecoratorFactory(
      'authorization',
      mockExecutionContext,
    );
    expect(result).toBeDefined();
    expect(result).toEqual(mockHeaders.headers.authorization);
    result = await RequestHeaderDecoratorFactory(1, mockExecutionContext);
    expect(result).toBeDefined();
    expect(result).toEqual(mockHeaders.headers['1']);
    result = await RequestHeaderDecoratorFactory(
      'authorization',
      mockExecutionContext,
    );
    expect(result).toBeDefined();
    expect(result).toEqual(mockHeaders.headers.authorization);
    result = await RequestHeaderDecoratorFactory('@', mockExecutionContext);
    expect(result).toBeDefined();
    expect(result).toEqual(mockHeaders.headers['@']);
    result = await RequestHeaderDecoratorFactory(
      {} as any,
      mockExecutionContext,
    );
    expect(result).toBeDefined();
    expect(result).toEqual(mockHeaders.headers);
  });
});
