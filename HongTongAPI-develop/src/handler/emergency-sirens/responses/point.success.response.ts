import { ApiProperty } from '@nestjs/swagger';

export class PointMongoBaseResponse {
  @ApiProperty({
    description: `데이터 타입. Point`,
    required: true,
    nullable: false,
  })
  type: 'Point';
  @ApiProperty({
    description: `좌표.[longitude, latitude]`,
    required: true,
    nullable: false,
  })
  coordinates: number[];
}
