# وحدة الوسائط

تخزين الملفات الثنائية — رفع مجزّأ وجلسات تنزيل وتصاريح الوصول وتطبيق حصص التخزين.

تمتلك وحدة الوسائط تخزين الملفات الثنائية. توفر رفعًا مجزّأً للملفات الكبيرة وروابط تنزيل مؤقتة (MediaAccessGrant) وتنظيمًا هرميًا وفحص حصّ التخزين.

## الرفع المجزّأ

تُرفع الملفات الكبيرة على شكل أجزاء عبر StartUploadSessionCommand (ينشئ MediaUploadSession) ثم طلبات UploadChunkCommand متكررة. عند اكتمال الجزء الأخير يُجمّع الملف ويُتحقق منه.

## تصاريح الوصول المؤقتة

ينشئ MediaAccessGrant روابط تنزيل محدودة المدة دون كشف بيانات التخزين. يتحقّق DownloadsController من رمز التصريح وانتهاء صلاحيته ثم يبثّ الملف ثالًا.

## حصص التخزين

تتحقّق طلبات الرفع من حصة Media.StorageQuotaGb للمستأجر في Entitlements عبر IFeatureChecker.

## الصلاحيات

media.files.view/upload/delete | media.folders.create/update/delete | media.access.grant | media.admin | media.export

---

## See Also

- [تخزين الملفات](../../technical-docs/12-module-media)
- [وحدة التكاملات](../../technical-docs/14-module-integrations)
- [modules/media](../../modules/media)

