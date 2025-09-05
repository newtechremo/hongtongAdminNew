import { ValueTransformer } from 'typeorm';

/**
 * 이곳에서 제네릭 T 는 오직 refererType 만 사용하도록 한다.
 * 객체 생성자는 사용하지 않도록 한다.
 */
export class NullableJsonTransformer<T> implements ValueTransformer {
  to(value: any): string | null | undefined {
    // null 이나 undefined 일 경우 변환하지 않고 그대로 반환
    return value !== undefined && value !== null
      ? JSON.stringify(value)
      : value;
  }

  from(value: string | null): T | string | null | undefined {
    // null 일 경우 변환하지 않고 그대로 반환
    return value !== null && value !== undefined
      ? (JSON.parse(value) as T)
      : value;
  }
}
