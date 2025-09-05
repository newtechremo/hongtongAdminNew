import { TongPlaceSchema } from './schemas/tongPlace.schema';
import { initMongooseModel } from '../../mongo-database/mongodb.module';

export const tongPlacesModelProvider = {
  provide: TongPlaceSchema.getModelInjectName(),
  useFactory: () => initMongooseModel(TongPlaceSchema),
};
