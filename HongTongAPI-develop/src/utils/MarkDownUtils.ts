import { formatDuration } from 'date-fns';
import { ko } from 'date-fns/locale';

enum TABLE_GEN_SEQUENCE_ENUM {
  HEAD,
  DIV,
  ITEM,
}
const generateTableItem = (data: string): string => data.concat('|');
const generateTableDIVITem = (data: string): string => data.concat('-------|');
export const generateGFMTable = (
  args: Array<Array<any>>,
  isDefaultTemplate = true,
) => {
  const lineBreak = '\n';
  let table = `${lineBreak}`;
  let sequence = TABLE_GEN_SEQUENCE_ENUM.HEAD;
  let headers;
  const startString = '|';
  for (const arg of args) {
    if (sequence === TABLE_GEN_SEQUENCE_ENUM.HEAD) {
      sequence = TABLE_GEN_SEQUENCE_ENUM.DIV;
      headers = arg.map(generateTableItem);
      table = table.concat(startString, ...headers, lineBreak);
      if (isDefaultTemplate) {
        sequence = TABLE_GEN_SEQUENCE_ENUM.ITEM;
        table = table.concat(
          startString,
          ...Array.from({ length: headers.length }, () =>
            generateTableDIVITem(''),
          ),
          lineBreak,
        );
      }
    }
    /**
     * Table 안에 table 생성하려고 했었음. 불필요해서 주석
     */
    // else if (sequence === TABLE_GEN_SEQUENCE_ENUM.DIV) {
    //   sequence = TABLE_GEN_SEQUENCE_ENUM.ITEM;
    //   table = table.concat(
    //     startString,
    //     ...arg.map(generateTableDIVITem),
    //     lineBreak
    //   );
    // }
    else {
      let isLineBreak = 0;
      for (const data of arg) {
        if (isLineBreak === 0) table = table.concat(startString);
        isLineBreak += 1;
        table = table.concat(generateTableItem(data));
        if (!(isLineBreak % headers.length)) {
          table = table.concat(lineBreak);
          isLineBreak = 0;
        }
      }
    }
  }
  return table;
};
export const generateCodeBlock = (srcString: string) => {
  return `\`\`\`typescript\n${srcString}\`\`\`\n`;
};
export const getFormattedTimeString = (time: number) => {
  const minutes = Math.floor(time / 1000 / 60);
  const seconds = minutes ? time % minutes : time / 1000;
  const duration = minutes ? { minutes, seconds } : { seconds };
  const format = minutes ? ['minutes', 'seconds'] : ['seconds'];
  return formatDuration(duration, {
    format,
    locale: ko,
    zero: true,
  });
};
export const lineBreakFromMD = '</br>';
export const generateLink = (display: string, url) => `[${display}](${url})`;
type DevelopmentHistoryItem = {
  date: string;
  description: string;
};

export const generateDevelopmentHistoryMarkdown = (
  items: DevelopmentHistoryItem[],
): string => {
  const header = `
  ### 개발 히스토리

| 날짜 | 설명 |
| --- | --- |`;

  const rows = items
    .map((item) => `| ${item.date} | ${item.description} |`)
    .join('\n');

  return `${header}\n${rows}\n`;
};
