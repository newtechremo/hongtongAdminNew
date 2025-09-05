import { DiscardCodeParamsDto } from './discard-code.dto';

export class RemoveCodeDtoParamsDto extends DiscardCodeParamsDto {}

export class RemoveCodeDto extends RemoveCodeDtoParamsDto {
  constructor(props?: { referralCodeUUID: string }) {
    super(props);
  }
}
