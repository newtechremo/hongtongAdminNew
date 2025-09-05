export type URLMapKey = string;
export type APIClientItemBaseType = { path: string };
export type APICallComponentRelationItemType = APIClientItemBaseType & {
  app?: string;
  web?: string;
};
export type APICallRelationDescriptionItemType = APIClientItemBaseType & {
  description: string;
};
export type APIPathComponentMapItemType = Readonly<
  Record<URLMapKey, APICallComponentRelationItemType>
>;
export type APIPathWebRelationMapItemType = Readonly<
  Record<URLMapKey, APICallRelationDescriptionItemType>
>;
export type APIPathAppRelationMapItemType = Readonly<
  Record<URLMapKey, APICallRelationDescriptionItemType>
>;
export type APIAndClientMap = Record<
  URLMapKey,
  {
    path: string;
    app?: { name: string; description?: string };
    web?: { name: string; description?: string };
    description?: string;
  }
>;
