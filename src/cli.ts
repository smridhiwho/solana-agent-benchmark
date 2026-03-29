import { BenchmarkRunner } from './runner';
import { tokenTransferScenario } from './scenarios';
import { MockAdapter } from './adapters';

async function main() {
  console.log('🧪 Solana AI Agent Benchmark\n');

  const runner = new BenchmarkRunner();

  // Run benchmark
  const scenario = tokenTransferScenario;
  const framework = new MockAdapter();

  console.log(`📋 Scenario: ${scenario.name}`);
  console.log(`🤖 Framework: ${framework.name}`);
  console.log(`🌐 Network: Devnet\n`);

  await runner.runBenchmark(framework, scenario, 3);

  // Print summary
  runner.printSummary();

  // Save results
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `./results/benchmark-${timestamp}.json`;
  await runner.saveResults(filename);

  console.log('✅ Benchmark complete!\n');
}

main().catch((error) => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});
