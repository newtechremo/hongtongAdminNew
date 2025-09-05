export enum AndroidMessagePriorityEnum {
  high = 'high',
  normal = 'normal',
}
export enum FCMNotificationPriorityEnum {
  'min' = 'min',
  'low' = 'low',
  'default' = 'default',
  'high' = 'high',
  'max' = 'max',
}
export enum FCMNotificationVisibilityEnum {
  'private' = 'private',
  'public' = 'public',
  'secret' = 'secret',
}
export enum FCMNotificationProxyEnum {
  'allow' = 'allow',
  'deny' = 'deny',
}

export enum FCMNotificationPriorityEnumForSwagger {
  'unspecified' = '우선순위가 지정되지 않으면 알림 우선순위는 PRIORITY_DEFAULT로 설정됩니다.',
  'min' = '알림 우선순위가 가장 낮습니다. 이 PRIORITY_MIN가 있는 알림은 자세한 알림 로그와 같은 특수한 상황을 제외하고는 사용자에게 표시되지 않을 수 있습니다.',
  'low' = '알림 우선순위가 낮습니다. UI는 PRIORITY_DEFAULT를 사용하는 알림에 비해 알림을 더 작게 또는 목록에서 다른 위치에 표시하도록 선택할 수 있습니다.',
  'default' = '기본 알림 우선순위입니다. 애플리케이션이 자체 알림에 우선순위를 두지 않는 경우 모든 알림에 이 값을 사용합니다.',
  'high' = '높은 알림 우선순위 더 중요한 알림에 사용하세요. UI는 PRIORITY_DEFAULT를 사용하는 알림에 비해 이러한 알림을 알림 목록에서 더 크게 또는 다른 위치에 표시하도록 선택할 수 있습니다.',
  'max' = '알림 우선순위가 가장 높습니다. 사용자의 즉각적인 주의 또는 입력이 필요한 애플리케이션의 가장 중요한 항목에 이 속성을 사용합니다.',
}
export enum FCMNotificationVisibilityEnumForSwagger {
  'unspecified' = '지정하지 않으면 기본값은 Visibility.PRIVATE입니다.',
  'private' = '모든 잠금 화면에 이 알림을 표시하되 보안 잠금 화면에서는 민감한 정보나 개인 정보를 숨깁니다.',
  'public' = '모든 잠금 화면에 이 알림 전체를 표시합니다.',
  'secret' = '보안 잠금 화면에 알림의 어떤 부분도 공개하지 마세요.',
}

export enum FCMNotificationProxyEnumForSwagger {
  'unspecified' = '지정하지 않으면 기본값은 Proxy.IF_PRIORITY_LOWERED입니다.',
  'allow' = '이 알림을 프록시로 설정해 보세요.',
  'deny' = '이 알림을 프록시 처리하지 않습니다.',
  'ifprioritylowered' = '기기에서 AndroidMessagePriority가 HIGH에서 NORMAL로 낮아진 경우에만 이 알림을 프록시해 보세요.',
}
