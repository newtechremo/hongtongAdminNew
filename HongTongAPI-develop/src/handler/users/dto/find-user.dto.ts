import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, Length } from 'class-validator';
import { FindOptionsSelect } from 'typeorm';
import { User } from '../entities/user.entity';
import { PageNation, PageNationPropsType } from '../../../base/pageNation';

export class FindUserDto {
  @ApiProperty({
    description: `user uuid`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  userUUID?: string;
  @ApiProperty({
    description: `user phone`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  phone?: string;
  @ApiProperty({
    description: `user select`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  select?: FindOptionsSelect<User>;
}
export class SearchUserListByKeyWordQueryDto extends PageNation {
  @ApiProperty({
    description: '검색에 사용할 키워드.',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
  constructor(props?: PageNationPropsType & { keyword?: string }) {
    super(props);
    if (props) {
      if (props.keyword) this.keyword = props.keyword;
    }
  }
}

export class SearchUserListByKeyWordDto extends SearchUserListByKeyWordQueryDto {
  constructor(props?: PageNationPropsType & { keyword?: string }) {
    super(props);
  }
}
export class UserUUIDQueryDto {
  @ApiProperty({
    description: `user uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
  constructor(props?: { userUUID: string }) {
    if (props) {
      this.userUUID = props.userUUID;
    }
  }
}
