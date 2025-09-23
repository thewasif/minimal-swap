import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function POST(request: NextRequest) {
  try {
    const { chain, fromToken, toToken, amount } = await request.json();

    try {
      if (chain === "solana") {
        const response = await axios.get(
          "https://lite-api.jup.ag/swap/v1/quote",
          {
            params: {
              inputMint: fromToken,
              outputMint: toToken,
              amount: amount
            }
          }
        );

        const quote = response.data;

        return NextResponse.json({
          outAmount: quote.outAmount,
          priceImpactPct: quote.priceImpactPct,
          estimatedGas: "~0.000005 SOL",
          rawQuote: quote
        });
      } else if (chain === "ethereum") {
        // TODO: implement Ethereum quote fetching
      }
    } catch (error) {
      console.error("Quote error:", error);
      return NextResponse.json(
        { error: "Failed to get quote" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Request error:", error);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
