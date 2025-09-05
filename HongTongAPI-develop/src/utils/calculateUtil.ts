/**
 * attempt(재시도 횟수) 에 따른 지수(승) 백오프 지연시간(ms 단위) 계산 함수.
 *
 * 0 에서 baseDelay 까지의 랜덤 offset 계산하고 이를 지연시간에 더해서 계산됨.
 *
 * 이렇게 계산된 지연시간은 maxDelay 를 넘길 수 없음.
 * @param attempt
 * @param baseDelay
 * @param maxDelay
 */
export const calculateExponentialBackoff = (
  attempt: number,
  baseDelay = 100,
  maxDelay = 10000,
) => {
  // 기본 지수 백오프 계산 (baseDelay * 2^attempt)
  let delay = baseDelay * Math.pow(2, attempt);

  // 최대 지연 시간을 초과하지 않도록 설정
  if (delay > maxDelay) {
    delay = maxDelay;
  }

  // 랜덤 오프셋 추가 (0 ~ baseDelay 사이의 랜덤 값)
  const randomOffset = Math.floor(Math.random() * baseDelay);

  // 최종 지연 시간
  delay += randomOffset;

  return delay;
};
