export const TossCardKoreanCodeEnum = {
  '3K': '3K',
  '46': '46',
  '71': '71',
  '30': '30',
  '31': '31',
  '51': '51',
  '38': '38',
  '41': '41',
  '62': '62',
  '36': '36',
  '33': '33',
  W1: 'W1',
  '37': '37',
  '39': '39',
  '35': '35',
  '42': '42',
  '15': '15',
  '3A': '3A',
  '24': '24',
  '21': '21',
  '61': '61',
  '11': '11',
  '91': '91',
  '34': `34`,
} as const;
export const TossCardForeignCodeEnum = {
  '6D': '6D',
  '4M': '4M',
  '3C': '3C',
  '7A': '7A',
  '4J': '4J',
  '4V': '4V',
} as const;

export const TossCardCodeEnum = Object.freeze(
  Object.assign({}, TossCardKoreanCodeEnum, TossCardForeignCodeEnum),
);
