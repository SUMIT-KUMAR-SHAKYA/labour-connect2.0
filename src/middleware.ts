import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const response = NextResponse.next();
    
    // Force browser to bypass cache & edge servers so local auth verification executes perfectly
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
    
    return response;
}

export const config = {
    matcher: "/((?!api|_next/static|_next/image|images|favicon.ico).*)",
};
