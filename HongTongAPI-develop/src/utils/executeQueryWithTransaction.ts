import {
  BaseEntity,
  DataSource,
  QueryRunner,
  SelectQueryBuilder,
} from 'typeorm';
import { HttpException } from '@nestjs/common';
import { IsolationLevel } from 'typeorm/driver/types/IsolationLevel';
import { ClassConstructor } from 'class-transformer';
import { RemoBaseSchema } from '../base/remoBaseSchema';
import mongoose, { ClientSession } from 'mongoose';
import { TransactionOptions } from 'mongodb';
import * as process from 'process';
import { Environment } from './EnvValidator';

interface IExecuteQueryWithTransactionTaskFunction<T extends BaseEntity | any> {
  (queryRunner: QueryRunner): Promise<T> | any;
}

interface IExecuteOperationWithTransactionTaskFunction<
  T extends BaseEntity | any,
> {
  (session: ClientSession): Promise<T> | any;
}

interface IExecuteQueryAndOperationWithTransactionTaskFunction<
  T extends BaseEntity | any,
> {
  (queryRunner: QueryRunner, session: ClientSession): Promise<T> | any;
}

interface IExecuteQueryWithTransactionErrorFormatFunction {
  (e: Error): HttpException | Error;
}

export async function executeQueryWithTransaction<T extends BaseEntity>(
  dataSource: DataSource,
  task: IExecuteQueryWithTransactionTaskFunction<T>,
  errorThrower: IExecuteQueryWithTransactionErrorFormatFunction,
  isolationLevel?: IsolationLevel,
) {
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction(isolationLevel);
  try {
    const result = await task(queryRunner);
    await queryRunner.commitTransaction();
    return result;
  } catch (e) {
    await queryRunner.rollbackTransaction();
    throw errorThrower(e);
  } finally {
    await queryRunner.release();
  }
}

export async function executeOperationWithTransaction<T extends RemoBaseSchema>(
  task: IExecuteOperationWithTransactionTaskFunction<T>,
  errorThrower: IExecuteQueryWithTransactionErrorFormatFunction,
  options?: TransactionOptions,
) {
  if (
    process.env.NODE_ENV === 'development' ||
    process.env.NODE_ENV === 'production'
  ) {
    const session = await mongoose.startSession();
    try {
      return await session.withTransaction(async () => {
        const result = await task(session);
        return result;
      }, options);
    } catch (e) {
      throw errorThrower(e);
    } finally {
      await session.endSession();
    }
  } else {
    try {
      return await task(undefined);
    } catch (e) {
      throw errorThrower(e);
    }
  }
}

export async function executeQueryAndOperationWithTransaction<
  T extends BaseEntity,
>(
  dataSource: DataSource,
  task: IExecuteQueryAndOperationWithTransactionTaskFunction<T>,
  errorThrower: IExecuteQueryWithTransactionErrorFormatFunction,
  isolationLevel?: IsolationLevel,
  options?: TransactionOptions,
) {
  let isMongoRetry = false;
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();
  if (
    process.env.NODE_ENV === Environment.Development ||
    process.env.NODE_ENV === Environment.Production
  ) {
    const [session] = await Promise.all([
      mongoose.startSession(),
      queryRunner.startTransaction(isolationLevel),
    ]);
    /**
     * 다시 스타트 트랜잭션 해야할 지 확인.
     */
    try {
      return await session.withTransaction(async () => {
        if (isMongoRetry) {
          if (queryRunner.isTransactionActive) {
            await queryRunner.rollbackTransaction();
            await queryRunner.startTransaction(isolationLevel);
          }
          isMongoRetry = false;
        }
        isMongoRetry = true;
        const result = await task(queryRunner, session);
        await queryRunner.commitTransaction();
        return result;
      }, options);
    } catch (e) {
      isMongoRetry = true;
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      throw errorThrower(e);
    } finally {
      await session.endSession();
      await queryRunner.release();
    }
  } else {
    await queryRunner.startTransaction(isolationLevel);
    try {
      const result = await task(queryRunner, undefined);
      await queryRunner.commitTransaction();
      return result;
    } catch (e) {
      await queryRunner.rollbackTransaction();
      throw errorThrower(e);
    } finally {
      await queryRunner.release();
    }
  }
}

export type generateAddSelectTasksForTypeORMParam = {
  constructor: ClassConstructor<any>;
  selectKeys: string[];
};
export const generateAddSelectTasksForTypeORM = (
  args: Array<generateAddSelectTasksForTypeORMParam>,
) => {
  if (!args.length) return [];
  const result: Array<{
    alias: string;
    srcSelectKeys: Array<string>;
    selectKeys: Array<string>;
  }> = args.map((arg) => {
    const selectKeys = arg.selectKeys.map(
      (key) => `${arg.constructor.name}_${key}`,
    );
    return {
      alias: arg.constructor.name,
      srcSelectKeys: arg.selectKeys.map(
        (key) => `${arg.constructor.name}.${key}`,
      ),
      selectKeys,
    };
  });
  return result;
};

export function addSelectWithPreparedAddSelectTasks<T>(
  qb: SelectQueryBuilder<T>,
  tasks: {
    alias: string;
    srcSelectKeys: string[];
    selectKeys: string[];
  }[],
): SelectQueryBuilder<T> {
  tasks.forEach(({ alias, selectKeys, srcSelectKeys }) => {
    selectKeys.forEach((selectKey, index) => {
      qb.addSelect(`${srcSelectKeys[index]}`, `${selectKey}`);
    });
  });
  return qb;
}
