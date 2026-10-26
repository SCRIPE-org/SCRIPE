# توثيق Quality Tests

مرجع معماري ودليل تشغيلي شامل لـ qualityTests ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ qualityTests، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Run All Tests

```bash
$ scripe test --coverage
محرك SCRIPE: تم التنفيذ بنجاح لـ [TestAll]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### xUnit + Moq Backend

```bash
$ scripe test backend --verbose
محرك SCRIPE: تم التنفيذ بنجاح لـ [TestBe]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Playwright UI Mode

```bash
$ scripe e2e --ui
محرك SCRIPE: تم التنفيذ بنجاح لـ [E2e]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Storybook Catalog

```bash
$ scripe storybook --build
محرك SCRIPE: تم التنفيذ بنجاح لـ [Sb]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Quality Tests

### أمر Test

تنفيذ الأمر المؤسسي Test مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe test [target] [options]

# Real-world usage:
$ scripe test backend --coverage
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | e2e | all | Test runner target |
| --coverage | boolean | false | Generate code coverage report with threshold enforcement |
| --watch | boolean | false | Watch mode: re-execute affected test files on code change |
| --verbose | boolean | false | Display full test case names and duration breakdown |

### أمر E2e

تنفيذ الأمر المؤسسي E2e مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe e2e [suite] [options]

# Real-world usage:
$ scripe e2e --headed --debug
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [suite] | string (filepath) | - | Specific Playwright test spec to execute |
| --headed | boolean | false | Launch visible Chromium/WebKit/Firefox browser instances |
| --ui | boolean | false | Open interactive Playwright UI trace inspector |
| --debug | boolean | false | Pause at every step for manual debugging |
| --update-snapshots | boolean | false | Update visual regression baseline PNGs |

### أمر Storybook

تنفيذ الأمر المؤسسي Storybook مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe storybook [--build] [--port <port>]

# Real-world usage:
$ scripe storybook --port 6006
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --build | boolean | false | Compile static Storybook HTML catalog into dist/storybook |
| --port <port> | integer | 6006 | Custom HTTP listening port for Storybook dev server |

> [!NOTE]
> **توثيق Quality Tests**
> 
> مرجع معماري ودليل تشغيلي شامل لـ qualityTests ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

