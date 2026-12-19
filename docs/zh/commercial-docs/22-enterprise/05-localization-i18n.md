# 全球企业国际化 (i18n)

通过深度集成的 7 种语言支持和完美无瑕的从右到左 (RTL) 矩阵渲染，实现不妥协的全球覆盖。

全球企业软件必须讲其用户的语言。SCRIPE 提供无与伦比的国际化基础设施，它不仅替换文本字符串——它还从根本上重塑整个应用程序架构，以支持真正的语义本地化。

## 立即实现全球覆盖

| Language | Code | Direction | Font | Status |
| --- | --- | --- | --- | --- |
| English | en | LTR | Inter / System | Production |
| Arabic | ar | RTL | Noto Sans Arabic | Production |
| French | fr | LTR | Inter / System | Supported |
| German | de | LTR | Inter / System | Supported |
| Spanish | es | LTR | Inter / System | Supported |
| Chinese | zh | LTR | Noto Sans SC | Supported |
| Japanese | ja | LTR | Noto Sans JP | Supported |

## 完美无瑕的 RTL 架构矩阵

我们不只是简单地镜像 CSS。阿拉伯语和希伯来语界面经过了结构性的重新架构。我们的原子设计系统智能地反转边距 (margins)、内边距 (paddings)、矢量图标和布局层次结构，以提供让用户愉悦的真正原生 RTL 体验。

| SCRIPE 标准 | 竞争对手的拼凑方案 |
| --- | --- |
| ✅ Full RTL layout system built from day 1 | ❌ RTL added as CSS overrides after launch |
| ✅ CSS logical properties (margin-inline-start) | ❌ Physical properties (margin-left) cause bugs |
| ✅ Auto-flipping icons and navigation | ❌ Icons and navigation break in RTL |
| ✅ RTL-aware form layouts and validation | ❌ Form layouts misaligned in RTL mode |
| ✅ Bilingual data tables with proper alignment | ❌ Tables render incorrectly for Arabic text |
| ✅ Dynamic font loading per language | ❌ Single font for all languages |

## 动态双语渲染

不要构建两个独立的应用程序。SCRIPE 的双语渲染引擎完全基于经过身份验证的用户的有效区域设置状态，即可瞬间交换复杂的 UI 布局、排版系统和数据格式。

<!-- Bilingual Entity Pattern -->
```csharp
public class Department : AuditableEntity
{
    public string NameEn { get; set; }   // "Human Resources"
    public string NameAr { get; set; }   // "الموارد البشرية"
    
    // Auto-resolve based on current language context
    public string GetLocalizedName(string lang) =>
        lang == "ar" ? NameAr : NameEn;
}
```

## 深度的后端本地化

本地化引擎深入到后端深处。异常消息、验证错误和审计日志在到达 API 表面之前，就会通过专用的 .NET 字符串本地化器进行动态翻译。

### globe 上下文感知的模板

电子邮件和 PDF 导出自动以目标接收者的特定语言和方向布局进行渲染。

### zap 实时翻译预览

开发人员可以在本地开发期间使用热模块替换 (HMR) 立即并排可视化 LTR 和 RTL 布局。

## 零延迟 UI 翻译

Vite + TanStack Router 前端利用高度优化、上下文驱动的翻译 Provider。它动态加载高度分隔的 JSON 字典，确保零延迟的语言切换，而不会造成巨大的代码包体积损失。

<!-- Frontend Language Context Usage -->
```typescript
// Any component can access localization
const { t, language, direction, setLanguage } = Language();

return (
  <div dir={direction}>
    <h1>{t('dashboard.title')}</h1>
    <p>{t('dashboard.welcome', { name: user.name })}</p>
    <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>
      {language === 'ar' ? 'English' : 'العربية'}
    </button>
  </div>
);
```

---

## See Also

- [实时响应能力](../../commercial-docs/22-enterprise)
- [动态消息模板](../../commercial-docs/22-enterprise)

