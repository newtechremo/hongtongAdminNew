import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsLatitude,
  IsLongitude,
  ValidateNested,
} from 'class-validator';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export type PointType = {
  longitude: number;
  latitude: number;
};
export interface IPointType {
  longitude: number;
  latitude: number;
}
export class PointBaseDto implements IPointType {
  @ApiProperty({
    description: `주소 경도`,
    required: true,
    nullable: false,
  })
  @Type(() => Number)
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsLongitude()
  longitude: number;
  @ApiProperty({
    description: `주소 위도`,
    required: true,
    nullable: false,
  })
  @Type(() => Number)
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsLatitude()
  latitude: number;

  constructor(params?: PointType) {
    if (params) {
      this.longitude = params.longitude;
      this.latitude = params.latitude;
    }
  }
}
export class LineBaseDto {
  @ApiProperty({
    description: `주소 longitude(경도), latitude(위도) 로 이루어진 PointBaseDto 의 Array${lineBreakFromMD}
    선을 잇기 위해서 2개 이상의 점이 필요하므로 최소 사이즈는 2개 이상이어야 한다.${lineBreakFromMD}
    하루 60초 * 60분 * 24시간 = 86400초 이며  5초단위의 위경도 리스트를 정규화한 한개위경도 쌍을 저장한다고 가정했을 떄
    하루에 17280 개의 점이 생긴다. 혹시나 초마다 값을 저장할 때 를 대비해 100000 개 까지 저장가능하도록 한다.`,
    required: true,
    nullable: false,
  })
  @Type(() => PointBaseDto)
  @ArrayMinSize(2)
  @ArrayMaxSize(100000)
  @ValidateNested({ each: true })
  linePath: Array<PointBaseDto>;
}
