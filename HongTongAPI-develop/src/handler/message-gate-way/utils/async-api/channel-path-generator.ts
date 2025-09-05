/**
 * 처리할 게이트웨이이름:이벤트 문자열 만들어주는 함수.
 *
 * 처리할 게이트웨이 이름이 안들어가면 기본적으로 루트게이트웨이 이름으로 들어간다.
 *
 * nestjs-async-api 모듈에서 게이트웨이별 문서 분리가 잘 이루어지지 않고
 *
 * 우리 문서화 하기에 맞지 않는 부분이 있어서 생성된 함수.
 * @param eventBasePath
 * @param gateWayName
 */
export const channelPathGenerator = (
  eventBasePath: string,
  gateWayName?:
    | 'RootGateway'
    | 'TongPlaceGateway'
    | 'TongPlacesApproveAttendancesGateway'
    | string,
) => {
  const defaultGateWayName = 'RootGateway';
  if (!gateWayName) return `${defaultGateWayName}:${eventBasePath}`;
  return `${gateWayName}:${eventBasePath}`;
};
