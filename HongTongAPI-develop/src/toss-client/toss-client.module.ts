import { Module } from '@nestjs/common';
import { tossClientProvider } from './toss-client.provider';

@Module({
  imports: [],
  providers: [tossClientProvider],
  exports: [tossClientProvider],
})
export class TossClientModule {}
