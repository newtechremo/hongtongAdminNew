import { FilterQuery } from 'mongoose';
import { EscapeTargetDocument } from '../schemas/escape-target.schema';
import { GetEscapeTargetUsersSpecificOrgDto } from '../dto/target-user.dto';
import { isBoolean } from 'class-validator';
import {
  CursorDirectionEnum,
  MongoCursorWithUpdatedAtDto,
} from '../../../base/pageNation';

export class EscapeTargetCursorFilterQueryGenerator {
  setOrgUUIDToFilterQuery(
    query: FilterQuery<EscapeTargetDocument>,
    params: GetEscapeTargetUsersSpecificOrgDto,
  ): FilterQuery<EscapeTargetDocument> {
    const copiedQuery = Object.assign({}, query);
    if (params.contractorUUID) {
      return Object.assign(copiedQuery, {
        contractorUUID: params.contractorUUID,
      });
    } else if (params.partnerCompanyUUID) {
      return Object.assign(copiedQuery, {
        partnerCompanyUUID: params.partnerCompanyUUID,
      });
    }
    return copiedQuery;
  }
  setIsEscapeToFilterQuery(
    query: FilterQuery<EscapeTargetDocument>,
    params: GetEscapeTargetUsersSpecificOrgDto,
  ) {
    const copiedQuery = Object.assign({}, query);
    const { isEscape } = params;
    if (!isBoolean(isEscape)) return copiedQuery;
    return Object.assign(copiedQuery, {
      isEscape,
    });
  }
  setCursorToFilterQuery(
    query: FilterQuery<EscapeTargetDocument>,
    cursor: MongoCursorWithUpdatedAtDto,
  ) {
    const copiedQuery = Object.assign({}, query);
    if (!cursor) return copiedQuery;
    switch (cursor.direction) {
      case CursorDirectionEnum.after:
        return Object.assign(
          copiedQuery,
          cursor.updatedAt
            ? {
                _id: {
                  $lt: cursor._id,
                },
                updatedAt: {
                  $lte: cursor.updatedAt,
                },
              }
            : {
                _id: {
                  $lt: cursor._id,
                },
              },
        );
      case CursorDirectionEnum.before:
      default:
        return Object.assign(
          copiedQuery,
          cursor.updatedAt
            ? {
                _id: {
                  $gt: cursor._id,
                },
                updatedAt: {
                  $gte: cursor.updatedAt,
                },
              }
            : {
                _id: {
                  $gt: cursor._id,
                },
              },
        );
    }
  }
  generateGetSpecificOrgEscapeTargetCursorFilterQuery(
    params: GetEscapeTargetUsersSpecificOrgDto,
  ): FilterQuery<EscapeTargetDocument> {
    const { cursor } = params;
    const baseFilterQuery: FilterQuery<EscapeTargetDocument> = {
      emergencySiren: params.emergencySirenId,
    };
    if (!cursor) {
      return this.setOrgUUIDToFilterQuery(
        this.setIsEscapeToFilterQuery(baseFilterQuery, params),
        params,
      );
    }
    return this.setOrgUUIDToFilterQuery(
      this.setIsEscapeToFilterQuery(
        this.setCursorToFilterQuery(baseFilterQuery, cursor),
        params,
      ),
      params,
    );
  }
}
