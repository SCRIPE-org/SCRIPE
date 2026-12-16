# واجهة AstraFlow CLI

ثبّت أداة AstraFlow.Cli واستدعِها وأتمتها عبر scripe astraflow: الفحص والتحقق والتقارير والمقارنة والرسم البياني والمسح وخطوط الأساس وبوابة المقارنة في CI وحزمة التصدير والتشخيص.

تأتي AstraFlow بأداة dotnet اسمها AstraFlow.Cli (الأمر astraflow، الإصدار 2.3.0) تفحص الشيفرة بشكل ساكن بحثاً عن معالجات AstraFlow والإشعارات وقواعد التعيين والإسقاطات. تغلّفها SCRIPE في الأمر scripe astraflow ليبقى إصدار الأداة مثبّتاً مع الواجهة الخلفية، وتعمل كل الأوامر افتراضياً على SCRIPE-Backend، ويمكن حفظ النتائج ومقارنتها وتصديرها.

هناك ثلاث عائلات من الأوامر: دورة الحياة (install وupdate وuninstall وstatus وversions)، والتمرير المباشر (inspect وvalidate وreport وdiff وgraph وscan وrun)، وسير عمل SCRIPE (baseline وbaselines وcompare وexport وdoctor). كما يتوفر كل ذلك بصرياً في SCRIPE Studio ضمن صفحة AstraFlow.

## خريطة الأوامر

| الأمر | النوع | الغرض |
| --- | --- | --- |
| scripe astraflow install | دورة الحياة | يثبّت AstraFlow.Cli كأداة dotnet عامة. بدون --tool-version يثبّت الإصدار المحدد في SCRIPE-Backend/Directory.Packages.props. |
| scripe astraflow update | دورة الحياة | يحدّث AstraFlow.Cli إلى الإصدار المثبّت أو إلى الإصدار المحدد بـ --tool-version. |
| scripe astraflow uninstall | دورة الحياة | يزيل أداة dotnet الخاصة بـ AstraFlow.Cli. |
| scripe astraflow status | دورة الحياة | يعرض إصدار AstraFlow CLI المثبّت بجانب الإصدار المحدد في المشروع. |
| scripe astraflow versions | دورة الحياة | يسرد إصدارات عائلة حزم AstraFlow المثبّتة. |
| scripe astraflow inspect | تمرير مباشر | يفحص المعالجات والإشعارات والتعيينات والإسقاطات. مرّر نوعاً من الأنواع الأربعة و/أو مساراً؛ وبدون نوع تُعرض كل الأقسام. |
| scripe astraflow validate | تمرير مباشر | يتحقق من تسجيلات AstraFlow وخطط التعيين. رمز الخروج 1 فقط عندما لا يوجد المسار أو يكون هدف .json غير صالح. |
| scripe astraflow report | تمرير مباشر | يولّد تقرير AstraFlow الكامل: المعالجات والإشعارات والتعيينات والإسقاطات والنتائج. |
| scripe astraflow diff | تمرير مباشر | يقارن تقريرَي JSON عبر مجموعات section:id ويسرد ما أُضيف وما أُزيل. |
| scripe astraflow graph | تمرير مباشر | يصدّر رسم المعالجات والتعيينات البياني بصيغة Mermaid (افتراضياً) أو DOT. |
| scripe astraflow scan | تمرير مباشر | يمسح ملفات .cs و.csproj بحثاً عن استخدام MediatR وAutoMapper القابل للترحيل إلى AstraFlow. |
| scripe astraflow run | تمرير مباشر | يشغّل أي أمر خام من AstraFlow CLI. كل ما بعد -- يُمرَّر إلى astraflow دون تغيير. |
| scripe astraflow baseline | سير عمل | ينفّذ تقرير JSON ويحفظه كخط أساس مسمّى في .scripe/astraflow/baselines/<name>.json. |
| scripe astraflow baselines | سير عمل | يسرد خطوط الأساس المحفوظة. |
| scripe astraflow compare | سير عمل | ينتج تقريراً جديداً ويقارنه بخط أساس محفوظ. مع --fail-on-change يصبح بوابة CI تخرج برمز 1 عند إضافة أو إزالة أي عنصر. |
| scripe astraflow export | سير عمل | يكتب كل صيغ التقرير (json وmd وsarif وtxt) وصيغتَي الرسم (mmd وdot) وscan.json وvalidate.json في مجلد واحد، افتراضياً reports/astraflow/<timestamp>. |
| scripe astraflow doctor | سير عمل | يفحص حزمة .NET SDK، وما إذا كانت الأداة مثبّتة ومتزامنة، وتطابق إصدارات عائلة الحزم، وإدارة الحزم المركزية دون إصدارات مكتوبة يدوياً، وعزل المولّدات (PrivateAssets=all)، ومراجع MediatR/AutoMapper القديمة. |

## أوامر دورة الحياة

### scripe astraflow install

يثبّت AstraFlow.Cli كأداة dotnet عامة. بدون --tool-version يثبّت الإصدار المحدد في SCRIPE-Backend/Directory.Packages.props.

<!-- Syntax & Example -->
```bash
$ scripe astraflow install [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow install --dry-run
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | يثبّت أو يحدّث إلى هذا الإصدار بالضبط بدلاً من المثبّت. |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

### scripe astraflow update

يحدّث AstraFlow.Cli إلى الإصدار المثبّت أو إلى الإصدار المحدد بـ --tool-version.

<!-- Syntax & Example -->
```bash
$ scripe astraflow update [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow update --tool-version 2.4.7
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | يثبّت أو يحدّث إلى هذا الإصدار بالضبط بدلاً من المثبّت. |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

### scripe astraflow uninstall

يزيل أداة dotnet الخاصة بـ AstraFlow.Cli.

<!-- Syntax & Example -->
```bash
$ scripe astraflow uninstall [--dry-run]

# Example:
$ scripe astraflow uninstall --dry-run
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

### scripe astraflow status

يعرض إصدار AstraFlow CLI المثبّت بجانب الإصدار المحدد في المشروع.

<!-- Syntax & Example -->
```bash
$ scripe astraflow status [--json]

# Example:
$ scripe astraflow status --json
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| --json | boolean | false | يُخرج JSON قابلاً للقراءة آلياً. |

### scripe astraflow versions

يسرد إصدارات عائلة حزم AstraFlow المثبّتة.

<!-- Syntax & Example -->
```bash
$ scripe astraflow versions [--json]

# Example:
$ scripe astraflow versions --json
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| --json | boolean | false | يُخرج JSON قابلاً للقراءة آلياً. |

## أوامر التحليل (تمرير مباشر)

### scripe astraflow inspect

يفحص المعالجات والإشعارات والتعيينات والإسقاطات. مرّر نوعاً من الأنواع الأربعة و/أو مساراً؛ وبدون نوع تُعرض كل الأقسام.

<!-- Syntax & Example -->
```bash
$ scripe astraflow inspect [handlers|notifications|mappings|projections] [path] [--detail] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow inspect handlers --detail -o markdown --out handlers.md
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| [target...] | string | SCRIPE-Backend | handlers أو notifications أو mappings أو projections، ويليها مسار اختيارياً. |
| --detail | boolean | false | يضمّن صفوفاً تفصيلية في مخرجات الفحص. |
| -o, --output <fmt> | enum | json | صيغة المخرجات: json أو markdown أو sarif أو text. الافتراضي في AstraFlow: json. |
| --out <file> | path | - | يحفظ المخرجات في هذا الملف. |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

### scripe astraflow validate

يتحقق من تسجيلات AstraFlow وخطط التعيين. رمز الخروج 1 فقط عندما لا يوجد المسار أو يكون هدف .json غير صالح.

<!-- Syntax & Example -->
```bash
$ scripe astraflow validate [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow validate -o sarif --out validate.sarif
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | المجلد أو الملف المراد تحليله. الافتراضي: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | صيغة المخرجات: json أو markdown أو sarif أو text. الافتراضي في AstraFlow: json. |
| --out <file> | path | - | يحفظ المخرجات في هذا الملف. |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

### scripe astraflow report

يولّد تقرير AstraFlow الكامل: المعالجات والإشعارات والتعيينات والإسقاطات والنتائج.

<!-- Syntax & Example -->
```bash
$ scripe astraflow report [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow report -o json --out report.json
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | المجلد أو الملف المراد تحليله. الافتراضي: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | صيغة المخرجات: json أو markdown أو sarif أو text. الافتراضي في AstraFlow: json. |
| --out <file> | path | - | يحفظ المخرجات في هذا الملف. |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

### scripe astraflow diff

يقارن تقريرَي JSON عبر مجموعات section:id ويسرد ما أُضيف وما أُزيل.

<!-- Syntax & Example -->
```bash
$ scripe astraflow diff <before.json> <after.json> [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow diff before.json after.json -o markdown
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| <before> | path | - | تقرير JSON الأقدم (مطلوب). |
| <after> | path | - | تقرير JSON الأحدث (مطلوب). |
| -o, --output <fmt> | enum | json | صيغة المخرجات: json أو markdown أو text. الافتراضي في AstraFlow: json. |
| --out <file> | path | - | يحفظ المخرجات في هذا الملف. |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

### scripe astraflow graph

يصدّر رسم المعالجات والتعيينات البياني بصيغة Mermaid (افتراضياً) أو DOT.

<!-- Syntax & Example -->
```bash
$ scripe astraflow graph [path] [--format mermaid|dot] [--direction TB|LR] [--cluster] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow graph --format mermaid --direction LR --cluster --out graph.mmd
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | المجلد أو الملف المراد تحليله. الافتراضي: SCRIPE-Backend. |
| --format <fmt> | enum | mermaid | صيغة الرسم: mermaid أو dot. الافتراضي في AstraFlow: mermaid. |
| --direction <dir> | enum | - | اتجاه التخطيط: TB (من الأعلى للأسفل) أو LR (من اليسار لليمين). |
| --cluster | boolean | false | يجمّع عقد الرسم في مجموعات حسب الوحدة. |
| --out <file> | path | - | يحفظ المخرجات في هذا الملف. |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

### scripe astraflow scan

يمسح ملفات .cs و.csproj بحثاً عن استخدام MediatR وAutoMapper القابل للترحيل إلى AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe astraflow scan [path] [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow scan -o markdown --out migration-candidates.md
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | المجلد أو الملف المراد تحليله. الافتراضي: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | صيغة المخرجات: json أو markdown أو text. الافتراضي في AstraFlow: json. |
| --out <file> | path | - | يحفظ المخرجات في هذا الملف. |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

### scripe astraflow run

يشغّل أي أمر خام من AstraFlow CLI. كل ما بعد -- يُمرَّر إلى astraflow دون تغيير.

<!-- Syntax & Example -->
```bash
$ scripe astraflow run [--dry-run] -- <raw astraflow args>

# Example:
$ scripe astraflow run -- inspect handlers .\SCRIPE-Backend\src --detail
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| <args...> | string[] | - | وسائط خام تُمرَّر إلى astraflow (مطلوبة، بعد --). |
| --dry-run | boolean | false | يطبع الأمر الأساسي بدلاً من تنفيذه. |

## أوامر سير عمل SCRIPE

### scripe astraflow baseline

ينفّذ تقرير JSON ويحفظه كخط أساس مسمّى في .scripe/astraflow/baselines/<name>.json.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baseline [name] [path] [--json]

# Example:
$ scripe astraflow baseline before-refactor
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| [name] | string | baseline | اسم خط الأساس. أحرف وأرقام ونقطة وشرطة وشرطة سفلية (حتى 64). الافتراضي: baseline. |
| [path] | path | SCRIPE-Backend | المجلد أو الملف المراد تحليله. الافتراضي: SCRIPE-Backend. |
| --json | boolean | false | يُخرج JSON قابلاً للقراءة آلياً. |

### scripe astraflow baselines

يسرد خطوط الأساس المحفوظة.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baselines [--json]

# Example:
$ scripe astraflow baselines --json
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| --json | boolean | false | يُخرج JSON قابلاً للقراءة آلياً. |

### scripe astraflow compare

ينتج تقريراً جديداً ويقارنه بخط أساس محفوظ. مع --fail-on-change يصبح بوابة CI تخرج برمز 1 عند إضافة أو إزالة أي عنصر.

<!-- Syntax & Example -->
```bash
$ scripe astraflow compare [name] [path] [-o json|markdown|text] [--fail-on-change] [--json]

# Example:
$ scripe astraflow compare before-refactor --fail-on-change
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| [name] | string | baseline | اسم خط الأساس. أحرف وأرقام ونقطة وشرطة وشرطة سفلية (حتى 64). الافتراضي: baseline. |
| [path] | path | SCRIPE-Backend | المجلد أو الملف المراد تحليله. الافتراضي: SCRIPE-Backend. |
| -o, --output <fmt> | enum | summary | صيغة المخرجات: json أو markdown أو text. بدونها تُطبع خلاصة. |
| --fail-on-change | boolean | false | يخرج برمز 1 عند إضافة أو إزالة أي عنصر مقارنةً بخط الأساس (بوابة CI). |
| --json | boolean | false | يُخرج JSON قابلاً للقراءة آلياً. |

### scripe astraflow export

يكتب كل صيغ التقرير (json وmd وsarif وtxt) وصيغتَي الرسم (mmd وdot) وscan.json وvalidate.json في مجلد واحد، افتراضياً reports/astraflow/<timestamp>.

<!-- Syntax & Example -->
```bash
$ scripe astraflow export [path] [--out <dir>] [--json]

# Example:
$ scripe astraflow export --out reports/astraflow/release-2026-11
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| [path] | path | SCRIPE-Backend | المجلد أو الملف المراد تحليله. الافتراضي: SCRIPE-Backend. |
| --out <dir> | path | reports/astraflow/<timestamp> | مجلد المخرجات. الافتراضي: reports/astraflow/<timestamp>. |
| --json | boolean | false | يُخرج JSON قابلاً للقراءة آلياً. |

### scripe astraflow doctor

يفحص حزمة .NET SDK، وما إذا كانت الأداة مثبّتة ومتزامنة، وتطابق إصدارات عائلة الحزم، وإدارة الحزم المركزية دون إصدارات مكتوبة يدوياً، وعزل المولّدات (PrivateAssets=all)، ومراجع MediatR/AutoMapper القديمة.

<!-- Syntax & Example -->
```bash
$ scripe astraflow doctor [--json]

# Example:
$ scripe astraflow doctor --json
```

| المعامل / الخيار | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| --json | boolean | false | يُخرج JSON قابلاً للقراءة آلياً. |

## سير العمل الموصى به

ثبّت مرة واحدة، واحفظ خط أساس قبل إعادة الهيكلة، ثم غيّر الشيفرة، وقارن لترى بالضبط أي معالجات أو إشعارات أو تعيينات أو إسقاطات أُضيفت أو أُزيلت، ثم صدّر حزمة الأدلة الكاملة.

```mermaid
graph LR
    install(["install"])
    baseline(["baseline"])
    change{{"تغيير الشيفرة"}}
    compare(["compare"])
    export(["export"])
    install -->|"الإصدار المثبّت"| baseline
    baseline -->|"حُفظت اللقطة"| change
    change -->|"مضاف / محذوف"| compare
    compare -->|"حزمة الأدلة"| export
```

<!-- Workflow -->
```bash
$ scripe astraflow install
$ scripe astraflow baseline before-refactor
# ... change code ...
$ scripe astraflow compare before-refactor
$ scripe astraflow export
```

## رموز الخروج

| رمز الخروج | متى |
| --- | --- |
| 0 | نجاح. |
| 1 | أي أمر تمرير مباشر: يُنقل رمز خروج astraflow كما هو. |
| 1 | validate: فقط عندما لا يوجد المسار أو يكون هدف .json غير صالح. |
| 1 | compare --fail-on-change: التقرير يختلف عن خط الأساس. وكذلك عند اسم خط أساس غير صالح أو ملف غير موجود. |
| 1 | export: فشل إدخال تصدير واحد على الأقل. |
| 1 | doctor: فشل فحص واحد على الأقل. التحذيرات لا تغيّر رمز الخروج. |
| 1 | baseline / compare: اسم خط أساس غير صالح أو فشل التقرير الأساسي. |

## بنية تقرير JSON

لكل تقرير JSON من AstraFlow CLI البنية نفسها، وعليها تعتمد baseline وcompare وعرض النتائج في Studio. معرّفات العناصر هي ما يقارنه diff كمجموعات <section>:<id>.

<!-- Report shape -->
```json
{
  "command": "report",
  "timestamp": "<ISO-8601>",
  "path": "<analyzed path>",
  "status": "<status>",
  "sections": [
    { "name": "<section>", "items": [ { "id": "File.cs:42:request-handler", "type": "<type>", "source": "<file>", "detail": "<detail>" } ] }
  ],
  "findings": [
    { "code": "<code>", "severity": "<severity>", "subject": "<subject>", "message": "<message>" }
  ]
}
```

## وصفات CI

بوابتان شائعتان: إفشال خط الإنتاج عندما يتغير سطح المعالجات بشكل غير متوقع، ونشر SARIF لتظهر النتائج في فحص الشيفرة.

#### Compare gate

<!-- .github/workflows/astraflow.yml -->
```yaml
- name: Install AstraFlow CLI
  run: scripe astraflow install
- name: Fail when handlers / mappings changed
  run: scripe astraflow compare main-baseline --fail-on-change
```

#### SARIF upload

<!-- .github/workflows/astraflow-sarif.yml -->
```yaml
- name: Generate SARIF
  run: scripe astraflow validate -o sarif --out astraflow.sarif
- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: astraflow.sarif
```

#### Evidence bundle

<!-- .github/workflows/astraflow-export.yml -->
```yaml
- name: Export AstraFlow evidence
  run: scripe astraflow export --out reports/astraflow/ci
- uses: actions/upload-artifact@v4
  with:
    name: astraflow-evidence
    path: reports/astraflow/ci
```

> [!NOTE]
> **وصفات CI**
> 
> يوجد ملف خط الأساس في .scripe/astraflow/baselines/. أودِعه في المستودع (أو استعده كأثر CI) ليجد compare ما يقارن به.

## جرّبها

**جلسة AstraFlow CLI**

#### Status

```bash
$ scripe astraflow status --json
# يقارن الأداة المثبّتة بالإصدار المحدد في SCRIPE-Backend/Directory.Packages.props.
# يطبع --json البيانات نفسها للسكربتات.
```

#### Report

```bash
$ scripe astraflow report --out report.json
# قيس على SCRIPE-Backend/src (حوالي 6 ثوانٍ):
#   952 معالجاً، 5 إشعارات، 6 تعيينات، 3 إسقاطات
# المخرجات JSON ما لم يُحدَّد -o؛ ويحفظها --out في ملف.
```

#### Compare

```bash
$ scripe astraflow compare before-refactor --fail-on-change
# 1) ينتج تقريراً الآن. 2) يقارنه بـ .scripe/astraflow/baselines/before-refactor.json.
# مع --fail-on-change يكون رمز الخروج 1 عند إضافة أو إزالة أي عنصر.
# تتضمن معرّفات العناصر أرقام الأسطر، لذا فإدراج سطر فوق معالج يظهر كإزالة + إضافة.
```

#### Doctor

```bash
$ scripe astraflow doctor
# في هذا المستودع تنجح كل الفحوص عدا تحذير واحد:
#   WARN  1 file(s) still reference MediatR or AutoMapper
# الفحوص: .NET SDK، الأداة مثبّتة ومتزامنة، تطابق عائلة الحزم،
# إدارة الحزم المركزية، عزل المولّدات، مراجع MediatR/AutoMapper القديمة.
```

#### Scan

```bash
$ scripe astraflow scan -o markdown
# يجد استخدام MediatR / AutoMapper في ملفات .cs و.csproj.
# قيس على SCRIPE-Backend/src: حوالي 25 ثانية، مرشح ترحيل واحد.
```

## تنبيهات واستكشاف الأخطاء

> [!WARNING]
> **معرّفات العناصر تتضمن أرقام الأسطر**
> 
> تبدو المعرّفات مثل File.cs:42:request-handler. إدراج أو حذف سطر فوق معالج يغيّر معرّفه، فيعرضه diff وcompare كمُزال ومُضاف رغم أن المعالج لم يتغير. اعتبر أزواج الإضافة/الإزالة الصغيرة في الملف نفسه ضوضاء، وحدّث خط الأساس بعد التعديلات الكبيرة.

> [!WARNING]
> **الفحص نصي وليس تحليلاً دلالياً عبر Roslyn**
> 
> يبحث AstraFlow CLI عن الرموز IRequestHandler< وIStreamRequestHandler< وINotificationHandler< وIObjectMappingRule وIProjection<. ولا يجري تحليلاً دلالياً: المعالجات المسجلة ديناميكياً أو الشيفرة المولّدة أو الرموز داخل التعليقات والنصوص لا تُفهم على حقيقتها.

> [!NOTE]
> **دلالة رمز خروج validate**
> 
> يخرج validate برمز 1 فقط عندما يكون المسار الهدف مفقوداً أو يكون هدف .json غير صالح. نتائج التقرير لا تغيّر رمز الخروج، لذا اقرأ مصفوفة findings (أو استخدم SARIF) بدلاً من الاعتماد على رمز الخروج لضبط الجودة.

> [!NOTE]
> **عمليات مسح طويلة على الواجهة الخلفية الكاملة**
> 
> على SCRIPE-Backend/src يستغرق التقرير حوالي 6 ثوانٍ، والرسم البياني حوالي 4 ثوانٍ (972 سطراً)، والمسح حوالي 25 ثانية. ضيّق المسار إلى مجلد وحدة أثناء التطوير، وفضّل export أو report في CI على تكرار scan.

> [!NOTE]
> **المسارات الافتراضية مختلفة**
> 
> تعمل أوامر scripe astraflow افتراضياً على SCRIPE-Backend، بينما تعمل أداة astraflow الخام (و scripe astraflow run) افتراضياً على المجلد الحالي. مرّر مساراً صريحاً عند استدعاء run من مجلد عمل مختلف.

> [!TIP]
> **عاين قبل التنفيذ**
> 
> تقبل أوامر دورة الحياة والتمرير المباشر الخيار --dry-run وتطبع الأمر الأساسي بالضبط. استخدمه لنسخ السطر إلى السكربتات أو للتحقق من الإصدار الذي سيستخدمه install أو update.

---

## See Also

- [AstraFlow](../../technical-docs/24-dev-tools/dt-studio/dt-studio-astraflow)
- [توثيق Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [توثيق Quality Check](../../technical-docs/24-dev-tools/dt-cli/dt-cli-quality)

