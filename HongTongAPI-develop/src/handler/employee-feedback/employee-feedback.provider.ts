import {
  DATA_SOURCE,
  EMPLOYEE_FEED_BACK_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { EmployeeFeedback } from './entities/employee-feedback.entity';

export const employeeFeedbackProvider = [
  {
    provide: EMPLOYEE_FEED_BACK_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(EmployeeFeedback),
    inject: [DATA_SOURCE],
  },
];
