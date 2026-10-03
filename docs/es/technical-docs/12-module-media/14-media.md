# Media Module

Raw binary file storage - chunked upload, download sessions, temporary access grants, storage quota enforcement.

The Media module owns raw binary file storage. It provides chunked upload, temporary download links (MediaAccessGrant), folder organization, and storage quota checks via IFeatureChecker.

## Chunked Upload

Large files are uploaded in chunks via StartUploadSessionCommand followed by UploadChunkCommand calls. On final chunk, the file is assembled and hash-verified.

## Temporary Access Grants

MediaAccessGrant generates time-limited download URLs. DownloadsController validates the grant token and streams the file.

## Storage Quotas

Upload requests check the tenant's Media.StorageQuotaGb feature gate in Entitlements via IFeatureChecker.

## Permissions

media.files.view/upload/delete | media.folders.create/update/delete | media.access.grant | media.admin | media.export

---

## See Also

- [Almacenamiento de Archivos (Storage)](../../technical-docs/12-module-media)
- [Integrations Module](../../technical-docs/14-module-integrations)
- [modules/media](../../modules/media)

