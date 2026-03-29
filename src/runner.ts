import type { 
  BenchmarkScenario, 
  AgentFramework, 
  BenchmarkResult,
  AgentResult,
  ValidationResult 
} from './types';

export class BenchmarkRunner {
  private results: BenchmarkResult[] = [];

  async runBenchmark(
    framework: AgentFramework,
    scenario: BenchmarkScenario,
    iterations: number = 3
  ): Promise<BenchmarkResult[]> {
    console.log(`\n🚀 Running: ${scenario.name} with ${framework.name}`);
    console.log(`   Iterations: ${iterations}\n`);

    const runResults: BenchmarkResult[] = [];

    for (let i = 0; i < iterations; i++) {
      console.log(`   Run ${i + 1}/${iterations}...`);
      
      try {
        const context = await scenario.setup();
        await framework.initialize(context);

        const startTime = Date.now();
        const agentResult = await this.executeWithTimeout(
          framework,
          scenario.task.prompt,
          scenario.task.maxTimeMs
        );
        const executionTime = Date.now() - startTime;

        const validation = await scenario.validate(agentResult, context);

        const result: BenchmarkResult = {
          scenarioId: scenario.id,
          frameworkName: framework.name,
          timestamp: new Date(),
          executionTimeMs: executionTime,
          transactionCost: this.calculateCost(agentResult),
          successRate: validation.passed ? 1 : 0,
          validationResult: validation
        };

        runResults.push(result);
        this.results.push(result);

        console.log(`   ✓ Success: ${validation.passed}, Time: ${executionTime}ms`);

        await framework.cleanup();
        
      } catch (error) {
        console.log(`   ✗ Failed: ${error.message}`);
        
        runResults.push({
          scenarioId: scenario.id,
          frameworkName: framework.name,
          timestamp: new Date(),
          executionTimeMs: scenario.task.maxTimeMs,
          transactionCost: 0,
          successRate: 0,
          validationResult: {
            passed: false,
            score: 0,
            details: { speedScore: 0, costScore: 0, accuracyScore: 0 }
          }
        });
      }

      await this.sleep(1000);
    }

    return runResults;
  }

  private async executeWithTimeout(
    framework: AgentFramework,
    prompt: string,
    timeoutMs: number
  ): Promise<AgentResult> {
    return Promise.race([
      framework.execute(prompt),
      this.timeout(timeoutMs)
    ]);
  }

  private timeout(ms: number): Promise<AgentResult> {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Execution timeout')), ms)
    );
  }

  private calculateCost(result: AgentResult): number {
    // Estimate: 5000 lamports per signature
    return (result.transactionSignatures.length * 5000) / 1e9;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async saveResults(filepath: string): Promise<void> {
    await Bun.write(filepath, JSON.stringify(this.results, null, 2));
    console.log(`\n💾 Results saved to ${filepath}`);
  }

  getResults(): BenchmarkResult[] {
    return this.results;
  }

  printSummary(): void {
    if (this.results.length === 0) {
      console.log('No results to display');
      return;
    }

    console.log('\n📊 BENCHMARK SUMMARY\n');
    console.log('='.repeat(60));

    const byFramework = this.groupBy(this.results, 'frameworkName');

    for (const [framework, results] of Object.entries(byFramework)) {
      const avgTime = this.average(results.map(r => r.executionTimeMs));
      const avgCost = this.average(results.map(r => r.transactionCost));
      const successRate = this.average(results.map(r => r.successRate));

      console.log(`\n${framework}:`);
      console.log(`  Avg Time: ${avgTime.toFixed(0)}ms`);
      console.log(`  Avg Cost: ${avgCost.toFixed(6)} SOL`);
      console.log(`  Success: ${(successRate * 100).toFixed(1)}%`);
    }

    console.log('\n' + '='.repeat(60) + '\n');
  }

  private groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
    return array.reduce((result, item) => {
      const group = String(item[key]);
      result[group] = result[group] || [];
      result[group].push(item);
      return result;
    }, {} as Record<string, T[]>);
  }

  private average(numbers: number[]): number {
    return numbers.reduce((a, b) => a + b, 0) / numbers.length;
  }
}