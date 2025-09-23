import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function POST(request: NextRequest) {
  try {
    const { chain, quote, userAddress } = await request.json();

    try {
      if (chain === "solana") {
        const response = await axios.post(
          "https://lite-api.jup.ag/swap/v1/swap",
          {
            quoteResponse: quote,
            userPublicKey: userAddress
          }
        );

        return NextResponse.json({
          swapTransaction: response.data.swapTransaction,
          lastValidBlockHeight: response.data.lastValidBlockHeight
        });
      } else if (chain === "ethereum") {
        // TODO: Implement Ethereum swap logic here

        return NextResponse.json({});
      }
    } catch (error) {
      console.error("Swap error:", error);
      return NextResponse.json(
        { error: "Failed to prepare swap transaction" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Request error:", error);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
