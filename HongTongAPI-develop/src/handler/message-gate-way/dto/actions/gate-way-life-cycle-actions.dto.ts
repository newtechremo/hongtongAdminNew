import {
  ActionsBaseDto,
  ActionsBaseDtoDefaultPropsType,
  ActionsServerBaseDto,
  ActionsServerBaseDtoPropsType,
} from './actions-base.dto';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { MessagesNameSpaces } from '../../namespaces/MessagesNameSpaces';
import { Type } from 'class-transformer';

export class GateWayLifeCycleSocketActionsDto extends ActionsBaseDto {
  @ApiProperty({
    description: `웹소켓 연결 성공, 연결 해제 안내 텍스트`,
    required: true,
    nullable: false,
  })
  @IsString()
  text: string;
  constructor(props?: ActionsBaseDtoDefaultPropsType & { text: string }) {
    super(props);
    if (props) {
      this.text = props.text;
    }
  }
}
export class GateWayLifeCycleConnectNotifyActionsDto extends GateWayLifeCycleSocketActionsDto {
  @ApiProperty({
    description: `웹소켓 연결 성공 안내 텍스트`,
    required: true,
    nullable: false,
  })
  @IsString()
  text: string;
  constructor(props?: ActionsBaseDtoDefaultPropsType & { text: string }) {
    super(props);
    if (props) {
      this.text = props.text;
    }
  }
}
export class GateWayLifeCycleDisConnectNotifyActionsDto extends GateWayLifeCycleSocketActionsDto {
  @ApiProperty({
    description: `웹소켓 연결 해제 안내 텍스트`,
    required: true,
    nullable: false,
  })
  @IsString()
  text: string;
  constructor(props?: ActionsBaseDtoDefaultPropsType & { text: string }) {
    super(props);
    if (props) {
      this.text = props.text;
    }
  }
}
export type GateWayAfterInitActionMiddleWareGuardScopeDtoProps = {
  nameSpace?: MessagesNameSpaces;
  scope: 'login' | 'permission' | 'attendance' | 'none';
};
export class GateWayAfterInitActionMiddleWareGuardScopeDto {
  @ApiProperty({
    description: `웹소켓 서버 네임스페이스.
     없는 경우는 Path 만 있는 서버이며 이 떄 scope 가 none 아니면
     이후 namespace 들에 대해서도 공통으로 가드 걸리므로 세팅할 떄 확인 후 세팅한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(MessagesNameSpaces)
  nameSpace?: MessagesNameSpaces;
  @ApiProperty({
    description: `웹소켓 서버(nameSpace 제공시에는 해당서버의 nameSpace 에 대해서) 적용할 미들웨어(socket 연결과정중 드랍 미들웨어.) 가드 스코프.
    login 이면 그저 로그인 해서 발급 받은 토큰인지와 유효한지만 체크.
    permission 이면 권한까지 체크.(아직 사용예정 없음)
    none 이면 아무 체크 안함.`,
    required: false,
    nullable: true,
  })
  @IsIn(['login', 'permission', 'attendance', 'none'])
  scope: 'login' | 'permission' | 'attendance' | 'none';

  constructor(props?: GateWayAfterInitActionMiddleWareGuardScopeDtoProps) {
    if (props) {
      if (props.nameSpace) this.nameSpace = props.nameSpace;
      this.scope = props.scope;
    }
  }
}
export class GateWayAfterInitActionsDto extends ActionsServerBaseDto {
  @ApiProperty({
    description: `웹소켓 서버 네임스페이스.
     없는 경우는 Path 만 있는 서버이며 이 떄 scope 가 none 아니면
     이후 namespace 들에 대해서도 공통으로 가드 걸리므로 세팅할 떄 확인 후 세팅한다.`,
    required: true,
    nullable: false,
  })
  @Type(() => GateWayAfterInitActionMiddleWareGuardScopeDto)
  @ValidateNested()
  middleWareScope: GateWayAfterInitActionMiddleWareGuardScopeDto;
  constructor(
    props?: ActionsServerBaseDtoPropsType & {
      middleWareScope: GateWayAfterInitActionMiddleWareGuardScopeDto;
    },
  ) {
    super(props);
    if (props) {
      this.middleWareScope =
        props.middleWareScope instanceof
        GateWayAfterInitActionMiddleWareGuardScopeDto
          ? props.middleWareScope
          : new GateWayAfterInitActionMiddleWareGuardScopeDto(
              props.middleWareScope,
            );
    }
  }
}
