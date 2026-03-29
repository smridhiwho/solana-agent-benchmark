# Solana AI Agent Benchmark

Standardized testing and benchmarking framework for AI agents on Solana.

## Features

- Test AI agent performance (speed, cost, reliability)
- Compare frameworks (Eliza, GOAT, Solana Agent Kit)
- Public leaderboard with metrics
- Extensible scenario system

## Quick Start
```bash
# Install dependencies
bun install

# Run benchmarks
bun benchmark

# Development mode
bun dev
```

## Project Structure
```
solana-agent-benchmark/
├── src/
│   ├── types.ts           # Core interfaces
│   ├── runner.ts          # Benchmark runner
│   ├── scenarios/         # Test scenarios
│   ├── adapters/          # Framework adapters
│   └── cli.ts             # CLI interface
├── results/               # Benchmark results (JSON)
└── package.json
```

## Adding Scenarios
```typescript
import { BenchmarkScenario } from './types';

export const myScenario: BenchmarkScenario = {
  id: 'token-transfer',
  name: 'Simple Token Transfer',
  difficulty: 'easy',
  // ... implement setup, task, validate
};
```

## Adding Frameworks

Implement the `AgentFramework` interface:
```typescript
export class MyAdapter implements AgentFramework {
  name = 'my-framework';
  async initialize(context) { /* ... */ }
  async execute(prompt) { /* ... */ }
  async cleanup() { /* ... */ }
}
```

## Metrics Tracked

- Execution time (ms)
- Transaction cost (SOL)
- Success rate (%)
- Actions performed
- Compute units used

## Roadmap

- [ ] Core runner + types
- [ ] First scenario (token transfer)
- [ ] Solana Agent Kit adapter
- [ ] Analytics dashboard
- [ ] Public leaderboard

## License

MIT