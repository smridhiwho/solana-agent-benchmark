export interface BenchmarkScenario {
  id: string;
  name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  setup: () => Promise<ScenarioContext>;
  task: TaskDefinition;
  validate: (result: AgentResult, ctx: ScenarioContext) => Promise<ValidationResult>;
}

export interface TaskDefinition {
  prompt: string;
  expectedActions: string[];
  maxTimeMs: number;
}

export interface ScenarioContext {
  wallet?: any;
  metadata?: Record<string, any>;
}

export interface AgentResult {
  success: boolean;
  executionTimeMs: number;
  transactionSignatures: string[];
  actionsPerformed: string[];
  error?: string;
}

export interface ValidationResult {
  passed: boolean;
  score: number;
  details: {
    speedScore: number;
    costScore: number;
    accuracyScore: number;
  };
}

export interface BenchmarkResult {
  scenarioId: string;
  frameworkName: string;
  timestamp: Date;
  executionTimeMs: number;
  transactionCost: number;
  successRate: number;
  validationResult: ValidationResult;
}

export interface AgentFramework {
  name: string;
  initialize: (context: ScenarioContext) => Promise<void>;
  execute: (prompt: string) => Promise<AgentResult>;
  cleanup: () => Promise<void>;
}