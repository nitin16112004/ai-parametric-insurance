import { verifyToken } from "../utils/jwt.js";
import { fail } from "../utils/response.js";

export const auth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return fail(res, "Unauthorized", 401);
    }

    const decoded = verifyToken(token); // should include id, email, role
    if (!decoded?.id) {
      return fail(res, "Invalid token payload", 401);
    }

    // normalize user object for whole app
    req.user = {
      ...decoded,
      _id: decoded.id,
      id: decoded.id,
    };

    next();
  } catch {
    return fail(res, "Invalid token", 401);
  }
};