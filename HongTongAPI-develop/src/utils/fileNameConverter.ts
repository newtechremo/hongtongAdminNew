/**
 * Multer 에서 파일 이름 처리에 latin1 으로 인코딩 처리함.
 * 그리고 클라이언트들에서 기본적으로 URI 인코딩 해서 보내도록 했으므로 무조건 파일이름 처리는 다음 함수를 이용해서 처리한다.
 * @param file
 */
export const fileNameConverter = (file: Express.Multer.File) => {
  const latinToUTF = Buffer.from(file.originalname, 'latin1').toString('utf-8');
  const latinToUTFDecodeURI = decodeURI(latinToUTF);
  const name = latinToUTFDecodeURI.normalize('NFC');
  return name;
};
