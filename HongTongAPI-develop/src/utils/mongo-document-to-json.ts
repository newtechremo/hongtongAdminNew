export const MongoDocumentToJson = (document: any) => {
  return document.toJSON ? document.toJSON() : document;
};
