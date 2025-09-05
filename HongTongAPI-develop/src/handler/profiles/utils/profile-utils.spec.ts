import { BadRequestException } from '@nestjs/common';
import { updateProfileFileCheck } from './update-profile-param-check';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../../constants/ErrorDescriptionConstants';

describe(`update-profile-param-check`, () => {
  describe(`profileImg, profileImg_thumbnail spec`, () => {
    it(`success`, async () => {
      const files = {
        profileImg: [
          {
            fieldname: 'profileImg',
            originalname: `profileImg.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        profileImg_thumbnail: [
          {
            fieldname: 'profileImg_thumbnail',
            originalname: `profileImg_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      await updateProfileFileCheck(files);
    });
    it(`throw BadRequestException not profileImg`, async () => {
      const files = {
        profileImg_thumbnail: [
          {
            fieldname: 'profileImg_thumbnail',
            originalname: `profileImg_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      let isError = null;
      try {
        await updateProfileFileCheck(files);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} update profile img need original file and thumbnail file.`,
      );
    });
    it(`throw BadRequestException not profileImg_thumbnail`, async () => {
      const files = {
        profileImg: [
          {
            fieldname: 'profileImg',
            originalname: `profileImg.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      let isError = null;
      try {
        await updateProfileFileCheck(files);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} update profile img need original file and thumbnail file.`,
      );
    });
  });
  describe(`signature, signature_thumbnail spec`, () => {
    it(`success`, async () => {
      const files = {
        signature: [
          {
            fieldname: 'signature',
            originalname: `signature.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        signature_thumbnail: [
          {
            fieldname: 'signature_thumbnail',
            originalname: `signature_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      await updateProfileFileCheck(files);
    });
    it(`throw BadRequestException not signature`, async () => {
      const files = {
        signature_thumbnail: [
          {
            fieldname: 'signature_thumbnail',
            originalname: `signature_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      let isError = null;
      try {
        await updateProfileFileCheck(files);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} update signature need original file and thumbnail file.`,
      );
    });
    it(`throw BadRequestException not signature_thumbnail`, async () => {
      const files = {
        signature: [
          {
            fieldname: 'signature',
            originalname: `signature.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      let isError = null;
      try {
        await updateProfileFileCheck(files);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} update signature need original file and thumbnail file.`,
      );
    });
  });
  describe(`otherFiles, otherFile_thumbnails spec`, () => {
    it(`success`, async () => {
      const files = {
        otherFiles: [
          {
            fieldname: 'otherFiles',
            originalname: 'otherFile0.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
        otherFile_thumbnails: [
          {
            fieldname: 'otherFile_thumbnails',
            originalname: 'otherFile0_thumbnail.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
      };
      await updateProfileFileCheck(files);
    });
    it(`throw BadRequestException not otherFiles`, async () => {
      const files = {
        otherFile_thumbnails: [
          {
            fieldname: 'otherFile_thumbnails',
            originalname: 'otherFile0_thumbnails.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
      };
      let isError = null;
      try {
        await updateProfileFileCheck(files);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} add other file need original file and thumbnail file.`,
      );
    });
    it(`throw BadRequestException not otherFile_thumbnails`, async () => {
      const files = {
        otherFiles: [
          {
            fieldname: 'otherFiles',
            originalname: 'otherFile0.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
      };
      let isError = null;
      try {
        await updateProfileFileCheck(files);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} add other file need original file and thumbnail file.`,
      );
    });
    it(`throw BadRequestException length not match`, async () => {
      const files = {
        otherFiles: [
          {
            fieldname: 'otherFiles',
            originalname: 'otherFile0.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
        otherFile_thumbnails: [
          {
            fieldname: 'otherFile_thumbnails',
            originalname: 'otherFile0_thumbnail.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
          {
            fieldname: 'otherFile_thumbnails',
            originalname: 'otherFile1_thumbnail.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
      };
      let isError = null;
      try {
        await updateProfileFileCheck(files);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} other files original and thumbnail not match.`,
      );
    });
    it(`throw BadRequestException not match filename`, async () => {
      const files = {
        otherFiles: [
          {
            fieldname: 'otherFiles',
            originalname: 'otherFile0.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
        otherFile_thumbnails: [
          {
            fieldname: 'otherFile_thumbnails',
            originalname: 'otherFile1_thumbnail.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
      };
      let isError = null;
      try {
        await updateProfileFileCheck(files);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} which file not match thumbnail.`,
      );
    });
  });
});

// files 예시
// const files = {
//   profileImg: [
//     {
//       fieldname: 'profileImg',
//       originalname: `profileImg.png`,
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//   ] as unknown as Express.Multer.File,
//   profileImg_thumbnail: [
//     {
//       fieldname: 'profileImg_thumbnail',
//       originalname: `profileImg_thumbnail.png`,
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//   ] as unknown as Express.Multer.File,
//   signature: [
//     {
//       fieldname: 'signature',
//       originalname: `signature.png`,
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//   ] as unknown as Express.Multer.File,
//   signature_thumbnail: [
//     {
//       fieldname: 'signature_thumbnail',
//       originalname: `signature_thumbnail.png`,
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//   ] as unknown as Express.Multer.File,
//   personalFiles: [
//     {
//       fieldname: 'personalFiles',
//       originalname: `personalFile0.png`,
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//     {
//       fieldname: 'personalFiles',
//       originalname: `personalFile1.png`,
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//   ] as unknown as Express.Multer.File[],
//   personalFile_thumbnails: [
//     {
//       fieldname: 'personalFile_thumbnails',
//       originalname: `personalFile_thumbnail0.png`,
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//     {
//       fieldname: 'personalFile_thumbnails',
//       originalname: `personalFile_thumbnail1.png`,
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//   ] as unknown as Express.Multer.File[],
//   otherFiles: [
//     {
//       fieldname: 'otherFiles',
//       originalname: 'otherFile0.png',
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//   ] as unknown as Express.Multer.File[],
//   otherFile_thumbnails: [
//     {
//       fieldname: 'otherFile_thumbnails',
//       originalname: 'otherFile_thumbnails0.png',
//       encoding: '7bit',
//       mimetype: 'image/png',
//       buffer: 'buffer',
//       size: 38126,
//     },
//   ] as unknown as Express.Multer.File[],
// };
