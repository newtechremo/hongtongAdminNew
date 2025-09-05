import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const RequestHeaderDecoratorFactory = async (
  property: string | number | symbol,
  ctx: ExecutionContext,
) => {
  const headers = ctx.switchToHttp().getRequest().headers;

  if (
    typeof property === 'string' ||
    typeof property === 'number' ||
    typeof property === 'symbol'
  ) {
    return headers[property];
  }

  return headers;
};
export const RequestHeader = createParamDecorator(
  RequestHeaderDecoratorFactory,
);
