// src/http/http.module.ts
import { Global, Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import {
  HTTPModuleDefaultMaxRedirect,
  HTTPModuleDefaultTimeOut,
} from '../constants/HTTPModuleConstants';

@Global()
@Module({
  imports: [
    HttpModule.register({
      timeout: HTTPModuleDefaultTimeOut,
      maxRedirects: HTTPModuleDefaultMaxRedirect,
    }),
  ],
  exports: [
    HttpModule.register({
      timeout: HTTPModuleDefaultTimeOut,
      maxRedirects: HTTPModuleDefaultMaxRedirect,
    }),
  ],
})
export class GlobalHttpModule {}
