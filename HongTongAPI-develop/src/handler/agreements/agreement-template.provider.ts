import { AGREEMENTS_TEMPLATE_KR } from '../../constants/ProvideConstants';
import { join } from 'path';
import * as fs from 'fs';
import * as util from 'util';
import {
  AgreementTemplate,
  CreateAgreementTemplateDto,
} from './dto/agreement-template.dto';
import { AgreementSector } from './dto/agreement-sector.dto';
import {
  AgreementCheckSectorItem,
  AgreementEnum,
  AgreementInputSectorItem,
  AgreementSelectSectorItem,
} from './dto/agreement-sector-item.dto';
import { getKeysFromEnum } from '../../utils/EnumUtil';
import {
  AgreementResultTypeEnum,
  AgreementSectorBooleanItemResult,
  AgreementSectorNumberItemResult,
  AgreementSectorStringItemResult,
} from './dto/agreement-sector-item-result.dto';
import { SheetNameKoKrType } from './templates/sheetName';

const readFile = util.promisify(fs.readFile);

export function createAgreementItem(sectorObject) {
  if (sectorObject['동의타입'] === AgreementEnum.check) {
    return new AgreementCheckSectorItem();
  } else if (sectorObject['동의타입'] === AgreementEnum.select) {
    return new AgreementSelectSectorItem();
  } else if (sectorObject['동의타입'] === AgreementEnum.input) {
    return new AgreementInputSectorItem();
  } else {
    throw new Error(
      `Invalid sectorObject['동의타입']. sectorObject['동의타입'] must be one of ${getKeysFromEnum(
        AgreementEnum,
      )}`,
    );
  }
}

export function setSectorItemResultToAgreementItem(
  sectorObject,
  agreementArray,
  agreementItem:
    | AgreementCheckSectorItem
    | AgreementSelectSectorItem
    | AgreementInputSectorItem,
) {
  if (sectorObject['결과타입'] === AgreementResultTypeEnum.number) {
    agreementArray.forEach((value) => {
      agreementItem.addAgreementSectorItemResult(
        new AgreementSectorNumberItemResult({ value }),
      );
    });
    // console.log(agreementArray[0]);
  } else if (sectorObject['결과타입'] === AgreementResultTypeEnum.string) {
    agreementArray.forEach((value) => {
      agreementItem.addAgreementSectorItemResult(
        new AgreementSectorStringItemResult({ value }),
      );
    });
  } else if (sectorObject['결과타입'] === AgreementResultTypeEnum.boolean) {
    agreementArray.forEach((value) => {
      agreementItem.addAgreementSectorItemResult(
        new AgreementSectorBooleanItemResult({ value }),
      );
    });
  } else {
    throw new Error(
      `Invalid sectorObject['결과타입']. sectorObject['결과타입'] must be one of ${getKeysFromEnum(
        AgreementResultTypeEnum,
      )}`,
    );
  }
}

export type AgreementTemplateKRProviderType = Record<
  SheetNameKoKrType,
  AgreementTemplate
>;
export const agreementTemplateKRProvider = [
  {
    provide: AGREEMENTS_TEMPLATE_KR,
    useFactory: async (): Promise<AgreementTemplateKRProviderType> => {
      const filePath = join(__dirname, '../../../agreementTemplate-KR.json');
      const fileContent = await readFile(filePath, { encoding: 'utf-8' });
      const template = JSON.parse(fileContent);
      const agreementTemplates = {};
      Object.entries(template).forEach(([key, value]) => {
        if (!agreementTemplates[key as SheetNameKoKrType]) {
          const createAgreementTemplateDto = new CreateAgreementTemplateDto();
          createAgreementTemplateDto.title = key;
          createAgreementTemplateDto.locale = 'ko-KR';

          agreementTemplates[key] = new AgreementTemplate(
            createAgreementTemplateDto,
          );
        }

        const sectors = Object.values(value).map((sectorObject) => {
          const sectorInstance = new AgreementSector();
          sectorInstance.sector = sectorObject['섹터'];
          sectorInstance.title = sectorObject['타이틀'];
          const agreementItem = createAgreementItem(sectorObject);
          const agreementArray = sectorObject['동의항목'];
          setSectorItemResultToAgreementItem(
            sectorObject,
            agreementArray,
            agreementItem,
          );
          sectorInstance.agreementItems.push(agreementItem);
          return sectorInstance;
        });
        sectors.forEach((sectorInstance) => {
          agreementTemplates[key].addSector(sectorInstance);
        });
      });
      return agreementTemplates as AgreementTemplateKRProviderType;
    },
  },
];
