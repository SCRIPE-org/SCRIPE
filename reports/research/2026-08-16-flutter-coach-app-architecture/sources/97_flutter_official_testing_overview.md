# Testing Flutter apps — official overview (the test pyramid)
- URL: https://docs.flutter.dev/testing/overview
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party
- Recency: Page last updated **2026-05-05**
- Bias: Flutter team; no commercial incentive on this page.

## Verbatim quotes

Unit test:
> "A _unit test_ tests a single function, method, or class. The goal of a unit test is to verify the correctness of a unit of logic under a variety of conditions. External dependencies of the unit under test are generally mocked out. Unit tests generally don't read from or write to disk, render to screen, or receive user actions from outside the process running the test."

Widget test:
> "A _widget test_ (in other UI frameworks referred to as _component test_) tests a single widget. The goal of a widget test is to verify that the widget's UI looks and interacts as expected. Testing a widget involves multiple classes and requires a test environment that provides the appropriate widget lifecycle context."

Integration test:
> "An _integration test_ tests a complete app or a large part of an app. The goal of an integration test is to verify that all the widgets and services being tested work together as expected. Furthermore, you can use integration tests to verify your app's performance."

**The tradeoff table, exactly as published:**

| Tradeoff | Unit | Widget | Integration |
|----------|------|--------|-------------|
| Confidence | Low | Higher | Highest |
| Maintenance cost | Low | Higher | Highest |
| Dependencies | Few | More | Most |
| Execution speed | Quick | Quick | Slow |

**The distribution guidance — the single most useful sentence for a small team:**
> "Generally speaking, a well-tested app has many unit and widget tests, tracked by code coverage, plus enough integration tests to cover all the important use cases."

## What this supports / refutes

- SUPPORTS the pragmatic MVP baseline: official guidance is **"many unit and widget tests ... plus enough integration tests to cover all the important use cases"** — note the deliberately non-numeric "enough". Flutter's own docs decline to state a coverage percentage.
- REFUTES the "100% coverage" doctrine as an official requirement — no coverage number appears anywhere on this page. 100% is a VGV policy (source 96), not Flutter guidance.
- SUPPORTS a specific cost argument for a 1-3 dev team: widget tests carry "Higher" maintenance cost than unit tests and integration tests carry "Highest" plus "Slow" execution. The pyramid shape is officially justified on cost/speed, not dogma.
