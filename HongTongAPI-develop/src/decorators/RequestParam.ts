import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const RequestParamDecoratorFactory = async (
  property: string | number | symbol,
  ctx: ExecutionContext,
) => {
  const params = ctx.switchToHttp().getRequest().params;

  if (
    typeof property === 'string' ||
    typeof property === 'number' ||
    typeof property === 'symbol'
  ) {
    return params[property];
  }

  return params;
};
export const RequestParam = createParamDecorator(RequestParamDecoratorFactory);
