export class ModifyRiskAssessmentError extends Error {}
export class InitializeConflictError extends ModifyRiskAssessmentError {
  message =
    'ModifyRiskAssessmentMongoDBDocumentBaseDto: model must be called once';
}
export class NotInitializedError extends ModifyRiskAssessmentError {
  message =
    'ModifyRiskAssessmentMongoDBDocumentBaseDto: getDocument must be executed after setting the model.';
}
