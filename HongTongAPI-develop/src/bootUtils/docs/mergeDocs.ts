import {
  APIAndClientMap,
  APIPathAppRelationMapItemType,
  APIPathComponentMapItemType,
  APIPathWebRelationMapItemType,
} from '../../types/docs/docs-types';
import * as fs from 'fs';
import { promisify } from 'util';
import { join } from 'path';
import { ApiDocumentAppItems } from './ApiDocumentAppItems';
import { ApiDocumentAppDescriptionItems } from './ApiDocumentAppDescriptionItems';
import { ApiDocumentWebDescriptionItems } from './ApiDocumentWebDescriptionItems';

const writeFile = promisify(fs.writeFile);
export const mergeAPIMaps = (
  componentMap: APIPathComponentMapItemType,
  webRelationMap: APIPathWebRelationMapItemType,
  appRelationMap: APIPathAppRelationMapItemType,
): APIAndClientMap => {
  const mergedMap: APIAndClientMap = {};
  const allKeys = new Set(
    Object.keys(componentMap).concat(
      Object.keys(webRelationMap),
      Object.keys(appRelationMap),
    ),
  );

  allKeys.forEach((key) => {
    const componentEntry = componentMap[key];
    const webEntry = webRelationMap[key];
    const appEntry = appRelationMap[key];

    mergedMap[key] = {
      path: componentEntry?.path || webEntry?.path || appEntry?.path || '',
    };

    if (componentEntry?.app || appEntry?.description) {
      mergedMap[key].app = {
        name: componentEntry?.app || '',
        description: appEntry?.description || '',
      };
    }

    if (componentEntry?.web || webEntry?.description) {
      mergedMap[key].web = {
        name: componentEntry?.web || '',
        description: webEntry?.description || '',
      };
    }
  });

  return mergedMap;
};
// Visualization using Mermaid.js
export const generateMermaidVisualization = (map: APIAndClientMap): string => {
  const lines: string[] = ['graph TD'];
  const replaceRegExp = /[()[\]<>\\{}]/g;
  const reformatToColonRegExp = /{/g;
  const reformatToColonInverseBracketRegExp = /}/g;

  Object.entries(map).forEach(([key, value]) => {
    const appNode = value.app
      ? `${key
          .replace(reformatToColonRegExp, ':')
          .replace(reformatToColonInverseBracketRegExp, '')}_APP[App: ${
          value.app.name
        }]`
      : null;
    const webNode = value.web
      ? `${key
          .replace(reformatToColonRegExp, ':')
          .replace(reformatToColonInverseBracketRegExp, '')}_WEB[Web: ${
          value.web.name
        }]`
      : null;
    if (value.app) {
      lines.push(
        `${key
          .replace(reformatToColonRegExp, ':')
          .replace(reformatToColonInverseBracketRegExp, '')} --> ${appNode}`,
      );
      if (value.app.description) {
        lines.push(
          `${appNode}:::descApp-->|App Desc: ${value.app.description.replace(
            replaceRegExp,
            '',
          )}|${appNode}`,
        );
      }
    }
    if (value.web) {
      lines.push(
        `${key
          .replace(reformatToColonRegExp, ':')
          .replace(reformatToColonInverseBracketRegExp, '')} --> ${webNode}`,
      );
      if (value.web.description) {
        lines.push(
          `${webNode}:::descApp-->|App Desc: ${value.web.description.replace(
            replaceRegExp,
            '',
          )}|${webNode}`,
        );
      }
    }
  });

  return lines.join('\n');
};
// Generate Markdown with Mermaid.js graph
export const generateMarkdownWithMermaid = (
  mermaidGraph: string,
): Promise<void> => {
  const markdownOutput = `\n\`\`\`mermaid\n${mermaidGraph}\n\`\`\``;
  return writeFile(
    join(process.cwd(), 'client', 'APIAndClientMap.md'),
    markdownOutput,
  );
};
export const buildAPIAndClientMapDocs = async () => {
  const allComponentMap = {};
  const allWebRelationMap = {};
  const allAppRelationMap = {};
  Object.values(ApiDocumentAppItems).forEach((mapRecord) => {
    Object.assign(allComponentMap, mapRecord);
  });
  Object.values(ApiDocumentAppDescriptionItems).forEach((mapRecord) => {
    Object.assign(allAppRelationMap, mapRecord);
  });
  Object.values(ApiDocumentWebDescriptionItems).forEach((mapRecord) => {
    Object.assign(allWebRelationMap, mapRecord);
  });
  await generateMarkdownWithMermaid(
    generateMermaidVisualization(
      mergeAPIMaps(allComponentMap, allWebRelationMap, allAppRelationMap),
    ),
  );
};
