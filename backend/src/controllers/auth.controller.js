import User from "../models/User.js";
import { hashPassword, comparePassword } from "../utils/hash.js";
import { signToken } from "../utils/jwt.js";
import { ok, fail } from "../utils/response.js";

// ✅ REGISTER
export const register = async (req, res, next) => {
  try {
    const { name, email, password, location } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return fail(res, "Email already registered", 400);
    }

    const user = await User.create({
      name,
      email,
      password: await hashPassword(password),
      location,
      role: "user", // normal signup always user
    });

    const token = signToken({ id: user._id, email: user.email, role: user.role });

    return ok(
      res,
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role, // ✅ added
          location: user.location,
        },
      },
      "Registered",
      201
    );
  } catch (e) {
    next(e);
  }
};

// ✅ LOGIN
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return fail(res, "Invalid credentials", 401);

    const match = await comparePassword(password, user.password);
    if (!match) return fail(res, "Invalid credentials", 401);

    const token = signToken({ id: user._id, email: user.email, role: user.role });

    return ok(
      res,
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role, // ✅ added
          location: user.location,
        },
      },
      "Logged in"
    );
  } catch (e) {
    next(e);
  }
};