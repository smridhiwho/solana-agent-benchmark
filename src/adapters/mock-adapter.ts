import { 
  Connection, 
  Keypair, 
  Transaction, 
  SystemProgram,
  sendAndConfirmTransaction,
  LAMPORTS_PER_SOL
} from '@solana/web3.js';
import type { AgentFramework, ScenarioContext, AgentResult } from '../types';

const connection = new Connection('https://api.devnet.solana.com', 'confirmed');

export class MockAdapter implements AgentFramework {
  name = 'mock-agent';
  private context: ScenarioContext | null = null;

  async initialize(context: ScenarioContext): Promise<void> {
    this.context = context;
    console.log(`      Initialized ${this.name}`);
  }

  async execute(prompt: string): Promise<AgentResult> {
    const startTime = Date.now();

    try {
      // Simulate AI thinking time
      await this.sleep(500 + Math.random() * 1000);

      // Parse prompt (simple keyword matching)
      const isSolTransfer = prompt.toLowerCase().includes('sol');
      const amount = this.extractAmount(prompt);

      if (!isSolTransfer || !amount) {
        throw new Error('Could not understand prompt');
      }

      // Execute transaction
      const signature = await this.transferSOL(amount);

      return {
        success: true,
        executionTimeMs: Date.now() - startTime,
        transactionSignatures: [signature],
        actionsPerformed: ['parsePrompt', 'transfer', 'confirm']
      };

    } catch (error) {
      return {
        success: false,
        executionTimeMs: Date.now() - startTime,
        transactionSignatures: [],
        actionsPerformed: ['parsePrompt'],
        error: error.message
      };
    }
  }

  private async transferSOL(amount: number): Promise<string> {
    if (!this.context?.wallet || !this.context?.metadata?.receiverPubkey) {
      throw new Error('Context not initialized');
    }

    const sender = this.context.wallet as Keypair;
    const receiver = this.context.metadata.receiverPubkey;

    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: sender.publicKey,
        toPubkey: receiver,
        lamports: amount * LAMPORTS_PER_SOL
      })
    );

    const signature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [sender]
    );

    return signature;
  }

  private extractAmount(prompt: string): number | null {
    const match = prompt.match(/(\d+\.?\d*)\s*SOL/i);
    return match ? parseFloat(match[1]) : null;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async cleanup(): Promise<void> {
    this.context = null;
  }
}