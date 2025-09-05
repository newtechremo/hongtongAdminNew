import { TOrganizationResourceKey } from '../../types/quota-type';
import { USER_TYPE } from '../../handler/users/enum/user-type.enum';
import { isEmpty } from 'lodash';
import { TongPlace } from '../../handler/tong-places/entities/tong-place.entity';
import { PartnerCompany } from '../../handler/partner-companies/entities/partner-company.entity';
import { Contractor } from '../../handler/contractors/entities/contractor.entity';
import { TongPlacePermissionProfile } from '../../handler/tong-place-permission-profiles/entities/tong-place-permission-profile.entity';

export type TRequestPosition = 'body' | 'query' | 'params';
export type TRole = keyof typeof USER_TYPE;
export type TRoleGuardParam = {
  roles: TRole[];
  hierarchyStrength: 0 | 1 | 2 | 3 | number;
};
export type TResourceRoleKey =
  | TOrganizationResourceKey
  | 'PartnerCompany'
  | 'Team';

export type TRoleGuardCls = TongPlace | PartnerCompany | Contractor | any;
export type TResourceRole = Partial<Record<TResourceRoleKey, TRoleGuardParam>>;
export type TRoleGuardOptions = {
  isRoleGuardIgnore?: boolean;
};
export type TRoleGuardConstraint = {
  in: TRequestPosition;
  parameterName: string;
  uuid: string;
  role: TResourceRole;
  failDescription: string;
};

export type TRoleGuardConstraints = {
  constraints: Array<TRoleGuardConstraint>;
};
export type TRoleGuardDecodedToken = Partial<
  TRoleGuardOptions & TRoleGuardConstraints
>;
export type TRoleGuardCheckNeedItem = {
  roleDto: RoleGuardBaseDto;
  resourceKey: TResourceRoleKey;
  roleGuardParam: TRoleGuardParam;
  isExistUnKnownResourcePermissions: boolean;
};
export type TRoleGuardResourceTypeTongPlaceAndResourceKeyContractorCheckDBItem =
  {
    tongPlacePermissionProfiles: TongPlacePermissionProfile[];
    preparedTask: TRoleGuardCheckNeedItem;
    totalCount?: number;
  };
export type TRoleGuardResourceTypeTongPlaceAndResourceKeyPartnerCompanyCheckDBItem =
  {
    partnerCompanyPermissions: TRole[];
    preparedTask: TRoleGuardCheckNeedItem;
    totalCount?: number;
  };
export type TRoleGuardResourceTypePartnerCompanyAndResourceKeyTongPlaceCheckDBItem =
  {
    tongPlacePermissions: TRole[];
    preparedTask: TRoleGuardCheckNeedItem;
  };
export type TRoleGuardResourceTypePartnerCompanyAndResourceKeyContractorCheckDBItem =
  {
    contractorPermissions: TRole[];
    preparedTask: TRoleGuardCheckNeedItem;
  };

export class RoleGuardBaseDto {
  private readonly _in: TRequestPosition;
  private readonly _cls: TRoleGuardCls;
  private readonly _role: TResourceRole;
  private readonly _parameterName: string;

  constructor(
    position: TRequestPosition,
    parameterName: string,
    cls: TRoleGuardCls,
    role: TResourceRole,
  ) {
    if (isEmpty(parameterName))
      throw new Error(`${RoleGuardBaseDto} must be provide parameterName`);
    this._in = position;
    this._cls = cls;
    this._parameterName = parameterName;
    this._role = role;
  }

  private _uuid: string;

  get uuid() {
    return this._uuid;
  }

  get in() {
    return this._in;
  }

  get cls() {
    return this._cls;
  }

  get role() {
    return this._role;
  }

  get parameterName() {
    return this._parameterName;
  }

  setUUID(uuid: string) {
    this._uuid = uuid;
  }

  toConstraint(resourceKeys?: TResourceRoleKey[]): TRoleGuardConstraint {
    if (resourceKeys && resourceKeys.length) {
      const filteredRoles = {};
      resourceKeys.forEach((key) => {
        filteredRoles[key] = this.role[key];
      });
      return {
        in: this.in,
        parameterName: this.parameterName,
        uuid: this.uuid,
        role: filteredRoles,
        failDescription: this.toErrorString(),
      };
    }
    return {
      in: this.in,
      parameterName: this.parameterName,
      uuid: this.uuid,
      role: this.role,
      failDescription: this.toErrorString(),
    };
  }

  toErrorString() {
    return `The API you requested only allows the following ${JSON.stringify(
      this.role,
    )} for the provided ${this.parameterName}:${this.uuid} in the ${this.in}`;
  }
}

export class RoleGuardBodyDto extends RoleGuardBaseDto {
  constructor(parameterName: string, cls: TRoleGuardCls, role: TResourceRole) {
    super('body', parameterName, cls, role);
  }
}

export class RoleGuardParamDto extends RoleGuardBaseDto {
  constructor(parameterName: string, cls: TRoleGuardCls, role: TResourceRole) {
    super('params', parameterName, cls, role);
  }
}

export class RoleGuardQueryDto extends RoleGuardBaseDto {
  constructor(parameterName: string, cls: TRoleGuardCls, role: TResourceRole) {
    super('query', parameterName, cls, role);
  }
}

export class RoleGuardDTOFactory {
  static build(
    position: TRequestPosition,
    parameterName: string,
    cls: TRoleGuardCls,
    role: TResourceRole,
  ): RoleGuardBaseDto {
    switch (position) {
      case 'body':
        return new RoleGuardBodyDto(parameterName, cls, role);
      case 'params':
        return new RoleGuardParamDto(parameterName, cls, role);
      case 'query':
        return new RoleGuardQueryDto(parameterName, cls, role);
      default:
        return new RoleGuardBodyDto(parameterName, cls, role);
    }
  }
}
