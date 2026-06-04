# Phase 17: Workflow Engine — Detailed Design

> **Goal**: Build a complete workflow automation platform with visual builder, business rules engine, and enterprise approval workflows.
> **Dependency**: Phase 15 (plugins can add custom triggers/actions)
> **Size**: XXL — Largest single phase

---

## 1. Overview — Three Engines in One

| Engine | Purpose | User |
|---|---|---|
| **Visual Workflow Builder** | Drag-and-drop canvas for no-code automation | Tenant admins |
| **Business Rules Engine** | Configurable condition→action rule sets | Tenant admins, developers |
| **Approval Workflow Engine** | Multi-level approval chains with delegation/escalation | Enterprise governance |

All three share the same execution runtime and are feature-gated independently.

---

## 2. Backend Architecture

### 2.1 Module Structure

```
src/Modules/Workflows/
├── Workflows.Domain/
│   ├── Entities/
│   │   ├── WorkflowDefinition.cs         # Top-level workflow metadata
│   │   ├── WorkflowVersion.cs            # Versioned snapshot of a workflow
│   │   ├── WorkflowNode.cs               # A node in the workflow graph
│   │   ├── WorkflowEdge.cs               # Connection between nodes
│   │   ├── WorkflowVariable.cs           # Workflow-scoped variables
│   │   ├── WorkflowExecution.cs          # A running instance of a workflow
│   │   ├── WorkflowStepExecution.cs      # Individual step execution record
│   │   ├── WorkflowSchedule.cs           # Cron-based scheduled triggers
│   │   ├── RuleSet.cs                    # Group of business rules
│   │   ├── Rule.cs                       # Individual rule (conditions + actions)
│   │   ├── RuleCondition.cs              # Condition expression
│   │   ├── RuleAction.cs                 # Action to execute when conditions met
│   │   ├── ApprovalRequest.cs            # Approval workflow instance
│   │   ├── ApprovalStep.cs               # Individual approval step/level
│   │   ├── ApprovalStepAssignee.cs       # Who can approve a step
│   │   └── ApprovalDecision.cs           # Approved/Rejected/Delegated decision
│   ├── Enums/
│   │   ├── NodeType.cs                   # Trigger, Condition, Action, Delay, Loop, Parallel, Fork, Join, HumanTask, SubWorkflow, End
│   │   ├── TriggerType.cs                # Manual, Scheduled, EventBased, WebhookInbound, PluginTrigger
│   │   ├── ActionType.cs                 # SendEmail, SendNotification, UpdateEntity, CreateEntity, CallApi, RunScript, InvokePlugin, AssignTask
│   │   ├── ConditionOperator.cs          # Equals, NotEquals, Contains, GreaterThan, LessThan, In, NotIn, IsEmpty, IsNotEmpty, Matches
│   │   ├── ExecutionStatus.cs            # Pending, Running, WaitingForApproval, WaitingForDelay, Completed, Failed, Cancelled, TimedOut
│   │   ├── ApprovalMode.cs              # Sequential, Parallel, Any (first approver wins), All (unanimous)
│   │   ├── ApprovalDecisionType.cs       # Approved, Rejected, Delegated, Escalated, AutoApproved
│   │   └── RuleEvaluationMode.cs        # FirstMatch, AllMatches, ScoreWeighted
│   ├── Events/
│   │   ├── WorkflowStartedEvent.cs
│   │   ├── WorkflowCompletedEvent.cs
│   │   ├── WorkflowFailedEvent.cs
│   │   ├── StepCompletedEvent.cs
│   │   ├── ApprovalRequestedEvent.cs
│   │   ├── ApprovalDecisionMadeEvent.cs
│   │   └── RuleTriggeredEvent.cs
│   ├── Interfaces/
│   │   ├── IWorkflowDefinitionRepository.cs
│   │   ├── IWorkflowExecutionRepository.cs
│   │   ├── IRuleSetRepository.cs
│   │   ├── IApprovalRequestRepository.cs
│   │   ├── IWorkflowEngine.cs            # Core execution contract
│   │   ├── IExpressionEvaluator.cs       # Expression language evaluator
│   │   └── IActionExecutor.cs            # Executes workflow actions
│   └── Specifications/
│       ├── WorkflowsByTenantSpec.cs
│       ├── ActiveExecutionsSpec.cs
│       ├── PendingApprovalsSpec.cs
│       └── RuleSetsByEntitySpec.cs
```

### 2.2 Key Domain Entities

#### WorkflowDefinition
```csharp
public class WorkflowDefinition : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; }
    public string NameAr { get; set; }
    public string? Description { get; set; }
    public string? DescriptionAr { get; set; }
    public string Category { get; set; }       // "Automation", "Approval", "Integration"
    public bool IsActive { get; set; }
    public int MaxConcurrentExecutions { get; set; } = 10;
    public TimeSpan DefaultTimeout { get; set; } = TimeSpan.FromHours(24);
    public int CurrentVersionNumber { get; set; }
    public Guid? ActiveVersionId { get; set; }

    public virtual ICollection<WorkflowVersion> Versions { get; set; } = [];
    public virtual ICollection<WorkflowExecution> Executions { get; set; } = [];
    public virtual ICollection<WorkflowSchedule> Schedules { get; set; } = [];
}
```

#### WorkflowNode
```csharp
public class WorkflowNode : AuditableEntity
{
    public Guid WorkflowVersionId { get; set; }
    public string NodeId { get; set; }          // Unique within workflow: "node_1", "node_2"
    public NodeType Type { get; set; }
    public string Label { get; set; }
    public string LabelAr { get; set; }
    public double PositionX { get; set; }       // Canvas position
    public double PositionY { get; set; }
    public string ConfigJson { get; set; }      // Node-specific config (serialized)
    public int RetryCount { get; set; }          // Retry on failure
    public TimeSpan? Timeout { get; set; }       // Per-step timeout

    // For Trigger nodes
    public TriggerType? TriggerType { get; set; }
    public string? TriggerConfigJson { get; set; } // Cron expr, event type, webhook URL

    // For Action nodes
    public ActionType? ActionType { get; set; }
    public string? ActionConfigJson { get; set; }  // Email template, entity fields, API URL

    // For Condition nodes
    public string? ConditionExpression { get; set; } // Expression language

    // For Delay nodes
    public TimeSpan? DelayDuration { get; set; }
    public string? DelayCronExpression { get; set; } // "Wait until next Monday 9 AM"

    // For HumanTask nodes
    public string? AssigneeExpression { get; set; }  // "context.entity.ownerId" or role
    public string? FormSchemaJson { get; set; }       // Dynamic form for human input
}
```

#### WorkflowExecution
```csharp
public class WorkflowExecution : AuditableEntity
{
    public Guid WorkflowDefinitionId { get; set; }
    public Guid WorkflowVersionId { get; set; }
    public Guid TenantId { get; set; }
    public ExecutionStatus Status { get; set; }
    public string? TriggerDataJson { get; set; }     // What triggered this execution
    public string? ContextDataJson { get; set; }     // Runtime context (variables, entity data)
    public DateTime StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? ErrorMessage { get; set; }
    public string? CurrentNodeId { get; set; }       // Which node is currently executing
    public int StepCount { get; set; }
    public int RetryAttempt { get; set; }

    public virtual ICollection<WorkflowStepExecution> Steps { get; set; } = [];
}
```

### 2.3 Expression Language

Workflow conditions use a safe expression language:

```
// Variable access
context.entity.status == "Draft"
context.entity.amount > 10000
context.user.role == "Manager"

// Logical operators
context.entity.amount > 5000 AND context.entity.category == "Urgent"
context.entity.status IN ["Draft", "Pending"]

// Functions
LENGTH(context.entity.title) > 0
CONTAINS(context.entity.email, "@company.com")
NOW() > context.entity.dueDate
DAYS_BETWEEN(context.entity.createdAt, NOW()) > 30

// Null checks
context.entity.assigneeId IS NOT NULL
```

Evaluated by `IExpressionEvaluator` — a safe interpreter (no arbitrary code execution).

### 2.4 Execution Engine Architecture

```
Trigger fires (event, schedule, manual, webhook)
    ↓
WorkflowEngine.StartAsync(definitionId, triggerData)
    ↓
Create WorkflowExecution record (status: Running)
    ↓
Queue first node for execution (background job)
    ↓
WorkflowStepExecutor picks up from queue
    ↓
┌─────────────────────────────────────┐
│ For each node:                       │
│  1. Evaluate entry conditions        │
│  2. Execute node logic               │
│     - Trigger: validate + extract    │
│     - Condition: evaluate expression │
│     - Action: execute action type    │
│     - Delay: schedule resume timer   │
│     - HumanTask: create task + wait  │
│     - Parallel: fork execution       │
│     - SubWorkflow: start child       │
│  3. Record StepExecution result      │
│  4. Determine next node(s) via edges │
│  5. Queue next node(s)               │
└─────────────────────────────────────┘
    ↓
All paths reach End node → mark execution Completed
```

**Failure handling:**
- Per-step retry (configurable count + backoff)
- Dead-letter queue for permanently failed executions
- Timeout enforcement (per-step and per-workflow)
- Manual retry from failed step (UI action)

### 2.5 Approval Engine (built on Workflow Engine)

```csharp
public class ApprovalRequest : AuditableEntity
{
    public Guid TenantId { get; set; }
    public Guid? WorkflowExecutionId { get; set; }  // If triggered by workflow
    public string EntityType { get; set; }           // "Invoice", "PurchaseOrder"
    public Guid EntityId { get; set; }
    public string Title { get; set; }
    public string TitleAr { get; set; }
    public string? Description { get; set; }
    public ApprovalMode Mode { get; set; }           // Sequential, Parallel, Any, All
    public ExecutionStatus Status { get; set; }
    public DateTime RequestedAt { get; set; }
    public Guid RequestedByUserId { get; set; }
    public DateTime? CompletedAt { get; set; }
    public int CurrentLevel { get; set; }            // For sequential: which level
    public string? AutoApproveRuleJson { get; set; } // Auto-approve conditions

    public virtual ICollection<ApprovalStep> Steps { get; set; } = [];
}
```

**Approval flow:**
```
Request created → Level 1 approvers notified
    ↓
Approver decides: Approve / Reject / Delegate / Escalate
    ↓
If Sequential mode:
    - Approved → advance to Level 2
    - Rejected → request rejected
    - Delegated → re-assign to delegate
If Parallel mode:
    - Wait for ALL approvers at current level
    - If Any mode → first approval wins
    - If All mode → all must approve
    ↓
All levels approved → request approved → workflow continues
```

**Auto-approve rules:**
```json
{
  "conditions": [
    { "field": "amount", "operator": "lessThan", "value": 1000 },
    { "field": "category", "operator": "equals", "value": "Routine" }
  ],
  "action": "auto_approve"
}
```

---

## 3. Frontend Architecture

### 3.1 Frontend Module

```
src/modules/workflows/
├── index.ts
├── di.ts
└── src/
    ├── domain/entities/
    │   ├── WorkflowDefinition.ts
    │   ├── WorkflowNode.ts
    │   ├── WorkflowEdge.ts
    │   ├── WorkflowExecution.ts
    │   ├── RuleSet.ts
    │   ├── ApprovalRequest.ts
    │   └── ApprovalStep.ts
    ├── domain/interfaces/
    ├── data/ (services, repositories, mappers, models)
    └── presentation/
        ├── viewmodels/
        │   ├── useWorkflowListViewModel.ts
        │   ├── useWorkflowBuilderViewModel.ts     # Canvas state management
        │   ├── useWorkflowExecutionViewModel.ts   # Execution monitor
        │   ├── useRuleSetViewModel.ts
        │   ├── useApprovalInboxViewModel.ts
        │   └── useApprovalDetailViewModel.ts
        ├── views/
        │   ├── WorkflowListView.tsx               # All workflows grid
        │   ├── WorkflowBuilderView.tsx            # Visual canvas editor
        │   ├── WorkflowExecutionView.tsx          # Execution timeline
        │   ├── WorkflowExecutionListView.tsx      # Execution history
        │   ├── RuleSetListView.tsx                # Business rules
        │   ├── RuleSetBuilderView.tsx             # Rule builder UI
        │   ├── ApprovalInboxView.tsx              # Pending approvals
        │   └── ApprovalDetailView.tsx             # Single approval with actions
        └── components/
            ├── canvas/
            │   ├── WorkflowCanvas.tsx             # React Flow wrapper
            │   ├── TriggerNode.tsx                # Trigger node component
            │   ├── ConditionNode.tsx              # Diamond condition node
            │   ├── ActionNode.tsx                 # Action node component
            │   ├── DelayNode.tsx                  # Timer/delay node
            │   ├── ApprovalNode.tsx               # Human approval node
            │   ├── ParallelNode.tsx               # Fork/join node
            │   ├── EndNode.tsx                    # Terminal node
            │   ├── EdgeLabel.tsx                  # Edge with condition label
            │   ├── NodeConfigPanel.tsx            # Side panel for node config
            │   ├── NodePalette.tsx                # Draggable node types
            │   └── CanvasToolbar.tsx              # Zoom, undo, redo, save, test
            ├── rules/
            │   ├── ConditionBuilder.tsx           # Visual condition builder
            │   ├── ActionBuilder.tsx              # Visual action builder
            │   └── RuleCard.tsx                   # Rule summary card
            ├── approvals/
            │   ├── ApprovalTimeline.tsx           # Visual approval progress
            │   ├── ApprovalActionButtons.tsx      # Approve/Reject/Delegate
            │   └── DelegateDialog.tsx             # Delegate to another user
            └── execution/
                ├── ExecutionTimeline.tsx           # Step-by-step execution visualization
                ├── StepDetailPanel.tsx             # Individual step input/output
                └── ExecutionStatusBadge.tsx        # Status indicators
```

---

## 4. Sub-Phases

### Phase 17A: Workflow Domain & Infrastructure
- All domain entities, enums, events, interfaces
- WorkflowsDbContext, configurations, repositories
- Migrations
- **Verify**: `scripe build backend`

### Phase 17B: Expression Language & Execution Engine
- Expression evaluator (safe, no arbitrary code)
- Workflow execution engine (start, step, complete, fail)
- Step executors for each node type (trigger, condition, action, delay)
- Retry policies, timeout enforcement, dead-letter queue
- **Verify**: Unit tests for expression evaluator + execution engine

### Phase 17C: Business Rules Engine
- RuleSet/Rule CRUD commands and queries
- Rule evaluation engine (FirstMatch, AllMatches, ScoreWeighted)
- Integration with domain events (auto-trigger rules on entity changes)
- **Verify**: Build + integration tests

### Phase 17D: Approval Workflows
- ApprovalRequest CRUD
- Multi-level sequential/parallel approval logic
- Delegation, escalation, auto-approve rules
- Notification events for approvers
- **Verify**: Build + integration tests

### Phase 17E: Frontend — Visual Workflow Builder
- React Flow canvas with custom node components
- Node palette (drag to add), edge connections
- Node configuration side panel
- Undo/redo, zoom, minimap
- Save/load workflow definitions
- **Verify**: `scripe build frontend`

### Phase 17F: Frontend — Rules, Approvals, Execution
- Rule set builder UI (conditions + actions)
- Approval inbox view (pending approvals for current user)
- Approval detail view (timeline, actions)
- Workflow execution monitor (step timeline, input/output)
- **Verify**: `scripe build frontend`

---

## 5. Permissions

```
Workflows.Definitions.View
Workflows.Definitions.Create
Workflows.Definitions.Update
Workflows.Definitions.Delete
Workflows.Definitions.Activate
Workflows.Executions.View
Workflows.Executions.Cancel
Workflows.Executions.Retry
Workflows.Rules.View
Workflows.Rules.Create
Workflows.Rules.Update
Workflows.Rules.Delete
Workflows.Approvals.View
Workflows.Approvals.Approve
Workflows.Approvals.Reject
Workflows.Approvals.Delegate
Workflows.Approvals.Escalate
Workflows.Approvals.Configure
```

---

> **This is Part 4 of 8. Proceed to Part 5 (Phase 18: BI Suite) next.**
