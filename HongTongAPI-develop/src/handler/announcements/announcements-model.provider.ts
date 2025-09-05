import { initMongooseModel } from '../../mongo-database/mongodb.module';
import { AnnouncementCommentSchema } from './schemas/announcement-comment.schema';
import { AnnouncementSchema } from './schemas/announcement.schema';
import { AnnouncementRootCommentSchema } from './schemas/announcement-root-comment.schema';
import { AnnouncementReplyCommentSchema } from './schemas/announcement-reply-comment.schema';
import { EachAgencySchema } from './schemas/announcement-each-agency.schema';
import { AnnouncementMyListSchema } from './schemas/announcement-my-list.schema';
import { DefaultFileSchema } from '../files/schemas/default-file.schema';

export const announcementsModelProvider = [
  {
    provide: AnnouncementSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(AnnouncementSchema),
  },
  {
    provide: AnnouncementCommentSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(AnnouncementCommentSchema),
  },
  {
    provide: AnnouncementRootCommentSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(AnnouncementRootCommentSchema),
  },
  {
    provide: AnnouncementReplyCommentSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(AnnouncementReplyCommentSchema),
  },
  {
    provide: EachAgencySchema.getModelInjectName(),
    useFactory: () => initMongooseModel(EachAgencySchema),
  },
  {
    provide: AnnouncementMyListSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(AnnouncementMyListSchema),
  },
  {
    provide: DefaultFileSchema.getModelInjectName(),
    useFactory: () => initMongooseModel(DefaultFileSchema),
  },
];
