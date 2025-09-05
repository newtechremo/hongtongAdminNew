import { RemoSocket } from '../../../../types/express';
import { Server } from 'socket.io';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmptyObject, ValidateNested } from 'class-validator';

export type ActionsServerBaseDtoPropsType = { server: Server };
export type ActionsClientBaseDtoPropsType = { client: RemoSocket };
export type ActionsBaseDtoDefaultPropsType = {
  client: ActionsClientBaseDto;
  server: ActionsServerBaseDto;
};
export type ActionsBaseDtoPropsType = Partial<ActionsBaseDtoDefaultPropsType>;
export class ActionsClientBaseDto {
  @ApiProperty({
    description: `작업 진행 해야할 대상 클라이언트 소켓 Instance`,
    required: true,
    nullable: false,
  })
  @IsNotEmptyObject()
  client: RemoSocket;
  constructor(props?: ActionsClientBaseDtoPropsType) {
    if (props) {
      this.client = props.client;
    }
  }
}
export class ActionsServerBaseDto {
  @ApiProperty({
    description: `작업 진행 해야할 서버 Instance`,
    required: true,
    nullable: false,
  })
  @IsNotEmptyObject()
  server: Server;
  constructor(props?: ActionsServerBaseDtoPropsType) {
    if (props) {
      this.server = props.server;
    }
  }
}
export class ActionsBaseDto {
  @ApiProperty({
    description: `작업 진행 해야할 대상 클라이언트 소켓 Instance`,
    required: false,
    nullable: false,
  })
  client?: ActionsClientBaseDto;
  @ApiProperty({
    description: `작업 진행 해야할 서버 Instance`,
    required: false,
    nullable: false,
  })
  server?: ActionsServerBaseDto;
  constructor(props?: ActionsBaseDtoPropsType) {
    if (props) {
      if (props.client) this.client = props.client;
      if (props.server) this.server = props.server;
    }
  }
}
export class UniDirectionalToClientActionsBaseDto {
  @ApiProperty({
    description: `작업 진행 해야할 대상 클라이언트 소켓 Instance`,
    required: true,
    nullable: false,
  })
  @ValidateNested()
  client: ActionsClientBaseDto;
  constructor(props?: Pick<ActionsBaseDtoDefaultPropsType, 'client'>) {
    if (props) {
      if (props.client) this.client = props.client;
    }
  }
}
export class UniDirectionalToServerActionsBaseDto {
  @ApiProperty({
    description: `작업 진행 해야할 서버 Instance`,
    required: true,
    nullable: false,
  })
  @ValidateNested()
  server: ActionsServerBaseDto;
  constructor(props?: Pick<ActionsBaseDtoDefaultPropsType, 'server'>) {
    if (props) {
      if (props.server) this.server = props.server;
    }
  }
}
export class BiDirectionalActionsBaseDto {
  @ApiProperty({
    description: `작업 진행 해야할 대상 클라이언트 소켓 Instance`,
    required: true,
    nullable: false,
  })
  client: ActionsClientBaseDto;
  @ApiProperty({
    description: `작업 진행 해야할 서버 Instance`,
    required: true,
    nullable: false,
  })
  server: ActionsServerBaseDto;
  constructor(props?: ActionsBaseDtoDefaultPropsType) {
    if (props) {
      if (props.client) this.client = props.client;
      if (props.server) this.server = props.server;
    }
  }
}
