// generate-erdia.ts
import {
  building,
  CE_ENTITY_VERSION_FROM,
  CE_OUTPUT_COMPONENT,
  CE_PROJECT_NAME_FROM,
} from 'erdia';
import * as dotenv from 'dotenv';

dotenv.config({ path: `.${process.env.NODE_ENV}.env` });
export async function handle() {
  console.log('Start erdia');

  await building(
    {
      config: '',
      dataSourcePath: 'src/database/database-for-erd.datasource.ts',
      format: 'md',
      output: 'client/erd/md',
      components: [CE_OUTPUT_COMPONENT.TABLE, CE_OUTPUT_COMPONENT.ER],
      projectName: CE_PROJECT_NAME_FROM.APPLICATION,
      versionFrom: CE_ENTITY_VERSION_FROM.PACKAGE_JSON,
      theme: 'dark',
    },
    true,
  );
  await building(
    {
      config: '',
      dataSourcePath: 'src/database/database-for-erd.datasource.ts',
      format: 'html',
      output: 'client/erd/html',
      components: [CE_OUTPUT_COMPONENT.TABLE, CE_OUTPUT_COMPONENT.ER],
      projectName: CE_PROJECT_NAME_FROM.APPLICATION,
      versionFrom: CE_ENTITY_VERSION_FROM.PACKAGE_JSON,
      theme: 'dark',
    },
    true,
  );
}

handle().catch((caught) => {
  const err =
    caught instanceof Error ? caught : new Error('unknown error raised');
  console.log(err.message);
  console.log(err.stack);
});
