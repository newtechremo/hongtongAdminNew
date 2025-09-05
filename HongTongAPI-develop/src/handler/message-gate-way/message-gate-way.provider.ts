import { RootGateway } from './root.gateway';
import { MessageGateWayLifeCycleService } from './message-gate-way-life-cycle.service';
import { TongPlacesGateway } from './tong-places.gateway';
import { TongPlaceGateWayService } from './tong-place-gate-way.service';
import { TongPlacesApproveAttendancesGateway } from './tong-places-approve-attendances.gateway';
import { UserLocationGateWayService } from './user-location-gate-way.service';
import { EmergencySirensService } from '../emergency-sirens/emergency-sirens.service';
import { TongPlaceEmergencySirenGateWayService } from './tong-place-emergency-siren.gateway.service';

export const messageGateWayProvider = [
  MessageGateWayLifeCycleService,
  RootGateway,
  TongPlacesGateway,
  UserLocationGateWayService,
  TongPlacesApproveAttendancesGateway,
  TongPlaceGateWayService,
  EmergencySirensService,
  TongPlaceEmergencySirenGateWayService,
];
