import { User } from "../models/User.js";
import { signToken } from "../middleware/auth.js";

/**
 * POST /api/auth/signup
 * Registers a new student account and returns a JWT token + user profile.
 */
export async function signup(req, res, next) {
  try {
    const { name, email, password } = req.validatedAuth;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
        errors: { email: "This email is already registered." },
      });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticates an existing student account and returns a JWT token + user profile.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.validatedAuth;

    // Password is excluded by default via select: false
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Logged in successfully.",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user profile.
 */
export async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        createdAt: req.user.createdAt,
      },
    },
  });
}
