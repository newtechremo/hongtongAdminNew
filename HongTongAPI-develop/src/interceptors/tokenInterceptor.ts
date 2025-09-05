import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { UsersService } from '../handler/users/users.service';

@Injectable()
export class TokenInterceptor implements NestInterceptor {
  constructor(private readonly usersService: UsersService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    try {
      const req = context.switchToHttp().getRequest();
      const userUUID = req.decodedToken.user.user.uuid;
      const { accessToken, refreshToken } =
        await this.usersService.createUserToken(userUUID);

      return next.handle().pipe(
        map((data) => {
          return {
            ...data, // Original return value from the controller method
            accessToken,
            refreshToken,
          };
        }),
      );
    } catch (e) {
      throw e;
    }
  }
}
