import {
  InternalServerErrorException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { isNumber } from 'class-validator';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { DefaultFileDocument } from '../../handler/files/schemas/default-file.schema';

export type FileFieldsInterceptorFileFilterInnerMethodReturnType = {
  error: Error | null;
  acceptFile: boolean;
};
export type FileFilterByFieldsSizeLimitOptionsType = {
  fieldName: string;
  fileSizeLimitBytes: number;
};
/**
 * FileFieldsInterceptor의 fileFilter 옵션에서,
 * 특정 파일 필드(fieldName)에 대해 누적 업로드 파일 크기(바이트 단위) 제한을 적용하는 함수입니다.
 *
 * 이 함수는 fileFilter 콜백 내부에서 호출되며, 지정한 필드에 업로드된 파일들의 누적 크기가
 * fileSizeLimitBytes를 초과하는 경우 업로드를 거부합니다.
 *
 * 반환값은 { error, acceptFile } 형태의 객체로, fileFilter에서 callback(error, acceptFile)로 활용할 수 있습니다.
 *
 * @param limitOptions - 필드명(fieldName)과 바이트 단위 크기 제한(fileSizeLimitBytes)을 포함하는 옵션 객체
 * @param req - Express 요청 객체 (filesTotalSizeMap을 통해 누적 파일 크기 관리)
 * @param file - 업로드된 개별 파일 객체
 * @returns { error: Error | null, acceptFile: boolean } - 에러와 파일 허용 여부를 담은 객체
 *
 * @example
 * // 예시: 특정 필드(ATTACHMENTS)에 대해 누적 20MB 제한 적용
 * const ATTACHMENTS = 'attachments';
 * const ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT = 20 * 1024 * 1024;
 *
 * {
 *   fileFilter: (
 *     req: Express.Request,
 *     file: Express.Multer.File,
 *     callback: (error: Error | null, acceptFile: boolean) => void,
 *   ): void => {
 *     if (file.fieldname !== ATTACHMENTS) {
 *       return callback(null, true);
 *     }
 *
 *     const { error, acceptFile } = fileFilterByFieldsSize(
 *       {
 *         fieldName: ATTACHMENTS,
 *         fileSizeLimitBytes: ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
 *       },
 *       req,
 *       file,
 *     );
 *     return callback(error, acceptFile);
 *   },
 * }
 */
export const fileFilterByFieldsSize = (
  limitOptions: FileFilterByFieldsSizeLimitOptionsType,
  req: Express.Request,
  file: Express.Multer.File,
): FileFieldsInterceptorFileFilterInnerMethodReturnType => {
  const { fieldName, fileSizeLimitBytes } = limitOptions;
  if (file.fieldname !== fieldName)
    return {
      error: new InternalServerErrorException({
        message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE}  fieldName setting was wrong in fileFilterByFieldsSize.`,
      }),
      acceptFile: false,
    };
  if (!req.filesTotalSizeMap) req.filesTotalSizeMap = new Map<string, number>();
  if (!req.filesTotalSizeMap.has(fieldName))
    req.filesTotalSizeMap.set(fieldName, 0);
  const prevSize = req.filesTotalSizeMap.get(fieldName);
  const fileSize = isNumber(file.size)
    ? file.size
    : file.buffer
    ? file.buffer.length
    : 0;
  const currentSize = prevSize + fileSize;
  req.filesTotalSizeMap.set(fieldName, currentSize);
  if (currentSize >= fileSizeLimitBytes)
    return {
      error: new PayloadTooLargeException({
        message: `${fieldName} Files size limit is ${fileSizeLimitBytes}.`,
      }),
      acceptFile: false,
    };
  return {
    error: null,
    acceptFile: true,
  };
};

export const validateFileCountsAndSizes = (
  files: Record<string, Express.Multer.File[]>,
  targetFileField: string,
  resourceName: string,
  countLimit: number,
  sizeLimit: number,
  mode: 'size' | 'count' | 'all',
) => {
  if (
    files &&
    files[targetFileField] &&
    files[targetFileField].length > countLimit &&
    (mode === 'count' || mode === 'all')
  )
    throw new PayloadTooLargeException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} exceeded ${resourceName} ${targetFileField} length limit `,
    });

  if (files && files[targetFileField] && (mode === 'size' || mode === 'all')) {
    const additionalAttachmentsSize = files[targetFileField].reduce(
      (curr: number, attachment: Express.Multer.File): number => {
        const attachmentSize = isNumber(attachment.size) ? attachment.size : 0;
        return curr + attachmentSize;
      },
      0,
    );
    if (additionalAttachmentsSize > sizeLimit) {
      throw new PayloadTooLargeException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} exceeded ${resourceName} ${targetFileField} size limit.`,
      });
    }
  }
};

export const validateFileCountsAndSizesWithDocument = (
  files: Record<string, Express.Multer.File[]>,
  documentParams: {
    document: any;
    documentTargetFileField: string;
  },
  targetFileField: string,
  resourceName: string,
  countLimit: number,
  sizeLimit: number,
  mode: 'size' | 'count' | 'all',
) => {
  const { document, documentTargetFileField } = documentParams;
  const existAttachmentsLength = document[documentTargetFileField]
    ? document[documentTargetFileField].length
    : 0;
  if (
    files &&
    files[targetFileField] &&
    files[targetFileField].length + existAttachmentsLength > countLimit &&
    (mode === 'count' || mode === 'all')
  )
    throw new PayloadTooLargeException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} exceeded ${resourceName} ${targetFileField} length limit `,
    });

  if (files && files[targetFileField] && (mode === 'size' || mode === 'all')) {
    const additionalAttachmentsSize = files[targetFileField].reduce(
      (curr: number, attachment: Express.Multer.File): number => {
        const attachmentSize = isNumber(attachment.size) ? attachment.size : 0;
        return curr + attachmentSize;
      },
      0,
    );
    const existAttachmentSize = document[documentTargetFileField].reduce(
      (curr: number, attachment: DefaultFileDocument): number => {
        const attachmentSize = isNumber(attachment.sizeInBytes)
          ? attachment.sizeInBytes
          : 0;
        return curr + attachmentSize;
      },
      0,
    );
    if (additionalAttachmentsSize + existAttachmentSize > sizeLimit) {
      throw new PayloadTooLargeException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} exceeded ${resourceName} ${targetFileField} size limit.`,
      });
    }
  }
};
