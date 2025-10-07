import clientPromise from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export async function GET(req: Request) {
  try {
    const userId = req.headers.get("x-user-id");
    if (!userId) return NextResponse.json({ error: "Missing user id" }, { status: 401 });

    const client = await clientPromise;
    const db = client.db("secure-vault-app");
    const col = db.collection("vault");

    const items = await col.find({ userId }).sort({ updatedAt: -1 }).toArray();
    return NextResponse.json({ ok: true, items });
  } catch (error) {
    console.error("GET vault error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = req.headers.get("x-user-id");
    if (!userId) return NextResponse.json({ error: "Missing user id" }, { status: 401 });

    const body = await req.json();
    const { ciphertext, iv } = body;
    if (!ciphertext || !iv) return NextResponse.json({ error: "Missing ciphertext/iv" }, { status: 400 });

    const client = await clientPromise;
    const db = client.db("secure-vault-app");
    const col = db.collection("vault");

    // Only store encrypted data - no plaintext metadata
    const res = await col.insertOne({ userId, ciphertext, iv, createdAt: new Date(), updatedAt: new Date() });
    return NextResponse.json({ ok: true, id: res.insertedId.toString() });
  } catch (error) {
    console.error("POST vault error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const userId = req.headers.get("x-user-id");
    if (!userId) return NextResponse.json({ error: "Missing user id" }, { status: 401 });

    const body = await req.json();
    const { id, ciphertext, iv } = body;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    const client = await clientPromise;
    const db = client.db("secure-vault-app");
    const col = db.collection("vault");

    const _id = new ObjectId(id);
    const existing = await col.findOne({ _id, userId });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Only store encrypted data - no plaintext metadata
    await col.updateOne({ _id }, { $set: { ciphertext, iv, updatedAt: new Date() } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PUT vault error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const userId = req.headers.get("x-user-id");
    if (!userId) return NextResponse.json({ error: "Missing user id" }, { status: 401 });

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    const client = await clientPromise;
    const db = client.db("secure-vault-app");
    const col = db.collection("vault");

    const _id = new ObjectId(id);
    const res = await col.deleteOne({ _id, userId });
    if (res.deletedCount === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE vault error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
