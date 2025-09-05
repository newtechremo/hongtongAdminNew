import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { UsersService } from '../users/users.service';
import { plainToInstance } from 'class-transformer';
import { SignInBackOfficeAdminDto } from '../users/dto/sign-in-user.dto';
import { validate } from 'class-validator';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BasicAuthMiddleware implements NestMiddleware {
  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const env = this.configService.get('NODE_ENV');
    if (!(env === 'production' || env === 'development')) return next();
    const reqCredential =
      req.get('authorization')?.split('Basic ')?.[1] ?? null;
    if (!reqCredential) {
      res.setHeader(
        'WWW-Authenticate',
        'Basic realm="Your realm", charset="UTF-8"',
      );
      res.sendStatus(401);
      return;
    }
    const decodedCredential = Buffer.from(reqCredential, 'base64').toString(
      'utf-8',
    );

    // Split the decoded string into username and password
    const [user, password] = decodedCredential.split(':');
    const authDto = plainToInstance(SignInBackOfficeAdminDto, {
      phone: user,
      password,
    });
    const isErrors = await validate(authDto);
    if (isErrors.length) {
      res.setHeader(
        'WWW-Authenticate',
        'Basic realm="Your realm", charset="UTF-8"',
      );
      res.sendStatus(401);
      return;
    }
    try {
      await this.usersService.signInBackOfficeAdminAccount(authDto, false);
      next();
    } catch (e) {
      res.setHeader(
        'WWW-Authenticate',
        'Basic realm="Your realm", charset="UTF-8"',
      );
      res.sendStatus(401);
    }
  }
}
