import clientPromise from "../../../../lib/mongodb";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;
    if (!email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("secure-vault-app");
    const users = db.collection("users");

    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: "User exists" }, { status: 409 });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    // store salt for client-side key derivation (it's random per user)
    const cryptoSalt = randomBytes(16);
    const cryptoSaltArr = Array.from(cryptoSalt);

    const res = await users.insertOne({ email, passwordHash: hash, cryptoSalt: cryptoSaltArr, createdAt: new Date() });

    return NextResponse.json({ ok: true, id: res.insertedId.toString() });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
