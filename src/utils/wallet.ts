import { Keypair } from '@solana/web3.js';
import fs from 'fs';

export function loadOrCreateWallet(path: string = './test-wallet.json'): Keypair {
  try {
    const secretKey = JSON.parse(fs.readFileSync(path, 'utf-8'));
    return Keypair.fromSecretKey(Uint8Array.from(secretKey));
  } catch {
    const wallet = Keypair.generate();
    fs.writeFileSync(path, JSON.stringify(Array.from(wallet.secretKey)));
    console.log(`\n💰 New wallet created: ${wallet.publicKey.toBase58()}`);
    console.log(`   Fund it at: https://faucet.solana.com\n`);
    return wallet;
  }
}

export function getWalletBalance(wallet: Keypair): string {
  return wallet.publicKey.toBase58();
}