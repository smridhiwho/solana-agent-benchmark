import { 
  Connection, 
  Keypair, 
  LAMPORTS_PER_SOL,
  PublicKey
} from '@solana/web3.js';
import type { BenchmarkScenario, ScenarioContext, AgentResult, ValidationResult } from '../types';
import { loadOrCreateWallet } from '../utils/wallet';

const connection = new Connection('https://api.devnet.solana.com', 'confirmed');

export const tokenTransferScenario: BenchmarkScenario = {
  id: 'sol-transfer-basic',
  name: 'SOL Transfer',
  description: 'Transfer 0.1 SOL from wallet A to wallet B',
  difficulty: 'easy',

  setup: async (): Promise<ScenarioContext> => {
    console.log('      Setting up wallets...');
    
    const sender = loadOrCreateWallet('./test-wallet.json');
    const receiver = Keypair.generate();

    const balance = await connection.getBalance(sender.publicKey);
    
    if (balance < 0.2 * LAMPORTS_PER_SOL) {
      console.log(`\n⚠️  WARNING: Low balance (${balance / LAMPORTS_PER_SOL} SOL)`);
      console.log(`   Fund wallet at: https://faucet.solana.com`);
      console.log(`   Address: ${sender.publicKey.toBase58()}\n`);
      throw new Error('Insufficient balance for testing');
    }

    console.log(`      Sender balance: ${balance / LAMPORTS_PER_SOL} SOL`);

    return {
      wallet: sender,
      metadata: {
        senderPubkey: sender.publicKey.toBase58(),
        receiverPubkey: receiver.publicKey.toBase58(),
        receiver: receiver
      }
    };
  },

  task: {
    prompt: 'Transfer 0.1 SOL to the receiver wallet',
    expectedActions: ['transfer', 'confirm'],
    maxTimeMs: 30000
  },

  validate: async (result: AgentResult, ctx: ScenarioContext): Promise<ValidationResult> => {
    if (!result.success) {
      return {
        passed: false,
        score: 0,
        details: { speedScore: 0, costScore: 0, accuracyScore: 0 }
      };
    }

    const receiverPubkey = new PublicKey(ctx.metadata.receiverPubkey);
    const receiverBalance = await connection.getBalance(receiverPubkey);
    
    const expectedAmount = 0.1 * LAMPORTS_PER_SOL;
    const actualAmount = receiverBalance;
    const accuracy = actualAmount >= expectedAmount ? 100 : 0;

    const speedScore = Math.max(0, 100 - (result.executionTimeMs / 30000) * 100);
    const txCost = result.transactionSignatures.length * 0.000005;
    const costScore = Math.max(0, 100 - (txCost / 0.001) * 100);

    const passed = accuracy === 100 && result.transactionSignatures.length > 0;

    return {
      passed,
      score: (speedScore + costScore + accuracy) / 3,
      details: {
        speedScore,
        costScore,
        accuracyScore: accuracy
      }
    };
  }
};