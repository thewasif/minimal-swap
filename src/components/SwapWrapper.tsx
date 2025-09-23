"use client";
import React, { useState, useEffect } from "react";
import { Connection, VersionedTransaction } from "@solana/web3.js";
import axios from "axios";
import { ETHEREUM_TOKENS, SOLANA_TOKENS } from "@/utils/constants";
import { Chain, Token, TxStatus } from "@/utils/types";

declare global {
  interface Window {
    ethereum?: any;
    solana?: any;
  }
}

export default function SwapWrapper() {
  const [chain, setChain] = useState<Chain>("ethereum");
  const [wallet, setWallet] = useState<string>("");
  const [fromToken, setFromToken] = useState<Token | null>(null);
  const [toToken, setToToken] = useState<Token | null>(null);
  const [amount, setAmount] = useState<string>("");
  const [quote, setQuote] = useState<any>(null);
  const [txStatus, setTxStatus] = useState<TxStatus>("idle");
  const [txHash, setTxHash] = useState<string>("");
  const [confirmations, setConfirmations] = useState<number>(0);

  const tokens = chain === "ethereum" ? ETHEREUM_TOKENS : SOLANA_TOKENS;

  useEffect(() => {
    if (tokens.length > 1) {
      setFromToken(tokens[0]);
      setToToken(tokens[1]);
    }
  }, [chain]);

  const connectWallet = async () => {
    try {
      if (chain === "ethereum" && window.ethereum) {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts"
        });
        setWallet(accounts[0]);
      } else if (chain === "solana" && window.solana) {
        const response = await window.solana.connect();
        setWallet(response.publicKey.toString());
      }
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    }
  };

  const getQuote = async () => {
    if (!fromToken || !toToken || !amount || !wallet) return;

    try {
      const response = await axios.post("/api/quote", {
        chain,
        fromToken: fromToken.address,
        toToken: toToken.address,
        amount: parseFloat(amount) * Math.pow(10, fromToken.decimals),
        userAddress: wallet
      });

      setQuote(response.data);
    } catch (error) {
      console.error("Failed to get quote:", error);
    }
  };

  const executeSwap = async () => {
    if (!quote || !wallet) return;

    setTxStatus("pending");
    setConfirmations(0);

    try {
      if (chain === "solana") {
        await executeSolanaSwap();
      } else {
        // TODO: handle ethereum swap
      }
    } catch (error) {
      console.error("Swap failed:", error);
      setTxStatus("error");
    }
  };


  const executeSolanaSwap = async () => {
    const connection = new Connection(
      "https://mainnet.helius-rpc.com/?api-key=572279b9-b55b-478f-b3cc-e7214191f95e"
    );

    const response = await axios.post("/api/swap", {
      chain: "solana",
      quote: quote.rawQuote,
      userAddress: wallet
    });

    const transaction = VersionedTransaction.deserialize(
      Buffer.from(response.data.swapTransaction, "base64")
    );

    const { signature } =
      await window.solana.signAndSendTransaction(transaction);

    setTxHash(signature);

    const checkStatus = async () => {
      const status = await connection.getSignatureStatus(signature);

      if (status?.value?.confirmationStatus === "processed") {
        setTxStatus("pending");
      } else if (status?.value?.confirmationStatus === "confirmed") {
        setTxStatus("confirmed");
      } else if (status?.value?.confirmationStatus === "finalized") {
        setTxStatus("finalized");
      }

      if (status?.value?.confirmationStatus !== "finalized") {
        setTimeout(checkStatus, 2000);
      }
    };

    checkStatus();
  };

  const formatAmount = (amount: number, decimals: number) => {
    return (amount / Math.pow(10, decimals)).toFixed(6);
  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "20px auto",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <h1>DEX Aggregator</h1>

      <div style={{ marginBottom: "20px" }}>
        <label>Chain: </label>
        <select
          value={chain}
          onChange={(e) => setChain(e.target.value as Chain)}
          style={{ marginLeft: "10px", padding: "5px" }}
        >
          <option value="ethereum">Ethereum</option>
          <option value="solana">Solana</option>
        </select>
      </div>

      <div style={{ marginBottom: "20px" }}>
        {wallet ? (
          <div>
            <strong>Connected:</strong> {wallet.slice(0, 6)}...
            {wallet.slice(-4)}
          </div>
        ) : (
          <button
            onClick={connectWallet}
            style={{
              padding: "10px 20px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Connect {chain === "ethereum" ? "MetaMask" : "Phantom"} Wallet
          </button>
        )}
      </div>

      <div style={{ marginBottom: "20px" }}>
        <div style={{ marginBottom: "10px" }}>
          <label>From: </label>
          <select
            value={fromToken?.address || ""}
            onChange={(e) =>
              setFromToken(
                tokens.find((t) => t.address === e.target.value) || null
              )
            }
            style={{ marginLeft: "10px", padding: "5px" }}
          >
            {tokens.map((token) => (
              <option key={token.address} value={token.address}>
                {token.symbol}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>To: </label>
          <select
            value={toToken?.address || ""}
            onChange={(e) =>
              setToToken(
                tokens.find((t) => t.address === e.target.value) || null
              )
            }
            style={{ marginLeft: "10px", padding: "5px" }}
          >
            {tokens.map((token) => (
              <option key={token.address} value={token.address}>
                {token.symbol}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <label>Amount: </label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.0"
          style={{ marginLeft: "10px", padding: "5px", width: "200px" }}
        />
      </div>

      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={getQuote}
          disabled={!fromToken || !toToken || !amount || !wallet}
          style={{
            padding: "10px 20px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            marginRight: "10px"
          }}
        >
          Get Quote
        </button>
      </div>

      {quote && (
        <div
          style={{
            marginBottom: "20px",
            padding: "15px",
            backgroundColor: "#f8f9fa",
            borderRadius: "4px"
          }}
        >
          <div>
            <strong>Quote:</strong>
          </div>
          <div>
            Output: {formatAmount(quote.outAmount, toToken?.decimals || 6)}{" "}
            {toToken?.symbol}
          </div>
          <div>Price Impact: {quote.priceImpactPct || "N/A"}%</div>
          <div>
            Estimated {chain === "ethereum" ? "Gas" : "Fees"}:{" "}
            {quote.estimatedGas || "N/A"}
          </div>

          <button
            onClick={executeSwap}
            disabled={txStatus === "pending"}
            style={{
              marginTop: "10px",
              padding: "10px 20px",
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            {txStatus === "pending" ? "Swapping..." : "Execute Swap"}
          </button>
        </div>
      )}

      {/* Transaction Status */}
      {txStatus !== "idle" && (
        <div
          style={{
            padding: "15px",
            backgroundColor: txStatus === "error" ? "#f8d7da" : "#d4edda",
            borderRadius: "4px",
            color: txStatus === "error" ? "#721c24" : "#155724"
          }}
        >
          <div>
            <strong>Transaction Status:</strong> {txStatus}
          </div>
          {txHash && (
            <div>
              <strong>Hash:</strong>
              <a
                href={
                  chain === "ethereum"
                    ? `https://etherscan.io/tx/${txHash}`
                    : `https://explorer.solana.com/tx/${txHash}`
                }
                target="_blank"
                rel="noopener noreferrer"
                style={{ marginLeft: "5px", color: "inherit" }}
              >
                {txHash.slice(0, 10)}...{txHash.slice(-10)}
              </a>
            </div>
          )}
          {chain === "ethereum" && confirmations > 0 && (
            <div>
              <strong>Confirmations:</strong> {confirmations}/5
            </div>
          )}
        </div>
      )}
    </div>
  );
}
