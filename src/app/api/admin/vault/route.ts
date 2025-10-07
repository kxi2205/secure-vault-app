import clientPromise from "../../../../lib/mongodb";
import { NextResponse } from "next/server";

// Admin endpoint to view ALL vault items (encrypted)
// This demonstrates what a server admin would see in the database
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("secure-vault-app");
    const col = db.collection("vault");

    // Fetch all vault items (simulating admin database access)
    const items = await col
      .find({})
      .sort({ updatedAt: -1 })
      .limit(50) // Limit for demo purposes
      .toArray();

    // Return items as they are stored in the database
    // Note: Only ciphertext, iv, userId, and timestamps - NO PLAINTEXT!
    return NextResponse.json({ 
      ok: true, 
      items: items.map(item => ({
        _id: item._id.toString(),
        userId: item.userId,
        ciphertext: item.ciphertext,
        iv: item.iv,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      }))
    });
  } catch (error) {
    console.error("Admin API error:", error);
    return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 });
  }
}
