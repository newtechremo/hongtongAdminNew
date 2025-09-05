import { HealthStatusCheckGuard } from './HealthStatusCheckGuard';
import { createMock } from '@golevelup/ts-jest';
import { ExecutionContext, ServiceUnavailableException } from '@nestjs/common';
import { isErrorNull } from '../utils/TestUtil';

describe(`${HealthStatusCheckGuard.name} spec`, () => {
  const DummyIsOperatingNormallyInfo = {
    isOperatingNormally: true,
    status: null,
  };
  const healthStatusCheckGuard: HealthStatusCheckGuard =
    new HealthStatusCheckGuard();
  it('should return true', function () {
    const param = {
      headers: {},
      isOperatingNormallyInfo: DummyIsOperatingNormallyInfo,
    };
    const mockExecutionContextParams = createMock<ExecutionContext>({
      switchToHttp: () => ({
        getRequest: () => param,
      }),
    });
    const result = healthStatusCheckGuard.canActivate(
      mockExecutionContextParams,
    );
    expect(result).toEqual(true);
  });
  it('should throw ServiceUnavailableException', function () {
    const isOperatingNormallyInfo = {
      isOperatingNormally: false,
      status: {},
    };
    const param = {
      headers: {},
      isOperatingNormallyInfo,
    };
    const mockExecutionContextParams = createMock<ExecutionContext>({
      switchToHttp: () => ({
        getRequest: () => param,
      }),
    });
    let isError = null;
    try {
      healthStatusCheckGuard.canActivate(mockExecutionContextParams);
    } catch (e) {
      isError = e;
    }
    isError = isErrorNull(isError);
    expect(isError).not.toBeNull();
    expect(isError).toBeInstanceOf(ServiceUnavailableException);
    expect(JSON.parse(isError.message)).toEqual(isOperatingNormallyInfo);
  });
});
