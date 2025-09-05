import { ApiProperty } from '@nestjs/swagger';

export class DAUOneDaySuccessResponse {
  @ApiProperty({
    description: `날짜 정보 ex) "2024-09-01"`,
    required: true,
    nullable: false,
  })
  startDate: string;
  @ApiProperty({
    description: `Daily Active User.`,
    required: true,
    nullable: false,
  })
  dailyActiveUsers: number;
}

export class DAUSuccessResponse {
  @ApiProperty({
    description: `DAU 시작일 ex) "2024-09-01"`,
    required: true,
    nullable: false,
  })
  startDate: string;
  @ApiProperty({
    description: `DAU 종료일 ex) "2024-09-02"`,
    required: true,
    nullable: false,
  })
  endDate: string;
  @ApiProperty({
    description: `DAU(일일 유저 수) ex) {
            "date": "20240901",
            "activeUsers": 8
        }`,
    required: true,
    nullable: true,
  })
  dailyActiveUsers: object;
  @ApiProperty({
    description: `기간 동안 총 유저 수, 중복 유저를 고려하지 않고 기간 동안의 DAU를 더함`,
    required: true,
    nullable: false,
  })
  totalActiveUsers: number;
}

export class MAUSuccessResponse {
  @ApiProperty({
    description: `MAU 시작일 ex) "2024-09-01"`,
    required: true,
    nullable: false,
  })
  startDate: string;
  @ApiProperty({
    description: `MAU 종료일 ex) "2024-09-30"`,
    required: true,
    nullable: false,
  })
  endDate: string;
  @ApiProperty({
    description: `MAU(월별 유저 수). 기간 동안 중복 유저는 한 번만 count됨`,
    required: true,
    nullable: false,
  })
  monthlyActiveUsers: number;
}

export class YAUSuccessResponse {
  @ApiProperty({
    description: `YAU 시작일 ex) "2024-01-01"`,
    required: true,
    nullable: false,
  })
  startDate: string;
  @ApiProperty({
    description: `YAU 종료일 ex) "2024-12-31"`,
    required: true,
    nullable: false,
  })
  endDate: string;
  @ApiProperty({
    description: `YAU(연간 유저 수). 기간 동안 중복 유저는 한 번만 count됨`,
    required: true,
    nullable: false,
  })
  yearlyActiveUsers: number;
}

export class MAUinPeriodSuccessResponse {
  @ApiProperty({
    description: `기간 내 MAU 리스트. ex) "monthlyActiveUsersinPeriod": [
        {
            "startDate": "2024-03-01",
            "endDate": "2024-03-31",
            "monthlyActiveUsers": [
                19
            ]
        }
  ]`,
    required: true,
    nullable: false,
  })
  monthlyActiveUsersinPeriod: object;
}

export class YAUinPeriodSuccessResponse {
  @ApiProperty({
    description: `기간 내 YAU 리스트. ex) "yearlyActiveUsersinPeriod": [
        {
            "startDate": "2024-01-01",
            "endDate": "2024-12-31",
            "yearlyActiveUsers": [
                19000
            ]
        }
  ]`,
    required: true,
    nullable: false,
  })
  yearlyActiveUsersinPeriod: object;
}

export class GetUniqueActiveUserSuccessResponse {
  @ApiProperty({
    description: `시작일 ex) "2024-09-01"`,
    required: true,
    nullable: false,
  })
  startDate: string;
  @ApiProperty({
    description: `종료일 ex) "2024-09-30"`,
    required: true,
    nullable: false,
  })
  endDate: string;
  @ApiProperty({
    description: `Active User. 기간 동안 중복 유저는 한 번만 count함`,
    required: true,
    nullable: false,
  })
  uniqueUserInPeriod: number;
}

export class GetAllUsersSuccessResponse {
  @ApiProperty({
    description: `Total Users`,
    required: true,
    nullable: false,
  })
  totalUsers: number;
}
