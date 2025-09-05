// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import api from 'gpt-tokenizer/model/gpt-4o';
import { GPT_TOKENIZER } from '../../constants/ProvideConstants';
import { ChatMessage, EncodeOptions } from 'gpt-tokenizer/esm/GptEncoding';

export type GPTTokenizerType = {
  encode: (lineToEncode: string, encodeOptions?: EncodeOptions) => number[];
  decodeGenerator: (
    inputTokensToDecode: Iterable<number>,
  ) => Generator<string, void>;
  encodeChat: (
    chat: readonly ChatMessage[],
    model?:
      | 'gpt-4'
      | 'gpt-4-32k'
      | 'gpt-4-0314'
      | 'gpt-4-32k-0314'
      | 'gpt-3.5-turbo'
      | 'gpt-3.5-turbo-0301'
      | 'gpt-3.5-turbo-0613'
      | 'gpt-3.5-turbo-16k-0613'
      | 'gpt-4o'
      | 'text-davinci-003'
      | 'text-davinci-002'
      | string,
  ) => number[];
  encodeGenerator: (
    lineToEncode: string,
    { allowedSpecial, disallowedSpecial }?: EncodeOptions,
  ) => Generator<number[], number, undefined>;
  isWithinTokenLimit: (
    input: string | Iterable<ChatMessage>,
    tokenLimit: number,
  ) => false | number;
  encodeChatGenerator: (
    chat: Iterable<ChatMessage>,
    model?:
      | 'gpt-4'
      | 'gpt-4-32k'
      | 'gpt-4-0314'
      | 'gpt-4-32k-0314'
      | 'gpt-3.5-turbo'
      | 'gpt-3.5-turbo-0301'
      | 'gpt-3.5-turbo-0613'
      | 'gpt-3.5-turbo-16k-0613'
      | 'gpt-4o'
      | 'text-davinci-003'
      | 'text-davinci-002'
      | string,
  ) => Generator<number[], void, undefined>;
  decode: (inputTokensToDecode: Iterable<number>) => string;
  decodeAsyncGenerator: (
    inputTokensToDecode: AsyncIterable<number>,
  ) => AsyncGenerator<string, void>;
};
export const gptTokenizerProvider = {
  provide: GPT_TOKENIZER,
  useFactory: (): GPTTokenizerType => {
    return {
      decode: api.decode,
      decodeAsyncGenerator: api.decodeAsyncGenerator,
      decodeGenerator: api.decodeGenerator,
      encode: api.encode,
      encodeGenerator: api.encodeGenerator,
      isWithinTokenLimit: api.isWithinTokenLimit,
      encodeChat: api.encodeChat,
      encodeChatGenerator: api.encodeChatGenerator,
    };
  },
};
