# 大师进阶：Studio 画布上的可视化关系建模

掌握复杂架构设计：可视化 1:1、1:N 及 N:N 关系、四向端口布线、乌鸦脚记法与软删除索引构建。

实体关系的可视化消除了认知负荷并杜绝了循环依赖缺陷。在本实战课中，您将在 SCRIPE Studio 关系画布上设计包含锦标赛、战队、比赛与计分板的多层系统。

**大师进阶：Studio 画布上的可视化关系建模**

#### Execute Primary Step

```bash
$ scripe new-feature Tournament Tournament
掌握复杂架构设计：可视化 1:1、1:N 及 N:N 关系、四向端口布线、乌鸦脚记法与软删除索引构建。
```

#### Run Quality Gate

```bash
$ scripe check --quick
掌握复杂架构设计：可视化 1:1、1:N 及 N:N 关系、四向端口布线、乌鸦脚记法与软删除索引构建。
```

## 大师进阶：Studio 画布上的可视化关系建模

### Step 1: 大师进阶：Studio 画布上的可视化关系建模

掌握复杂架构设计：可视化 1:1、1:N 及 N:N 关系、四向端口布线、乌鸦脚记法与软删除索引构建。

<!-- Step 1: Canvas Entity Creation -->
```bash
scripe new-feature Tournament Tournament -p "Title:string:required:max(100),StartDate:datetime"
```

### Step 2: 大师进阶：Studio 画布上的可视化关系建模

掌握复杂架构设计：可视化 1:1、1:N 及 N:N 关系、四向端口布线、乌鸦脚记法与软删除索引构建。

<!-- Step 2: Relational Port Connection -->
```bash
scripe new-feature Tournament Match -p "TournamentId:guid:required,Score:string,ScheduledAt:datetime"
```

### Step 3: 大师进阶：Studio 画布上的可视化关系建模

掌握复杂架构设计：可视化 1:1、1:N 及 N:N 关系、四向端口布线、乌鸦脚记法与软删除索引构建。

<!-- Step 3: Composite Index Generation -->
```bash
builder.HasIndex(x => new { x.TournamentId, x.ScheduledAt })
       .HasFilter("[IsDeleted] = 0");
```

> [!NOTE]
> **大师进阶：Studio 画布上的可视化关系建模**
> 
> 掌握复杂架构设计：可视化 1:1、1:N 及 N:N 关系、四向端口布线、乌鸦脚记法与软删除索引构建。

---

## See Also

- [大师进阶：端到端模块生成全流程](../../technical-docs/27-tutorials/tut-masterclass)
- [大师进阶：多数据库迁移与信封加密实战](../../technical-docs/27-tutorials/tut-masterclass)
- [大师进阶：Studio 画布上的可视化关系建模](../../technical-docs/27-tutorials/tut-masterclass)

