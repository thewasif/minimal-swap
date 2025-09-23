import SwapWrapper from "@/components/SwapWrapper";

export default function Home() {
  return (
    <div
      className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <h1>Minimal Swap — EVM + Solana</h1>
        <p className="poetic">
          Pick a chain, connect the wallet, swap tokens.
        </p>
        <SwapWrapper />
      </main>
    </div>
  );
}
