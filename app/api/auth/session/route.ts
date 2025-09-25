export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "auth-token";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const idToken: string | undefined = body?.idToken;
        if (!idToken) {
            return NextResponse.json(
                { ok: false, message: "idToken required" },
                { status: 400 }
            );
        }

        const encoded = encodeURIComponent(idToken);
        const isProd = process.env.NODE_ENV === "production";
        const res = NextResponse.json(
            { ok: true, message: "session created" },
            { status: 200 }
        );

        res.cookies.set({
            name: COOKIE_NAME,
            value: encoded,
            httpOnly: true,
            secure: isProd,
            sameSite: "lax",
            path: "/",
            maxAge: COOKIE_MAX_AGE,
        });

        console.log(
            "[/api/auth/session] cookie set (httpOnly):",
            COOKIE_NAME,
            "secure=",
            isProd
        );
        return res;
    } catch (err: any) {
        console.error(
            "[/api/auth/session] unexpected ERROR:",
            err?.stack || err
        );
        return NextResponse.json(
            {
                ok: false,
                message: "Internal Server Error",
                detail: err?.message || String(err),
            },
            { status: 500 }
        );
    }
}
