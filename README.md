# Insight Assessment — Coffee Pricer

A TypeScript coding exercise that implements a stateful coffee pricing engine. The pricer accumulates per-category selections (size, creamer) made by a user and returns the updated total price after each selection.

---

## Setup

```bash
npm install
```

---

## Running Tests

```bash
npm test
```

Tests are executed with [Jest](https://jestjs.io/) via the `ts-jest` preset so TypeScript source files are compiled on-the-fly.

---

## Solution Explanation

### Overview

[`src/pricer.ts`](src/pricer.ts) exports a factory function [`createPricer()`](src/pricer.ts:34) that returns a new [`Pricer`](src/pricer.ts:5) closure for each coffee order. The closure accumulates the user's option selections across two categories and computes the running total price after every selection.

### Types

| Type | Definition |
|------|-----------|
| [`Category`](src/pricer.ts:1) | `'size' \| 'creamer'` — the two configurable aspects of a coffee order |
| [`Option`](src/pricer.ts:2) | `'small' \| 'medium' \| 'large' \| 'none' \| 'dairy' \| 'non-dairy'` — all valid option values across both categories |
| [`Price`](src/pricer.ts:3) | `number` — a monetary price value |
| [`Pricer`](src/pricer.ts:5) | A callable signature `(category, option) => Price` |

### Price Table

The frozen [`PRICES`](src/pricer.ts:14) lookup object maps every possible [`Option`](src/pricer.ts:2) to its cost in dollars:

| Option | Price |
|--------|-------|
| `small` | $1.00 |
| `medium` | $1.50 |
| `large` | $2.00 |
| `none` | $0.00 |
| `dairy` | $0.25 |
| `non-dairy` | $0.50 |

### Data Structure — `Selections`

[`Selections`](src/pricer.ts:23) is typed as `Readonly<Partial<Record<Category, Option>>>` — a frozen, partial record mapping each `Category` key to its currently chosen `Option`. Using `Partial` allows the map to start empty and grow as selections are made. Using `Readonly` prevents accidental mutations.

### Logic

1. **Factory** — [`createPricer()`](src/pricer.ts:34) initialises an empty frozen `selections` object in its closure scope.
2. **Selection** — Every time the returned pricer function is called with a `(category, option)` pair, it **spreads** the existing selections and **overwrites** the entry for that category:
   ```ts
   selections = Object.freeze({ ...selections, [category]: option });
   ```
   This means a later call for the same category (e.g. changing the creamer from `dairy` to `non-dairy`) naturally replaces the prior value — each category always holds at most one active option.
3. **Total computation** — [`computeTotal()`](src/pricer.ts:25) reduces the `Object.values(selections)` array of chosen options to a running sum by looking up each option's price in `PRICES`. The total is returned after every call.

### Example Flow (from the test)

```
pricer('size',    'small')      // selections: { size: 'small' }              → $1.00
pricer('creamer', 'none')       // selections: { size: 'small', creamer: 'none' }  → $1.00
pricer('creamer', 'dairy')      // overrides creamer → { size: 'small', creamer: 'dairy' } → $1.25
pricer('creamer', 'non-dairy')  // overrides creamer → { size: 'small', creamer: 'non-dairy' } → $1.50
pricer('size',    'large')      // overrides size    → { size: 'large', creamer: 'non-dairy' } → $2.50
```

### Key Design Decisions

- **Immutability** — `Object.freeze` is applied to both `PRICES` and every new `selections` snapshot, preventing accidental mutation of shared state.
- **Closure-based state** — Each call to [`createPricer()`](src/pricer.ts:34) produces an independent closure; multiple concurrent coffee orders can share no state.
- **Functional reduction** — `computeTotal` is a pure function: given the same `Selections` it always produces the same `Price`, making it easy to test in isolation.

---

## Project Structure

```
insight-assesment/
├── src/
│   ├── pricer.ts           # Main solution: types, price table, and createPricer factory
│   └── pricer.test.ts      # Jest test suite for the Pricer
├── .gitignore              # Ignores node_modules, dist, compiled output, and secrets
├── package.json            # Project metadata, npm scripts, and dev dependencies
├── package-lock.json       # Locked dependency tree
├── tsconfig.json           # TypeScript compiler configuration
└── README.md               # This file
```
