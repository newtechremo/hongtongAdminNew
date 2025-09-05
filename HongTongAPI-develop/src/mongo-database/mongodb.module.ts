import { DynamicModule, Module } from '@nestjs/common';
import { MongooseModuleOptions } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';
import {
  Mongoose,
  ResolveSchemaOptions,
  Schema,
  SchemaOptions,
} from 'mongoose';
import { glob } from 'glob';
import { RemoBaseSchema } from '../base/remoBaseSchema';

function isConstructor(variable: any) {
  return (
    typeof variable === 'function' &&
    variable.prototype &&
    variable.prototype.constructor === variable
  );
}

export type RemoBaseGetSchemaReturnType = {
  schema: Schema;
  options?: SchemaOptions<any> | ResolveSchemaOptions<any>;
  discriminators?: RemoBaseSchema[];
};
export const initMongooseModel = (schema: any) => {
  return mongoose.modelNames().includes(schema.getCollectionName())
    ? mongoose.models[schema.getCollectionName()]
    : mongoose.model(schema.getCollectionName(), schema.getSchema().schema);
};
export const initDiscriminatorMongooseModel = (
  parentModel: any,
  discriminatorSchema: any,
) => {
  const provide = discriminatorSchema.getModelInjectName();
  const discriminatorModel = mongoose
    .modelNames()
    .includes(discriminatorSchema.getCollectionName())
    ? mongoose.models[discriminatorSchema.getCollectionName()]
    : parentModel.discriminator(
        discriminatorSchema.getCollectionName(),
        discriminatorSchema.getSchema().schema,
      );
  return {
    provide,
    useValue: discriminatorModel,
  };
};

@Module({})
export class MongodbModule {
  public static async forRootAsync(
    schemas: Array<any>,
    options: MongooseModuleOptions,
  ): Promise<DynamicModule> {
    const protocol = process.env.MONGODB_PROTOCOL;
    const user = process.env.MONGODB_USERNAME;
    const host = process.env.MONGODB_HOST;
    const password = process.env.MONGODB_PASSWORD;
    const dbName = process.env.MONGODB_DB_NAME;
    const uri =
      options.uri ||
      `${protocol}${user}:${password}@${host}/?retryWrites=true&w=majority&appName=${dbName}`;
    const db = await mongoose.connect(uri, {
      autoIndex: true,
      autoCreate: true,
      authSource: options.authSource,
      dbName,
      connectTimeoutMS: 1000 * 10,
      socketTimeoutMS: 1000 * 10,
      minPoolSize: 10,
      maxPoolSize: 20,
    });
    if (!schemas[0])
      throw new Error('MongodbModule must be need schemas parameter');
    const discriminatorList = [];
    const providers = [];
    const discriminatorMap = {};
    if (typeof schemas[0] === 'string') {
      const directory = schemas[0];
      if (!directory.includes('.schema'))
        throw new Error(
          'Please format .schema.ts file that was Avoid Conflict structure',
        );
      // Use glob to find matching files
      const filePathList = await glob(directory);
      const modules = await Promise.all(
        filePathList.map((filePath) => import(filePath)),
      );
      const validSchemas = Object.values(modules)
        .map((module): RemoBaseSchema[] => {
          const constructors = Object.values(module).filter((isExported) =>
            isConstructor(isExported),
          );
          const isExtendedBaseSchema = constructors.filter(
            (anonymousConstructor: any) =>
              new anonymousConstructor() instanceof RemoBaseSchema,
          );
          return isExtendedBaseSchema as RemoBaseSchema[];
        })
        .flat();
      validSchemas.forEach((schema: any) => {
        if (typeof schema.getSchema !== 'function')
          throw new Error(
            `RemoBaseSchema muse be exist getSchema static function. ${schema}.getSchema dose not exist. `,
          );
      });
      const discriminatorFilterSchemas = validSchemas.filter(
        (targetSchema: any) => {
          const data: RemoBaseGetSchemaReturnType = targetSchema.getSchema();
          const { schema, options, discriminators } = data;
          if (options && options.discriminatorKey) {
            discriminatorList.push(...discriminators);
            discriminatorMap[targetSchema.getCollectionName()] = discriminators;
            return true;
          }
          if (
            discriminatorList.find(
              (discriminatorTargetSchema) =>
                targetSchema.getCollectionName() ===
                discriminatorTargetSchema.getCollectionName(),
            )
          )
            return true;
          return false;
        },
      );
      const parentSchemas = discriminatorFilterSchemas.filter(
        (targetSchema: any) => {
          const data: RemoBaseGetSchemaReturnType = targetSchema.getSchema();
          const { schema, options, discriminators } = data;
          if (options && options.discriminatorKey) {
            return true;
          }
          return false;
        },
      );

      const otherSchemas = validSchemas.filter((targetSchema: any) => {
        const data: RemoBaseGetSchemaReturnType = targetSchema.getSchema();
        const { schema, options, discriminators } = data;
        if (options && options.discriminatorKey) {
          return false;
        }
        if (
          discriminatorList.find(
            (discriminatorTargetSchema) =>
              targetSchema.getCollectionName() ===
              discriminatorTargetSchema.getCollectionName(),
          )
        )
          return false;
        return true;
      });
      providers.push(
        ...this.compileDiscriminatorModel(db, parentSchemas, discriminatorMap),
      );
      providers.push(...otherSchemas.map(this.compileModel(db)));
      return {
        global: true,
        module: MongodbModule,
        providers,
        exports: providers,
      };
    }
    const discriminatorFilterSchemas = schemas.filter((targetSchema) => {
      const data: RemoBaseGetSchemaReturnType = targetSchema.getSchema();
      const { schema, options, discriminators } = data;
      if (options && options.discriminatorKey) {
        discriminatorList.push(...discriminators);
        discriminatorMap[targetSchema.getCollectionName()] = discriminators;
        return true;
      }
      if (
        discriminatorList.find(
          (discriminatorTargetSchema) =>
            targetSchema.getCollectionName() ===
            discriminatorTargetSchema.getCollectionName(),
        )
      )
        return true;
      return false;
    });
    const parentSchemas = discriminatorFilterSchemas.filter((targetSchema) => {
      const data: RemoBaseGetSchemaReturnType = targetSchema.getSchema();
      const { schema, options, discriminators } = data;
      if (options && options.discriminatorKey) {
        return true;
      }
      return false;
    });

    const otherSchemas = schemas.filter((targetSchema: any) => {
      const data: RemoBaseGetSchemaReturnType = targetSchema.getSchema();
      const { schema, options, discriminators } = data;
      if (options && options.discriminatorKey) {
        return false;
      }
      if (
        discriminatorList.find(
          (discriminatorTargetSchema) =>
            targetSchema.getCollectionName() ===
            discriminatorTargetSchema.getCollectionName(),
        )
      )
        return false;
      return true;
    });
    providers.push(
      ...this.compileDiscriminatorModel(db, parentSchemas, discriminatorMap),
    );
    providers.push(...otherSchemas.map(this.compileModel(db)));
    return {
      global: true,
      module: MongodbModule,
      providers,
      exports: providers,
    };
  }

  private static compileModel(db: Mongoose) {
    return (remoSchema: any) => {
      const provide = remoSchema.getModelInjectName();
      return {
        provide,
        useFactory: () => {
          const data: RemoBaseGetSchemaReturnType = remoSchema.getSchema();
          const { schema, options, discriminators } = data;
          return db.modelNames().includes(remoSchema.getCollectionName())
            ? db.models[remoSchema.getCollectionName()]
            : db.model(remoSchema.getCollectionName(), schema);
        },
      };
    };
  }

  private static compileDiscriminatorModel(
    db: Mongoose,
    parentSchemas: any[],
    discriminatorMap: Record<string, any>,
  ) {
    return parentSchemas
      .map((parentSchema) => {
        const parentModel = initMongooseModel(parentSchema);
        const discriminatorSchemas =
          discriminatorMap[parentSchema.getCollectionName()];
        return [
          {
            provide: parentSchema.getModelInjectName(),
            useValue: parentModel,
          },
          ...discriminatorSchemas.map((discriminatorSchema: any) => {
            const { provide, useValue } = initDiscriminatorMongooseModel(
              parentModel,
              discriminatorSchema,
            );
            return {
              provide,
              useValue,
            };
          }),
        ];
      })
      .flat();
  }
}
