# Medienmodul

Binäre Dateispeicherung — segmentierter Upload, Download-Sitzungen, temporäre Zugriffsgewährungen, Speicherkontingent-Durchsetzung.

Das Medienmodul besitzt die binäre Dateispeicherung und bietet segmentierten Upload für große Dateien und temporäre Download-Links (MediaAccessGrant).

## Segmentierter Upload

Große Dateien werden in Segmenten über StartUploadSessionCommand (erstellt MediaUploadSession) gefolgt von UploadChunkCommand-Aufrufen hochgeladen.

## Temporäre Zugriffsgewährungen

MediaAccessGrant erzeugt zeitbegrenzte Download-URLs ohne Offenlegung der Speicher-Anmeldeinformationen.

## Speicherkontingente

Upload-Anfragen prüfen das Media.StorageQuotaGb-Feature-Gate des Mandanten in Entitlements über IFeatureChecker.

## Berechtigungen

media.files.view/upload/delete | media.folders.create/update/delete | media.access.grant | media.admin | media.export

---

## See Also

- [Dateispeicher (File Storage)](../../technical-docs/12-module-media)
- [Integrationsmodul](../../technical-docs/14-module-integrations)
- [modules/media](../../modules/media)

