export enum FcmMessageTypeEnum {
  SINGLE = 'SINGLE',
  TOPIC = 'TOPIC',
  CONDITIONAL = 'CONDITIONAL',
  MULTICAST = 'MULTICAST',
}

export enum FCMMessageTypeEnumForSwagger {
  SINGLE = '전달된 디바이스 토큰을 대상으로 하는 단일 메시지 생성.',
  TOPIC = '구독중인 주제에 대한 메시지 생성.',
  CONDITIONAL = "구독중인 주제들에 대한 조건부 메시지 생성.(예: ''foo' in topics && 'bar' in topics')",
  MULTICAST = '전달된 디바이스 토큰 리스트를 대상으로 하는 메시지 생성.',
}
