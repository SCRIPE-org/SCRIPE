# 复式记账总账与标准化会计科目表

不可篡改会计分录日记账、恒等借贷平衡不变量以及多租户分账科目。

复式记账通用总账以严格的借贷平衡数学恒等式，如实记录企业所有资金流转与财务凭证。

> [!NOTE]
> **零和借贷恒等不变量**
> 
> 每笔会计凭证均强制遵循现代会计基本方程：借方总金额必须严格等于贷方总金额。

## 标准会计科目表拓扑体系

标准分级科目树：资产类（1000）、负债类（2000）、权益类（3000）、收入类（4000）与成本费用类（5000）。

## 复式记账恒等校验数学模型

绝对不变量校验：借方发生额合计减去贷方发生额合计必须严格恒等于零。

<!-- src/Modules/Finance/Finance.Domain/Entities/JournalEntry.cs -->
```csharp
public sealed class JournalEntry : TenantAggregateRoot
{
    private readonly List<JournalLine> _lines = new();
    public IReadOnlyCollection<JournalLine> Lines => _lines.AsReadOnly();
    public DateTimeOffset PostedAtUtc { get; private set; }
    public string TransactionReference { get; private set; } = string.Empty;

    public Result ValidateBalancing()
    {
        var sumDebits = _lines.Where(l => l.EntryType == EntryType.Debit).Sum(l => l.Amount);
        var sumCredits = _lines.Where(l => l.EntryType == EntryType.Credit).Sum(l => l.Amount);

        if (sumDebits != sumCredits)
            return Result.Failure($"Ledger out of balance: Debits={sumDebits}, Credits={sumCredits}");

        return Result.Success();
    }
}
```

## 防篡改会计凭证序时账簿

日记账凭证绝对不可被编辑或物理删除，账务调整必须使用冲销分录。

---

## See Also

- [财务结算与多渠道对账](../../technical-docs/07-module-finance)
- [客户结算发票与支付对账核销](../../technical-docs/07-module-finance)
- [多方合作分账与自动资金划拨](../../technical-docs/07-module-finance)

