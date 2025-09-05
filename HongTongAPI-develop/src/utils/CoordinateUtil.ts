import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../constants/ErrorDescriptionConstants';
import { PointBaseDto } from '../handler/emergency-sirens/dto/remo-coordinate-base.dto';
import { validateSync } from 'class-validator';
import { ValueTransformer } from 'typeorm';

/**
 * POINT() 를 찾기 위한 정규식
 */
export const MYSQLPointToNumberRegExp = /POINT|\(|\)/g;
/**
 * POINT
 */
export const MYSQLPointRegExp =
  /POINT\(\s*(-?(?:90(?:\.0+)?|(?:[1-8]?\d)(?:\.\d+)?))\s+(-?(?:180(?:\.0+)?|(?:1[0-7]\d|[1-9]?\d)(?:\.\d+)?))\s*\)/g;
/**
 * POINT(longitude latitude) 양식의 MYSQL Point 문자열을 PointBaseDto 로 변환하는 함수.
 * MYSQL 에는 Point(Longitude Latitude) 양식의 문자열이 들어가지만 TypeORM 은 Point(Latitude Longitude) 로 반대로 세팅해야한다
 * Spatial Reference System 은 WGS84 기준.
 * @param mySQLPointString POINT(latitude longitude) 양식의 MYSQL Point 문자열
 */
export const transFormMYSQLPointToPointDto = (
  mySQLPointString: string,
): PointBaseDto => {
  const match = mySQLPointString.match(MYSQLPointRegExp);
  if (!match) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE}. invalid Point(2dspehr) format`,
    });
  }
  const replaced = mySQLPointString
    .replace(MYSQLPointToNumberRegExp, '')
    .trim()
    .split(' ');
  const longitude = parseFloat(replaced[1]);
  const latitude = parseFloat(replaced[0]);
  const pointDto = new PointBaseDto({ longitude, latitude });
  const isErrors = validateSync(pointDto);
  if (isErrors.length) throw new BadRequestException(isErrors);
  return pointDto;
};
/**
 * PointBaseDto 를 POINT(longitude latitude) 양식의 MYSQL Point 문자열로 변환하는 함수.
 * MYSQL 에는 Point(Longitude Latitude) 양식의 문자열이 들어가지만 TypeORM 은 Point(Latitude Longitude) 로 반대로 세팅해야한다
 * Spatial Reference System 은 WGS84 기준.
 * @param pointDto PointBaseDto 객체
 */
export const transFormPointDtoToMYSQLPoint = (
  pointDto: PointBaseDto,
): string => {
  const isErrors = validateSync(pointDto);
  if (isErrors.length) throw new BadRequestException(isErrors);
  const result = `POINT(${pointDto.latitude} ${pointDto.longitude})`;
  const match = result.match(MYSQLPointRegExp);
  if (!match) {
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE}. invalid Point(2dspehr) format`,
    });
  }
  return result;
};
export class MYSQLColumnCoordinatesPointTransformer
  implements ValueTransformer
{
  to(pointBaseDto?: PointBaseDto): string | null {
    if (pointBaseDto) {
      return transFormPointDtoToMYSQLPoint(pointBaseDto);
    }
    return null;
  }

  from(wkt?: string): PointBaseDto | null {
    if (wkt) {
      return transFormMYSQLPointToPointDto(wkt);
    }
    return null;
  }
}
