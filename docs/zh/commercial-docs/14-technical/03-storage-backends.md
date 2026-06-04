# 抽象的存储基础架构

抽象的、超大规模的二进制存储阵列，无缝支持本地磁盘、AWS S3、Azure Blob 和 MinIO 存储后端。

企业应用程序会生成数 TB 的二进制数据。SCRIPE 完全抽象了物理存储位置。您可以在孵化期间使用本地磁盘，在生产环境中通过一行配置字符串即可迁移到全球性的 AWS S3 存储桶，而无需重写任何一个模块。

## 支持的存储后端

该平台根据环境变量，通过依赖注入 (DI) 动态注入适当的存储提供商。

| Backend | Best For | Scalability | Cost |
| --- | --- | --- | --- |
| Local Disk | Development, small deployments | Limited to server disk | Free |
| Azure Blob Storage | Azure cloud deployments | Virtually unlimited | Pay per GB |
| AWS S3 | AWS cloud deployments | Virtually unlimited | Pay per GB |
| MinIO | On-premise, S3-compatible | Cluster scalable | Free (open-source) |
| Google Cloud Storage | GCP deployments | Virtually unlimited | Pay per GB |

## 存储子系统功能

### shield 加密级的路径隔离

文件根据 `[TenantId]` 进行物理隔离存储，确保大规模的数据安全性。

### zap 即时 (On-The-Fly) 图像优化

自动压缩、调整大小并将上传的图片转换为现代的 WebP 格式。

### server 分块上传 (Multi-Part Uploads)

可靠地传输 GB 级别的大文件，而不会导致 API 节点崩溃或耗尽内存。

### building 提供商不可知论

通过严格标准化的接口抽象，实现不同存储范式之间的无缝切换。

## 安全文件传输

| Feature | Capability | Notes |
| --- | --- | --- |
| Max file size | Configurable (default 50 MB) | Chunked upload for large files |
| Allowed types | Whitelist-based | Configurable per tenant |
| Virus scanning | ClamAV integration | Optional, scans on upload |
| Image processing | Auto-resize, thumbnails, WebP | On-the-fly transformation |
| CDN support | Integration ready | Cache headers, signed URLs |
| Retention policy | Auto-cleanup via background job | Configurable per file type |

## 动态提供商配置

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

## 绝对的供应商独立性

`IStorageService` 接口将您的业务逻辑与云服务提供商绝对解耦。更换供应商完全是一项基础架构的配置操作，使您完全免受供应商锁定的影响。

### Step 1: 1. 本地开发

使用本地文件系统以惊人的速度进行开发。

### Step 2: 2. 准生产基础设施

使用开源的 MinIO 容器无缝部署到准生产环境 (Staging)。

### Step 3: 3. 无限的生产规模

在生产环境中使用 AWS S3 或 Azure Blob Storage 进行无限扩展。

---

## See Also

- [数据库平台无关性](../../commercial-docs/14-technical)
- [防御性弹性架构](../../commercial-docs/14-technical)

