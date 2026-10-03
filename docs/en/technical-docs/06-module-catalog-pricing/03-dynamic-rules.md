# Dynamic Pricing Rules & Surcharges

Rule evaluation engine, peak-hour multipliers, advance booking discounts, and weather adjustments.

Dynamic rules adjust base rates based on real-time factors including slot demand, time of day, and client loyalty tier.

> [!NOTE]
> **Pure Functional Evaluation**
> 
> Pricing pipelines execute as pure functional transforms with deterministic outputs and zero side-effects.

## Tiered Volume Breaks & Thresholds

Progressive volume pricing granting automatic rate discounts as booking hours increase.

## Temporal & Peak-Hour Multipliers

Apply dynamic surge coefficients during peak evening and weekend operational windows.

## Rule Evaluation Pipeline

Ordered pipeline applying base rate -> time-of-day surcharge -> customer tier discount -> final clamped rate.

---

## See Also

- [Catalog & Dynamic Pricing Engine](../../technical-docs/06-module-catalog-pricing)
- [Rate Cards & Multi-Currency Matrices](../../technical-docs/06-module-catalog-pricing)
- [Cryptographic Price Quotes & Checkouts](../../technical-docs/06-module-catalog-pricing)

