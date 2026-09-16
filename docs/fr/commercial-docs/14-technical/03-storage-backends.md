# Infrastructure de Stockage Abstraite

Matrices de stockage binaire abstraites et hyper-évolutives prenant en charge de manière transparente les backends Disque Local, AWS S3, Azure Blob et MinIO.

Les applications d'entreprise génèrent des téraoctets de données binaires. SCRIPE abstrait entièrement l'emplacement de stockage physique. Vous pouvez commencer sur un disque local pendant l'incubation et migrer vers des buckets mondiaux AWS S3 en production via une seule chaîne de configuration, sans réécrire un seul module.

## Backends de Stockage Pris en Charge

La plateforme injecte dynamiquement le fournisseur de stockage approprié via l'Injection de Dépendances en fonction des variables d'environnement.

| Backend | Best For | Scalability | Cost |
| --- | --- | --- | --- |
| Local Disk | Development, small deployments | Limited to server disk | Free |
| Azure Blob Storage | Azure cloud deployments | Virtually unlimited | Pay per GB |
| AWS S3 | AWS cloud deployments | Virtually unlimited | Pay per GB |
| MinIO | On-premise, S3-compatible | Cluster scalable | Free (open-source) |
| Google Cloud Storage | GCP deployments | Virtually unlimited | Pay per GB |

## Fonctionnalités du Sous-Système de Stockage

### shield Isolation Cryptographique des Chemins

Les fichiers sont physiquement regroupés (bucketed) par `[TenantId]`, garantissant une sécurité massive des données.

### zap Optimisation d'Image à la Volée (On-The-Fly)

Compressez, redimensionnez et convertissez automatiquement les images téléchargées vers les formats modernes WebP.

### server Téléchargements Multi-Parties

Diffusez de manière fiable des fichiers massifs à l'échelle du gigaoctet sans planter les nœuds d'API ni épuiser la mémoire.

### building Agnosticisme des Fournisseurs

Basculez les paradigmes de stockage de manière transparente via des abstractions d'interfaces strictement standardisées.

## Transmission Sécurisée des Fichiers

| Feature | Capability | Notes |
| --- | --- | --- |
| Max file size | Configurable (default 50 MB) | Chunked upload for large files |
| Allowed types | Whitelist-based | Configurable per tenant |
| Virus scanning | ClamAV integration | Optional, scans on upload |
| Image processing | Auto-resize, thumbnails, WebP | On-the-fly transformation |
| CDN support | Integration ready | Cache headers, signed URLs |
| Retention policy | Auto-cleanup via background job | Configurable per file type |

## Configuration Dynamique des Fournisseurs

<!-- Storage Backend Configuration -->
```json
{
  "StorageSettings": {
    "Provider": "azure",
    "MaxFileSizeMB": 50,
    "AllowedExtensions": [".pdf", ".docx", ".png", ".jpg", ".xlsx"],
    "Azure": {
      "ConnectionString": "DefaultEndpointsProtocol=https;...",
      "ContainerName": "scripe-files"
    },
    "S3": {
      "AccessKey": "...",
      "SecretKey": "...",
      "BucketName": "scripe-files",
      "Region": "us-east-1"
    }
  }
}
```

## Indépendance Absolue Vis-à-Vis des Fournisseurs

L'interface `IStorageService` dissocie absolument votre logique métier du fournisseur de cloud. Changer de fournisseur est strictement une opération de configuration d'infrastructure, vous isolant complètement du verrouillage propriétaire (vendor lock-in).

### Step 1: 1. Développement Local

Développez à une vitesse fulgurante en utilisant le système de fichiers local.

### Step 2: 2. Infrastructure de Préproduction

Déployez de manière transparente sur l'environnement de préproduction (staging) à l'aide de conteneurs MinIO open-source.

### Step 3: 3. Échelle de Production Infinie

Évoluez à l'infini en production en utilisant AWS S3 ou Azure Blob Storage.

---

## See Also

- [Agnosticisme de Base de Données](../../commercial-docs/14-technical)
- [Architecture de Résilience Défensive](../../commercial-docs/14-technical)

