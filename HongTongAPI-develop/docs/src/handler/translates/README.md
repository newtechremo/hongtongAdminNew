# Translates Component Documentation

## Overview
The Translates component provides AI-powered translation and content processing capabilities for the HongTong construction site management system. It integrates with OpenAI's GPT-4 models to provide multilingual translation services specifically tailored for construction site safety management, supporting 10 different languages with role-based translation contexts.

## Component Priority
**Priority Level**: P2 (Supporting functionality)

## Component Structure

### Module Organization
```
src/handler/translates/
├── translate.module.ts              # NestJS module definition
├── gpt.service.ts                   # Main GPT service implementation
├── gpt.provider.ts                  # OpenAI client provider
├── gpt-tokenizer.provider.ts        # GPT tokenizer provider
└── constants/
    ├── language-name-from-code.ts   # Language code mappings
    └── gpt-safety-managers.ts       # Role-based prompts for translations
```

## Technical Architecture

### Dependencies
- **Internal Dependencies**:
  - `RemoLoggerModule` - Logging system
  - `ConfigService` - Configuration management
  - Provider constants (`GPT`, `GPT_TOKENIZER`)

- **External Dependencies**:
  - `openai` - OpenAI API client
  - `gpt-tokenizer` - Token counting and encoding
  - `class-transformer` - Object transformation
  - `class-validator` - Data validation

### Supported Languages
The system supports 10 languages for construction site translation:

```typescript
export const languageNameFromCode = {
  'en-US': 'English',     // American English
  'ko-KR': 'Korean',      // Korean
  'vi-VN': 'Vietnamese',  // Vietnamese
  'zh-CN': 'Chinese',     // Chinese
  'ru-RU': 'Russian',     // Russian
  'uz-UZ': 'Uzbek',       // Uzbek
  'th-TH': 'Thai',        // Thai
  'id-ID': 'Indonesian',  // Indonesian
  'tl-PH': 'Tagalog',     // Tagalog (Filipino)
  'lo-LA': 'Lao',         // Lao
} as const;
```

### National Identity Mappings
```typescript
export const NationalNameFromCode = {
  English: 'American',
  Korean: 'Korean',
  Vietnamese: 'Vietnamese',
  Chinese: 'Chinese',
  Russian: 'Russian',
  Uzbek: 'Uzbek',
  Thai: 'Thai',
  Indonesian: 'Indonesian',
  Tagalog: 'Tagalog',
  Lao: 'Lao',
} as const;
```

## Core Implementation Details

### GPT Service Configuration
```typescript
@Injectable()
export class GptService {
  public readonly DEFAULT_USE_MODEL = 'gpt-4o-mini-2024-07-18';
  
  constructor(
    @Inject(GPT) private gptClient: OpenAI,
    @Inject(GPT_TOKENIZER) private tokenizer: GPTTokenizerType,
  ) {}
}
```

### Translation Chat Implementation
The core translation functionality uses GPT-4 with specialized safety manager prompts:

```typescript
async chat(
  content: string,
  srcLanguageCode: LanguageCodeType,
  targetLanguageCode: LanguageCodeType,
): Promise<{
  completions: OpenAI.Chat.Completions.ChatCompletion;
  userPromptTokenSize: number;
  systemPromptTokenSize: number;
}> {
  // Token size calculation
  const { userPromptTokens, systemPromptTokens } = await this.getTokenSize(
    [{ role: gptRole.system, content: gptSafetyManagers[srcLanguageCode][targetLanguageCode] }],
    [{ role: gptRole.user, content }],
    100000,
  );
  
  // GPT API call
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
  
  return { completions, userPromptTokenSize, systemPromptTokenSize };
}
```

### Safety Manager Prompts
The system generates context-aware prompts for each language combination:

```typescript
const generateRoleDescription = (
  srcLanguageName: LanguageNameType,
  languageName: LanguageNameType,
) =>
  `You are a ${NationalNameFromCode[srcLanguageName]} safety manager who can speak ${languageName}. 
   Translate only the value of the JSON format provided below into ${languageName},
   and include values that are of type UUID or MongoDB ObjectId without translating them`;
```

### Token Management
Advanced token counting and management with timeout protection:

```typescript
getTokenSize(
  systemPrompts: Array<{ role: 'system'; content: string }>,
  contentPrompts: Array<{ role: 'user'; content: string }>,
  timeout = 10000,
): Promise<{ userPromptTokens: number[][]; systemPromptTokens: number[][] }> {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error('getTokenSize Operation timed out'));
    }, timeout);

    try {
      const systemPromptTokens = systemPrompts.map((prompt) =>
        this.tokenizer.encode(JSON.stringify({ content: prompt.content }), {}),
      );
      const userPromptTokens = contentPrompts.map((prompt) =>
        this.tokenizer.encode(JSON.stringify({ content: prompt.content }), {}),
      );

      clearTimeout(timeoutId);
      resolve({ userPromptTokens, systemPromptTokens });
    } catch (error) {
      clearTimeout(timeoutId);
      reject(error);
    }
  });
}
```

### Response Validation
Comprehensive validation system for GPT responses:

```typescript
async chatCompletionMessageValidate<T extends NonNullable<unknown>>(
  excludeEqualCheckKeys: Array<string>,
  dtoCls: ClassConstructor<T>,
  srcData: any,
  targetData: any,
) {
  const { srcDataKeys, resultMap, isValid } = this.checkValidStructureAndEquality(
    srcData,
    targetData,
    excludeEqualCheckKeys,
  );
  
  if (!isValid) {
    return new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} openai response is invalid`,
      reason: Array.from(resultMap.entries())
        .filter(([, result]) => !result.isValidStructure || !result.isEqualState)
        .map(([key, result]) => {
          // Error mapping logic
        })
        .flat(),
    });
  }
  
  const instance = plainToInstance(dtoCls, targetData);
  // Additional validation with class-validator
  const isErrors = await validate(instance);
  
  if (isErrors) {
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} openai response is invalid`,
      reason: isErrors,
    });
  }
  
  return instance;
}
```

## Provider Configuration

### OpenAI Provider Setup
```typescript
export const gptProvider = {
  provide: GPT,
  useFactory: (configService: ConfigService) => {
    const openai = new OpenAI({
      apiKey: configService.get('OPENAI_API_KEY') || 'test',
      organization: configService.get('OPENAI_ORG_ID') || 'test',
      project: configService.get('OPENAI_PROJECT_ID') || null,
      baseURL: configService.get('OPENAI_BASE_URL') || 'https://api.openai.com/v1',
    });
    return openai;
  },
  inject: [ConfigService],
};
```

### GPT Tokenizer Provider
```typescript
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
```

## Integration Points

### With Other Components
1. **Construction Site Management**: Translates safety documents and instructions
2. **Document Module**: Multilingual document content processing
3. **Safety Education**: Translates safety training materials
4. **Announcements**: Multilingual announcement translation
5. **Risk Assessment**: Translates risk categories and measures

### Configuration Requirements
- **Environment Variables**:
  - `OPENAI_API_KEY` - OpenAI API authentication key
  - `OPENAI_ORG_ID` - OpenAI organization ID
  - `OPENAI_PROJECT_ID` - OpenAI project ID (optional)
  - `OPENAI_BASE_URL` - Custom OpenAI base URL (optional)

## Technical Specifications

### Model Configuration
- **Primary Model**: `gpt-4o-mini-2024-07-18`
- **Token Limits**: 100,000 tokens per request
- **Timeout**: 10 seconds for token counting operations
- **Response Format**: JSON-structured translations

### Performance Characteristics
- **Token Counting**: Efficient pre-request token calculation
- **Response Validation**: Comprehensive structure and content validation
- **Error Handling**: Detailed error reporting for invalid responses
- **Memory Management**: Optimized token encoding/decoding

### Safety Features
- **Role-Based Prompts**: Context-aware translation prompts
- **UUID Preservation**: Maintains system identifiers during translation
- **Structure Validation**: Ensures translated content maintains original structure
- **Content Validation**: Validates translated content against DTOs

## Language Support Matrix

### Translation Combinations
The system supports 90 translation combinations (10 languages × 9 target languages each):

| Source Language | Target Languages | Use Cases |
|-----------------|------------------|-----------|
| Korean (ko-KR) | 9 other languages | Primary source for Korean content |
| English (en-US) | 9 other languages | International communication |
| Vietnamese (vi-VN) | 9 other languages | Vietnamese worker content |
| Chinese (zh-CN) | 9 other languages | Chinese worker content |
| Russian (ru-RU) | 9 other languages | Russian worker content |
| Uzbek (uz-UZ) | 9 other languages | Uzbek worker content |
| Thai (th-TH) | 9 other languages | Thai worker content |
| Indonesian (id-ID) | 9 other languages | Indonesian worker content |
| Tagalog (tl-PH) | 9 other languages | Filipino worker content |
| Lao (lo-LA) | 9 other languages | Lao worker content |

## Security Considerations

### API Security
- **API Key Management**: Secure OpenAI API key handling
- **Rate Limiting**: Prevents API abuse
- **Error Sanitization**: Secure error message handling
- **Input Validation**: Comprehensive input sanitization

### Content Security
- **Role-Based Context**: Ensures appropriate translation context
- **Structure Preservation**: Maintains data integrity during translation
- **UUID Protection**: Prevents translation of system identifiers
- **Content Validation**: Validates translated content structure

## Error Handling

### Validation Errors
- **Structure Validation**: Ensures translated JSON maintains original structure
- **Content Validation**: Validates translated content against DTOs
- **Token Limit Errors**: Handles token limit exceeded scenarios
- **API Errors**: Graceful handling of OpenAI API failures

### Timeout Management
- **Token Counting**: 10-second timeout for token operations
- **API Requests**: Configurable timeout for OpenAI API calls
- **Async Operations**: Proper cleanup of timeout handlers

## Reconstruction Guidelines

### Setup Requirements
1. **OpenAI Account Setup**:
   - Create OpenAI API account
   - Generate API key and organization ID
   - Configure rate limits and billing

2. **Environment Configuration**:
   - Set required environment variables
   - Configure model parameters
   - Set up logging and monitoring

3. **Module Integration**:
   - Register TranslateModule in application
   - Configure providers and dependencies
   - Set up service exports

### Implementation Steps
1. **Provider Setup**: Configure OpenAI and tokenizer providers
2. **Service Implementation**: Implement translation and validation logic
3. **Language Configuration**: Set up supported languages and prompts
4. **Testing**: Comprehensive testing of all language combinations
5. **Integration**: Connect with other system components

### Configuration Templates
```typescript
// Module configuration
@Module({
  providers: [gptTokenizerProvider, gptProvider, GptService],
  imports: [RemoLoggerModule.register(new Logger(TranslateModule.name))],
  exports: [gptTokenizerProvider, gptProvider, GptService],
})
export class TranslateModule {}
```

### Testing Strategy
1. **Unit Tests**: Test individual translation functions
2. **Integration Tests**: Test with actual OpenAI API
3. **Language Tests**: Verify all language combinations
4. **Validation Tests**: Test response validation logic
5. **Performance Tests**: Test token counting and response times

## Best Practices

### Translation Quality
- **Context-Aware Prompts**: Use role-based prompts for construction safety
- **Structure Preservation**: Maintain JSON structure during translation
- **UUID Handling**: Preserve system identifiers
- **Validation**: Comprehensive response validation

### Performance Optimization
- **Token Management**: Efficient token counting and limiting
- **Async Operations**: Proper async/await usage
- **Error Handling**: Graceful error recovery
- **Memory Management**: Efficient tokenizer operations

### Security Hardening
- **API Key Security**: Secure credential management
- **Input Sanitization**: Validate all inputs
- **Response Validation**: Comprehensive output validation
- **Rate Limiting**: Prevent API abuse

---

*This documentation provides a comprehensive overview of the Translates component's implementation, focusing on AI-powered multilingual translation capabilities for construction site safety management within the HongTong system.*