import { Roles } from './roles.decorator';
import { RoleGuardDTOFactory } from '../guard/dto/role-guard.dto';
import { Contractor } from '../handler/contractors/entities/contractor.entity';

describe('Roles Decorator spec', () => {
  afterAll(() => {
    jest.clearAllMocks();
  });
  it('should exported & defined', () => {
    expect(Roles).toBeDefined();
  });
  it('should return decorator', () => {
    const decorator = Roles([
      RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
        Contractor: {
          roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
          hierarchyStrength: 0,
        },
      }),
    ]);
    expect(decorator).toBeDefined();
    expect(decorator.KEY).toBe('roles');
  });
});
