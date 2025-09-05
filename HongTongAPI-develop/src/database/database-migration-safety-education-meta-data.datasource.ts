import { Environment } from '../utils/EnvValidator';
import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config({ path: `.${process.env.NODE_ENV}.env` });
const config: DataSourceOptions = {
  type: 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: process.env.NODE_ENV === Environment.Local,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  poolSize: 20,
  maxQueryExecutionTime: 1000 * 15,
  migrations: [
    __dirname + '/../**/*safety-education-meta-data.migration{.ts,.js}',
  ],
  migrationsTableName: 'safety_education_meta_data_migrations',
  legacySpatialSupport: false, // GeoSpatial 값 변환 함수인 AsText function 가 MYSQL 8.0 부터 제거됨.(다른 DB 에는 있고 MYSQL 도 이전버전에는 있음) AsText 대신 ST_AsText 로 사용하도록 함.
};
export default new DataSource(config);
