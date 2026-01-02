import { NextRequest, NextResponse } from "next/server";
import { BLOCKCHAIN_API } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const address = searchParams.get("address");

  if (!address) {
    return NextResponse.json(
      { error: "Address is required" },
      { status: 400 }
    );
  }

  try {
    // Fetch balance from Blockchain.info API
    const response = await fetch(
      `${BLOCKCHAIN_API}/q/addressbalance/${address}`,
      {
        headers: {
          "Accept": "text/plain",
        },
        next: { revalidate: 60 }, // Cache for 60 seconds
      }
    );

    if (!response.ok) {
      // Handle rate limiting or other errors
      if (response.status === 429) {
        return NextResponse.json(
          { error: "Rate limited. Please try again later.", balance: 0 },
          { status: 429 }
        );
      }
      throw new Error(`API responded with status: ${response.status}`);
    }

    const balanceText = await response.text();
    const balance = parseInt(balanceText, 10);

    if (isNaN(balance)) {
      throw new Error("Invalid balance received");
    }

    return NextResponse.json({
      address,
      balance, // in satoshis
      btc: balance / 100000000,
    });
  } catch (error) {
    console.error("Failed to fetch BTC balance:", error);
    return NextResponse.json(
      { 
        error: "Failed to fetch balance",
        balance: 0,
        btc: 0
      },
      { status: 500 }
    );
  }
}
