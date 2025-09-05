import {
  FILE_KEY_PROFILE_IMG,
  FILE_KEY_PROFILE_THUMBNAIL_IMG,
  FILE_KEY_SIGNATURE_IMG,
  FILE_KEY_SIGNATURE_THUMBNAIL_IMG,
} from '../constants/FileMimeConstants';

export const generateObjectKey = (
  file,
  filename: string,
  IdentityId: string,
): string | null => {
  if (file.fieldname === FILE_KEY_PROFILE_IMG) {
    return `profile-imgs/${IdentityId}/${filename}`;
  } else if (file.fieldname === FILE_KEY_PROFILE_THUMBNAIL_IMG) {
    return `profile-img-thumbnails/${IdentityId}/${filename}`;
  } else if (file.fieldname === FILE_KEY_SIGNATURE_IMG) {
    return `signatures/${IdentityId}/${filename}`;
  } else if (file.fieldname === FILE_KEY_SIGNATURE_THUMBNAIL_IMG) {
    return `signature-thumbnails/${IdentityId}/${filename}`;
  }
  return null;
};

export const generateHeaderKey = (file, IdentityId: string): string | null => {
  if (file.fieldname === FILE_KEY_PROFILE_IMG) {
    return `profile-imgs/${IdentityId}/`;
  } else if (file.fieldname === FILE_KEY_PROFILE_THUMBNAIL_IMG) {
    return `profile-img-thumbnails/${IdentityId}/`;
  } else if (file.fieldname === FILE_KEY_SIGNATURE_IMG) {
    return `signatures/${IdentityId}/`;
  } else if (file.fieldname === FILE_KEY_SIGNATURE_THUMBNAIL_IMG) {
    return `signature-thumbnails/${IdentityId}/`;
  }
  return null;
};
