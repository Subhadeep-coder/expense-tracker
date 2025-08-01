import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import arcjet, { detectBot, slidingWindow } from "@arcjet/next";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

const aj = arcjet({
  key: process.env.ARCJET_KEY!,

  rules: [
    slidingWindow({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only

      interval: 60, // tracks requests across a 60 second sliding window

      max: 10, // allow a maximum of 10 requests
    }),

    detectBot({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only

      allow: [], // "allow none" will block all detected bots
    }),
  ],
});

const ajProtectedPOST = async (req: Request, res: Response) => {
  // Protect with Arcjet

  const decision = await aj.protect(req);

  // console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    if (decision.reason.isRateLimit()) {
      return NextResponse.json({ error: "Too Many Requests" }, { status: 429 });
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  // Then call the original handler

  return handler(req, res);
};

export { handler as GET, ajProtectedPOST as POST };
