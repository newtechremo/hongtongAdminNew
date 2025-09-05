import { Logger, Module } from '@nestjs/common';
import { gptProvider } from './gpt.provider';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { GptService } from './gpt.service';
import { gptTokenizerProvider } from './gpt-tokenizer.provider';

@Module({
  providers: [gptTokenizerProvider, gptProvider, GptService],
  imports: [RemoLoggerModule.register(new Logger(TranslateModule.name))],
  exports: [gptTokenizerProvider, gptProvider, GptService],
})
export class TranslateModule {}
