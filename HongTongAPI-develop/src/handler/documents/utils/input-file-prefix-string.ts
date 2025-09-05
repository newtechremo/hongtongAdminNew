import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import { fileNameConverter } from '../../../utils/fileNameConverter';

/**
 * 운전 작업 계획서 생성 및 수정 file form field 키.
 */
export type WorkPlanForVehicleOperationDocumentInputFileFormFieldKey =
  | 'operator_certification_images'
  | 'operator_certificate_of_completion_images'
  | 'flagger_certification_images'
  | 'flagger_certificate_of_completion_images'
  | 'preliminary_research_files'
  | 'machine_equipment_specification_files'
  | 'operating_path_and_method_files';
/**
 * 작업계획서 파일들의 original name 에 붙을 prefix 문자열
 */
export const WorkPlanForVehicleOperationInputFilePrefixKey = {
  flagger: 'flagger',
  flagger_completion: 'flagger_completion',
  operator: 'operator',
  operator_completion: 'operator_completion',
  operating_path: 'operating_path',
  machine_equipment: 'machine_equipment',
  preliminary_research: 'preliminary_research',
} as const;
type WorkPlanForVehicleOperationInputFilePrefixKeyType =
  keyof typeof WorkPlanForVehicleOperationInputFilePrefixKey;
/**
 * prefix 문자열과 인덱스 합쳐진 작업계획서 파일 업로드 데이터 Map 객체 key 용 문자열 생성함수.
 * @param key
 * @param index
 */
export const getCompletionWorkPlanForVehicleOperationInputFilePrefixKey = (
  key: WorkPlanForVehicleOperationInputFilePrefixKeyType | string,
  index: number,
): string => {
  return `${WorkPlanForVehicleOperationInputFilePrefixKey[key]}${index}_`;
};
/**
 * Form 필드 이름에 따라 미리 정해진 파일 Prefix 문자열 검사할 정규식 반환 하는 함수.
 * @param fieldName
 */
export const getWorkPlanFilePrefixRegExp = (
  fieldName: WorkPlanForVehicleOperationDocumentInputFileFormFieldKey | string,
): RegExp | undefined => {
  switch (fieldName) {
    case 'flagger_certificate_of_completion_images':
      return new RegExp(
        `^${WorkPlanForVehicleOperationInputFilePrefixKey.flagger_completion}\\d+_`,
        'g',
      );
    case 'flagger_certification_images':
      return new RegExp(
        `^${WorkPlanForVehicleOperationInputFilePrefixKey.flagger}\\d+_`,
        'g',
      );
    case 'operator_certificate_of_completion_images':
      return new RegExp(
        `^${WorkPlanForVehicleOperationInputFilePrefixKey.operator_completion}\\d+_`,
        'g',
      );
    case 'operator_certification_images':
      return new RegExp(
        `^${WorkPlanForVehicleOperationInputFilePrefixKey.operator}\\d+_`,
        'g',
      );
    case 'operating_path_and_method_files':
      return new RegExp(
        `^${WorkPlanForVehicleOperationInputFilePrefixKey.operating_path}\\d+_`,
        'g',
      );
    case 'machine_equipment_specification_files':
      return new RegExp(
        `^${WorkPlanForVehicleOperationInputFilePrefixKey.machine_equipment}\\d+_`,
        'g',
      );
    case 'preliminary_research_files':
      return new RegExp(
        `^${WorkPlanForVehicleOperationInputFilePrefixKey.preliminary_research}\\d+_`,
        'g',
      );
    default:
      return;
  }
};
/**
 * prefixRegExp 로 file 의 originalname 에서 prefix 제거한 것과 해당 regExp 의 매치 결과와 숫자 인덱스 반환.
 *
 * operator_certification_images0_원래파일.jpeg 이면 결과는 다음과 같음
 *
 * key = operator_certification_images0
 *
 * originalFileName = 원래파일.jpeg
 *
 * fileIndexInProperty = 0
 * @param file
 * @param prefixRegExp prefixRegExp 로 file 의 originalname 을 prefix 제거 한 값과
 */
export const getKeyAndReplacedOriginalFileName = (
  file: Express.Multer.File,
  prefixRegExp: RegExp,
) => {
  const indexRegExp = new RegExp('\\d+', 'g');
  const originalFileNameWithPrefix = fileNameConverter(file);
  const matchArray = originalFileNameWithPrefix.match(prefixRegExp);
  if (!matchArray) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid file ${originalFileNameWithPrefix} originalName prefix`,
    });
  }
  const key = matchArray[0];
  const fileIndexInPropertyMatchArray = key.match(indexRegExp);
  if (!fileIndexInPropertyMatchArray) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid file ${originalFileNameWithPrefix} fileIndexInPropertyMatchArray prefix`,
    });
  }
  const originalFileName = originalFileNameWithPrefix.replace(prefixRegExp, '');
  const fileIndexInProperty = parseInt(fileIndexInPropertyMatchArray[0]);
  return { key, originalFileName, fileIndexInProperty };
};

/**
 * 작업계획서 파일 이름 prefix 이용해서 인덱스 매핑된 Map 객체 반환 함수.
 * Map<인덱스, Express.Multer.File[] 의 prefix 제거된 파일이름[]>
 * @param files
 * @param fieldName
 */
export const checkInputFilePrefixString = (
  files: Express.Multer.File[],
  fieldName: WorkPlanForVehicleOperationDocumentInputFileFormFieldKey,
) => {
  const result = new Map<number, string[]>();
  const prefixRegExp = getWorkPlanFilePrefixRegExp(fieldName);
  if (!prefixRegExp)
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} checkInputFilePrefixString not supported fieldName`,
    });
  files.forEach((file) => {
    const { key, originalFileName, fileIndexInProperty } =
      getKeyAndReplacedOriginalFileName(file, prefixRegExp);
    if (!result.has(fileIndexInProperty)) {
      const newArray = [originalFileName];
      result.set(fileIndexInProperty, newArray);
      return;
    }
    const existArray = result.get(fileIndexInProperty);
    existArray.push(originalFileName);
    result.set(fileIndexInProperty, existArray);
  });
  return result;
};
