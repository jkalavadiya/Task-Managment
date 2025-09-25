import { NextResponse } from "next/server";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase"; // must be client SDK init, watch out!

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json(
                { message: "Email and password are required" },
                { status: 400 }
            );
        }

        const userCredential = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );
        const user = userCredential.user;
        const idToken = await user.getIdToken();

        const response = NextResponse.json({
            user: {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
            },
        });

        response.cookies.set({
            name: "auth-token",
            value: idToken,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });

        return response;
    } catch (error: any) {
        console.error("Login error:", error); // check logs!
        return NextResponse.json(
            { message: error.message || "Authentication failed" },
            { status: 401 }
        );
    }
}
