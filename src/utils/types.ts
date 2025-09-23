export interface Token {
    symbol: string;
    address: string;
    decimals: number;
}



export type Chain = "ethereum" | "solana";
export type TxStatus = "idle" | "pending" | "confirmed" | "finalized" | "error";
