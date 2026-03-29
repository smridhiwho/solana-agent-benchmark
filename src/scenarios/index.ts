import { tokenTransferScenario } from './token-transfer';
import type { BenchmarkScenario } from '../types';

export const scenarios: BenchmarkScenario[] = [
  tokenTransferScenario
];

export { tokenTransferScenario };