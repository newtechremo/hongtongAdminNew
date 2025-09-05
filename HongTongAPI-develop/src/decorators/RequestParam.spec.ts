import { createMock } from '@golevelup/ts-jest';
import { ExecutionContext } from '@nestjs/common';
import { RequestParam, RequestParamDecoratorFactory } from './RequestParam';

describe('RequestParam Decorator spec', () => {
  let mockExecutionContext;
  const mockParams = {
    params: {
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
    expect(RequestParam).toBeDefined();
  });
  it('should return decorator', () => {
    const requestParam = RequestParam();
    expect(requestParam).toBeDefined();
  });
  it('RequestParamDecoratorFactory spec', async () => {
    let result = await RequestParamDecoratorFactory(
      'authorization',
      mockExecutionContext,
    );
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.params.authorization);
    result = await RequestParamDecoratorFactory(1, mockExecutionContext);
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.params['1']);
    result = await RequestParamDecoratorFactory(
      'authorization',
      mockExecutionContext,
    );
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.params.authorization);
    result = await RequestParamDecoratorFactory('@', mockExecutionContext);
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.params['@']);
    result = await RequestParamDecoratorFactory(
      {} as any,
      mockExecutionContext,
    );
    expect(result).toBeDefined();
    expect(result).toEqual(mockParams.params);
  });
});
