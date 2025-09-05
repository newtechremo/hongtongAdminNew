export const approveHostField = {
  type: 'mrkdwn',
  text: '*승인 위치*',
};
export const approveStartField = {
  type: 'mrkdwn',
  text: '*사용 시작일*',
};
export const approveEndField = {
  type: 'mrkdwn',
  text: '*사용 만료일*',
};
export const approveAllowDeviceCountField = {
  type: 'mrkdwn',
  text: '*등록 허용 기기대수*',
};
export const signUpDateField = {
  type: 'mrkdwn',
  text: '*가입일*',
};
export const dividerBlock = {
  type: 'divider',
};
export const createGoToButton = (text: string, url: string) => {
  return {
    type: 'button',
    text: {
      type: 'plain_text',
      text: text,
    },
    url,
  };
};
