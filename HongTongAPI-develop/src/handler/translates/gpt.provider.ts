import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { GPT } from '../../constants/ProvideConstants';

export const gptProvider = {
  provide: GPT,
  useFactory: (configService: ConfigService) => {
    const openAIApiV1BaseURL = 'https://api.openai.com/v1';
    const openai = new OpenAI({
      apiKey: configService.get('OPENAI_API_KEY')
        ? configService.get('OPENAI_API_KEY')
        : 'test',
      organization: configService.get('OPENAI_ORG_ID')
        ? configService.get('OPENAI_ORG_ID')
        : 'test',
      project: configService.get('OPENAI_PROJECT_ID')
        ? configService.get('OPENAI_PROJECT_ID')
        : null,
      baseURL: configService.get('OPENAI_BASE_URL')
        ? configService.get('OPENAI_BASE_URL')
        : openAIApiV1BaseURL,
    });
    return openai;
  },
  inject: [ConfigService],
};
