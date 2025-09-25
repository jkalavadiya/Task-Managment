//// app/api/projects/route.ts
//import { NextRequest, NextResponse } from "next/server";
//import { adminAuth, adminDb } from "@/lib/firebase-admin";

///**
// * Helper: verify auth token stored in cookie `auth-token`
// * The cookie value is expected to be encodeURIComponent(idToken).
// */
//async function verifyAuthToken(req: NextRequest) {
//    const raw = req.cookies.get("auth-token")?.value;
//    if (!raw)
//        throw { status: 401, message: "No authentication token provided" };

//    const idToken = decodeURIComponent(raw);
//    try {
//        const decoded = await adminAuth.verifyIdToken(idToken);
//        return decoded; // contains uid, email, etc.
//    } catch (err: any) {
//        console.error("verifyAuthToken failed:", err);
//        throw { status: 401, message: "Invalid or expired token" };
//    }
//}

///**
// * GET /api/projects
// *
// * Behavior:
// * - By default: verify cookie -> use decoded.uid to fetch projects
// * - Dev-only fallback: if NODE_ENV !== 'production' you may pass x-dev-uid header
// *   to bypass verification for quick local testing.
// */
//export async function GET(req: NextRequest) {
//    try {
//        // Dev-only bypass: helpful for quick local testing (INSECURE — do NOT use in prod)
//        const devUidHeader = req.headers.get("x-dev-uid");
//        let uid: string | undefined;

//        if (process.env.NODE_ENV !== "production" && devUidHeader) {
//            uid = devUidHeader;
//            console.log("[GET /api/projects] using dev uid from header:", uid);
//        } else {
//            // Secure path: read cookie and verify token
//            const decoded = await verifyAuthToken(req);
//            uid = decoded.uid;
//            console.log("[GET /api/projects] verified uid:", uid);
//        }

//        if (!uid) {
//            return NextResponse.json(
//                { ok: false, message: "Unauthorized" },
//                { status: 401 }
//            );
//        }

//        // Fetch projects for this uid
//        const projectsSnapshot = await adminDb
//            .collection("projects")
//            .where("userId", "==", uid)
//            .orderBy("createdAt", "desc")
//            .get();

//        const projects = projectsSnapshot.docs.map((doc) => ({
//            id: doc.id,
//            ...doc.data(),
//        }));

//        return NextResponse.json({ ok: true, data: projects }, { status: 200 });
//    } catch (err: any) {
//        console.error("GET /api/projects error:", err);
//        const status = err?.status || 500;
//        const message = err?.message || "Internal Server Error";
//        return NextResponse.json({ ok: false, message }, { status });
//    }
//}
