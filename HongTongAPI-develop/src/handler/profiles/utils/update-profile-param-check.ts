import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { isMobilePhone } from 'class-validator';

export const updateProfileFileCheck = async (files: {
  profileImg?: Express.Multer.File;
  profileImg_thumbnail?: Express.Multer.File;
  signature?: Express.Multer.File;
  signature_thumbnail?: Express.Multer.File;
  otherFiles?: Express.Multer.File[];
  otherFile_thumbnails?: Express.Multer.File[];
}) => {
  const thumbnailRegExp = /_thumbnail\./g;
  // 프로필 이미지, 서명 이미지 확인
  if (
    (files.profileImg && !files.profileImg_thumbnail) ||
    (!files.profileImg && files.profileImg_thumbnail)
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} update profile img need original file and thumbnail file.`,
    });
  }
  if (
    (files.signature && !files.signature_thumbnail) ||
    (!files.signature && files.signature_thumbnail)
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} update signature need original file and thumbnail file.`,
    });
  }

  // 기타 서류 확인
  if (
    (files.otherFiles && !files.otherFile_thumbnails) ||
    (!files.otherFiles && files.otherFile_thumbnails)
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} add other file need original file and thumbnail file.`,
    });
  } else if (
    files.otherFiles &&
    files.otherFile_thumbnails &&
    files.otherFiles.length !== files.otherFile_thumbnails.length
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} other files original and thumbnail not match.`,
    });
  } else if (
    files.otherFiles &&
    files.otherFile_thumbnails &&
    files.otherFiles.length === files.otherFile_thumbnails.length
  ) {
    files.otherFiles.forEach((originalItem, index) => {
      const isExist = files.otherFile_thumbnails[index];
      const matchResult = isExist.originalname.match(thumbnailRegExp);
      if (!matchResult)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} thumbnail file must has a _thumbnail before file extension(match result null)`,
        });
      if (!matchResult.length)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} thumbnail file must has a _thumbnail before file extension(match result not exist)`,
        });
      const thumbNailItemName = isExist.originalname.split(thumbnailRegExp)[0];
      const originalItemName = originalItem.originalname.split('.')[0];
      if (thumbNailItemName !== originalItemName) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} which file not match thumbnail.`,
        });
      }
    });
  }
};

export const updateProfileParamEmergencyCheck = (body: UpdateProfileDto) => {
  // emergencyContactRelation의 경우 숫자로 값을 받는데 0(본인) 의 경우도 없다고 처리하기 떄문에
  // null, undefined로 판별한다.
  if (
    !body.emergencyContactName ||
    !body.emergencyContactGender ||
    body.emergencyContactRelation === null ||
    body.emergencyContactRelation === undefined ||
    !body.emergencyContactPhone ||
    !body.emergencyContactLocale
  ) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} emergency parameter have not filled.`,
    });
  }

  if (
    !isMobilePhone(body.emergencyContactPhone, body.emergencyContactLocale, {
      strictMode: false,
    })
  ) {
    throw new BadRequestException({
      message: `Bad request. phone(${body.emergencyContactPhone}) must be a valid mobile phone number from ${body.emergencyContactLocale}`,
    });
  }
};
