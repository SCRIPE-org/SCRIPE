# SCRIPE Representative Screen and State Matrix

Codex must replace assumptions with repository and runtime evidence.

| Seed route/surface | User job | Required themes | Locale/direction | Required states |
|---|---|---|---|---|
| Login / recovery | Authenticate securely | Dark + Light | EN/LTR + AR/RTL | default, focus, invalid, loading, locked, alternate methods |
| Overview | Orient and act | Dark + Light | EN/LTR + AR/RTL | realistic data, empty, loading, partial failure |
| Administrators table | Search/manage access | Dark + Light | EN/LTR + AR/RTL | sort, filter, selection, row action, pagination, empty, error |
| Tenant creation wizard | Create organization/admin/plan | Dark + Light | EN/LTR + AR/RTL | validation, disabled, back/next, long content, narrow viewport |
| API key dialog/drawer | Configure secure integration key | Dark + Light | EN/LTR + AR/RTL | long form, scroll, focus trap, validation, save/cancel, mobile |
| Billing/analytics | Monitor commercial state | Dark + Light | EN/LTR + AR/RTL | real data, zero data, stale data, error, chart tooltip |
| Edition/configuration detail | Configure features safely | Dark + Light | EN/LTR + AR/RTL | tabs, accordion, switch, number field, destructive action, permission restriction |

For every route also test:

```text
1440×900 or repository desktop baseline
1366×768 common laptop height
1024px constrained desktop/tablet
390×844 mobile/narrow reference where the product supports it
200% zoom/reflow
keyboard-only navigation
reduced motion
```

The discovered route inventory must expand beyond this seed matrix.
