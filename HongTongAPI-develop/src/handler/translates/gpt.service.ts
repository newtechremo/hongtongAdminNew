import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { GPT, GPT_TOKENIZER } from '../../constants/ProvideConstants';
import OpenAI from 'openai';
import { GPTTokenizerType } from './gpt-tokenizer.provider';
import { gptRole, LanguageCodeType } from './constants/language-name-from-code';
import { gptSafetyManagers } from './constants/gpt-safety-managers';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { validate } from 'class-validator';

@Injectable()
export class GptService {
  public readonly DEFAULT_USE_MODEL = 'gpt-4o-mini-2024-07-18';
  constructor(
    @Inject(GPT) private gptClient: OpenAI,
    @Inject(GPT_TOKENIZER) private tokenizer: GPTTokenizerType,
  ) {}
  async chat(
    content: string,
    srcLanguageCode: LanguageCodeType,
    targetLanguageCode: LanguageCodeType,
  ): Promise<{
    completions: OpenAI.Chat.Completions.ChatCompletion;
    userPromptTokenSize: number;
    systemPromptTokenSize: number;
  }> {
    const { userPromptTokens, systemPromptTokens } = await this.getTokenSize(
      [
        {
          role: gptRole.system,
          content: gptSafetyManagers[srcLanguageCode][targetLanguageCode],
        },
      ],
      [
        {
          role: gptRole.user,
          content,
        },
      ],
      100000,
    );
    const completions = await this.gptClient.chat.completions.create({
      model: this.DEFAULT_USE_MODEL,
      messages: [
        {
          role: gptRole.system,
          content: gptSafetyManagers[srcLanguageCode][targetLanguageCode],
        },
        {
          role: gptRole.user,
          content,
        },
      ],
    });
    const userPromptTokenSize = userPromptTokens[0].length;
    const systemPromptTokenSize = systemPromptTokens[0].length;
    return { completions, userPromptTokenSize, systemPromptTokenSize };
  }

  async chatCompletionMessageValidate<T extends NonNullable<unknown>>(
    excludeEqualCheckKeys: Array<string>,
    dtoCls: ClassConstructor<T>,
    srcData: any,
    targetData: any,
  ) {
    const { srcDataKeys, resultMap, isValid } =
      this.checkValidStructureAndEquality(
        srcData,
        targetData,
        excludeEqualCheckKeys,
      );
    if (!isValid) {
      return new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} openai response is invalid`,
        reason: Array.from(resultMap.entries())
          .filter(
            ([, result]) => !result.isValidStructure || !result.isEqualState,
          )
          .map(([key, result]) => {
            const errorObject = {
              property: key,
              constraints: [],
            };
            if (!result.isValidStructure) {
              const constraint = {};
              constraint[key] = `${key} must be a valid structure`;
              errorObject.constraints.push(constraint);
            }
            if (result.isEqualState) {
              const constraint = {};
              constraint[key] = `${key} must be a equal value`;
              errorObject.constraints.push(constraint);
            }
          })
          .flat(),
      });
    }
    const instance = plainToInstance(dtoCls, targetData);
    srcDataKeys.forEach((key) => {
      if (excludeEqualCheckKeys.includes(key)) {
        instance[key] = srcData[key];
        return;
      }
    });
    const isErrors = await validate(instance);
    if (isErrors) {
      throw new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} openai response is invalid`,
        reason: isErrors,
      });
    }
    return instance;
  }

  checkValidStructureAndEquality(
    srcData: any,
    targetData: any,
    excludeEqualCheckKeys: Array<string>,
  ) {
    const srcDataKeys = Object.keys(srcData);
    const resultMap = new Map<
      string,
      { isEqualState: boolean; isValidStructure: boolean }
    >();
    let isValid = true;
    srcDataKeys.forEach((key) => {
      const result = { isEqualState: true, isValidStructure: true };
      resultMap.set(key, result);
      if (!targetData[key]) {
        result.isValidStructure = false;
        isValid = false;
      }
      if (!excludeEqualCheckKeys.includes(key)) {
        if (targetData[key] !== srcData[key]) {
          result.isEqualState = false;
          isValid = false;
        }
      }
      resultMap.set(key, result);
    });
    return { srcDataKeys, resultMap, isValid };
  }
  getTokenSize(
    systemPrompts: Array<{
      role: 'system';
      content: string;
    }>,
    contentPrompts: Array<{
      role: 'user';
      content: string;
    }>,
    timeout = 10000,
  ): Promise<{ userPromptTokens: number[][]; systemPromptTokens: number[][] }> {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('getTokenSize Operation timed out'));
      }, timeout);

      try {
        const systemPromptTokens = systemPrompts.map((prompt) =>
          this.tokenizer.encode(
            JSON.stringify({
              content: prompt.content,
            }),
            {},
          ),
        );
        const userPromptTokens = contentPrompts.map((prompt) =>
          this.tokenizer.encode(
            JSON.stringify({
              content: prompt.content,
            }),
            {},
          ),
        );

        clearTimeout(timeoutId);
        resolve({ userPromptTokens, systemPromptTokens });
      } catch (error) {
        clearTimeout(timeoutId);
        reject(error);
      }
    });
  }
}
