import { FileEnumType } from '../enum/file.enum';

export interface IFile {
  name: string;
  type: FileEnumType;
  url: string;
  thumbnail_url?: string;
}
