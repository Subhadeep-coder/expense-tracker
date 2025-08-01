import { withAuth } from "next-auth/middleware";

export default withAuth(
  function middleware(req) {
    // Add any additional middleware logic here if needed
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  },
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/expenses/:path*",
    "/todos/:path*",
    "/calendar/:path*",
    "/analytics/:path*",
    "/api/expenses/:path*",
    "/api/todos/:path*",
    "/api/ai/:path*",
  ],
};
