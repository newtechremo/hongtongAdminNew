import { Equal, MigrationInterface, QueryRunner } from 'typeorm';
import { Team } from '../entities/team.entity';
import { instanceToPlain } from 'class-transformer';

export class TeamMigration1709883121904 implements MigrationInterface {
  private readonly label = TeamMigration1709883121904.name;
  private readonly teamTableName = 'team';

  public async up(queryRunner: QueryRunner): Promise<void> {
    console.log(`${this.label} up start`);
    const DEFAULT_TEAM_NAME_LIST = [
      '근로자'.normalize('NFC'),
      '안전팀'.normalize('NFC'),
      '공사팀'.normalize('NFC'),
      '품질팀'.normalize('NFC'),
      '관리∙공무팀'.normalize('NFC'),
      '소장∙부소장'.normalize('NFC'),
    ];
    const isExistTeamTable = await queryRunner.hasTable(this.teamTableName);
    if (!isExistTeamTable)
      throw new Error(
        `${TeamMigration1709883121904.name} up action must be after Table init`,
      );
    const DefaultTeamEntities = await Promise.all(
      DEFAULT_TEAM_NAME_LIST.map((defaultTeamName) => {
        const teamEntity = queryRunner.manager.create(Team);
        teamEntity.name = defaultTeamName;
        teamEntity.default = false;
        teamEntity.isTemplate = true;
        return teamEntity.save();
      }),
    );
    console.log(
      `${this.label} up create TeamEntities: ${JSON.stringify(
        instanceToPlain(DefaultTeamEntities),
      )}`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log(`${this.label} down start`);
    const isExistTeamTable = await queryRunner.hasTable(this.teamTableName);
    if (!isExistTeamTable)
      throw new Error(
        `${TeamMigration1709883121904.name} up action must be after Table init`,
      );
    const { affected } = await queryRunner.manager.delete(Team, {
      default: Equal(true),
    });
    console.log(`${this.label} down delete TeamEntities: ${affected} count`);
  }
}
