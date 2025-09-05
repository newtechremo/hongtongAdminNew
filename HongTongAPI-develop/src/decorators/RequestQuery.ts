import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const RequestQueryDecoratorFactory = async (
  property: string | number | symbol,
  ctx: ExecutionContext,
) => {
  const query = ctx.switchToHttp().getRequest().query;

  if (
    typeof property === 'string' ||
    typeof property === 'number' ||
    typeof property === 'symbol'
  ) {
    return query[property];
  }

  return query;
};
export const RequestQuery = createParamDecorator(RequestQueryDecoratorFactory);
