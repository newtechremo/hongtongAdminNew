import { SetMetadata } from '@nestjs/common';
import { RoleGuardBaseDto } from '../guard/dto/role-guard.dto';

export const Roles = (roles: RoleGuardBaseDto[]) => SetMetadata('roles', roles);
