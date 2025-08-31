const bcrypt = require("bcryptjs");
const users = require("../Models/users");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const { redisClient } = require("../Config/redis");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
  // Add these headers to improve deliverability
  headers: {
    "X-Mailer": "ChatMate Application",
    "X-Priority": "3",
  },
});

const generateToken = (user) => {
  const accessToken = jwt.sign(
    {
      id: user._id,
      email: user.email,
      username: user.username,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: "15m",
    }
  );
  const refreshToken = jwt.sign(
    {
      id: user._id,
      email: user.email,
      username: user.username,
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: "7d",
    }
  );
  return { accessToken, refreshToken };
};
const sendOtp = async (req, res) => {
  try {
    const { email, type = "signup" } = req.body; // type can be 'signup' or 'login'

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email" });
    }

    // Different validation based on type
    if (type === "signup") {
      // For signup: Check if user already exists
      const existingUser = await users.findOne({ email });
      if (existingUser) {
        return res
          .status(400)
          .json({ error: "User with this email already exists" });
      }
    } else if (type === "login" || type === "reset-password") {
      // For login/reset: Check if user exists
      const existingUser = await users.findOne({ email });
      if (!existingUser) {
        return res
          .status(400)
          .json({ error: "No account found with this email" });
      }
    }

    // Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 999999);

    // Store OTP in Redis with different keys for different types
    const normalizedEmail = email.toLowerCase();
    const redisKey = `otp:${type}:${normalizedEmail}`;
    await redisClient.setEx(redisKey, 300, otp.toString()); // 5 minutes

    // Different email content based on type - Professional format to avoid spam
    const emailContent = {
      signup: {
        subject: "✅ ChatMate Email Verification",
        html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>ChatMate Email Verification</title>
                </head>
                <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h1 style="color: #4A90E2; margin: 0; font-size: 28px;">ChatMate</h1>
                            <p style="color: #666; margin: 5px 0;">Real-time Chat Application</p>
                        </div>
                        
                        <h2 style="color: #333; text-align: center; margin-bottom: 20px;">Welcome to ChatMate!</h2>
                        
                        <p style="color: #555; font-size: 16px; line-height: 1.6; text-align: center;">
                            Thank you for joining ChatMate. Please verify your email address to complete your registration.
                        </p>
                        
                        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 8px; margin: 30px 0;">
                            <p style="color: white; margin: 0 0 10px 0; font-size: 18px;">Your Verification Code</p>
                            <h1 style="color: white; font-size: 36px; margin: 0; letter-spacing: 8px; font-weight: bold;">${otp}</h1>
                        </div>
                        
                        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 6px; margin: 20px 0;">
                            <p style="color: #666; margin: 0; font-size: 14px; text-align: center;">
                                ⏰ This verification code expires in <strong>5 minutes</strong>
                            </p>
                        </div>
                        
                        <p style="color: #666; font-size: 14px; line-height: 1.6; text-align: center;">
                            If you didn't create a ChatMate account, please ignore this email.
                        </p>
                        
                        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                        
                        <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
                            © 2025 ChatMate. This is an automated message, please do not reply.
                        </p>
                    </div>
                </body>
                </html>
                `,
      },
      login: {
        subject: "🔐 ChatMate Login Verification",
        html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>ChatMate Login Verification</title>
                </head>
                <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h1 style="color: #4A90E2; margin: 0; font-size: 28px;">ChatMate</h1>
                            <p style="color: #666; margin: 5px 0;">Login Verification</p>
                        </div>
                        
                        <h2 style="color: #333; text-align: center; margin-bottom: 20px;">Secure Login Verification</h2>
                        
                        <p style="color: #555; font-size: 16px; line-height: 1.6; text-align: center;">
                            Someone is trying to log into your ChatMate account. Please use the code below to verify it's you.
                        </p>
                        
                        <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); padding: 30px; text-align: center; border-radius: 8px; margin: 30px 0;">
                            <p style="color: white; margin: 0 0 10px 0; font-size: 18px;">Your Login Code</p>
                            <h1 style="color: white; font-size: 36px; margin: 0; letter-spacing: 8px; font-weight: bold;">${otp}</h1>
                        </div>
                        
                        <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0;">
                            <p style="color: #856404; margin: 0; font-size: 14px; text-align: center;">
                                ⚠️ If this wasn't you, please secure your account immediately
                            </p>
                        </div>
                        
                        <p style="color: #999; font-size: 12px; text-align: center; margin: 30px 0 0 0;">
                            © 2025 ChatMate. This is an automated security message.
                        </p>
                    </div>
                </body>
                </html>
                `,
      },
      "reset-password": {
        subject: "🔑 ChatMate Password Reset",
        html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>ChatMate Password Reset</title>
                </head>
                <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h1 style="color: #4A90E2; margin: 0; font-size: 28px;">ChatMate</h1>
                            <p style="color: #666; margin: 5px 0;">Password Reset Request</p>
                        </div>
                        
                        <h2 style="color: #333; text-align: center; margin-bottom: 20px;">Reset Your Password</h2>
                        
                        <p style="color: #555; font-size: 16px; line-height: 1.6; text-align: center;">
                            You requested to reset your ChatMate account password. Use the verification code below to proceed.
                        </p>
                        
                        <div style="background: linear-gradient(135deg, #dc3545 0%, #fd7e14 100%); padding: 30px; text-align: center; border-radius: 8px; margin: 30px 0;">
                            <p style="color: white; margin: 0 0 10px 0; font-size: 18px;">Password Reset Code</p>
                            <h1 style="color: white; font-size: 36px; margin: 0; letter-spacing: 8px; font-weight: bold;">${otp}</h1>
                        </div>
                        
                        <div style="background-color: #f8d7da; border: 1px solid #f5c6cb; padding: 15px; border-radius: 6px; margin: 20px 0;">
                            <p style="color: #721c24; margin: 0; font-size: 14px; text-align: center;">
                                🛡️ If you didn't request this reset, please ignore this email and secure your account
                            </p>
                        </div>
                        
                        <p style="color: #999; font-size: 12px; text-align: center; margin: 30px 0 0 0;">
                            © 2025 ChatMate. This is an automated security message.
                        </p>
                    </div>
                </body>
                </html>
                `,
      },
    };

    const currentEmailContent = emailContent[type] || emailContent["signup"];

    // Send OTP via email with improved headers
    await transporter.sendMail({
      from: `"ChatMate Support" <${process.env.EMAIL}>`, // Display name
      to: email,
      subject: currentEmailContent.subject,
      html: currentEmailContent.html,
      // Add headers to improve deliverability
      headers: {
        "X-Mailer": "ChatMate v1.0",
        "X-Priority": "3",
        "X-MSMail-Priority": "Normal",
        "Reply-To": process.env.EMAIL,
      },
    });

    return res.status(200).json({
      message: `OTP sent successfully to your email for ${type}`,
      email: email,
      type: type,
    });
  } catch (error) {
    return res
      .status(500)
      .json({
        error: "Failed to send OTP. Please try again.",
        message: error.message,
      });
  }
};

const signup = async (req, res) => {
  try {
    const { email, password, username } = req.body;
    if (!email || !password || !username) {
      return res.status(400).json({ error: "Please fill all the fields" });
    }
    const existingUser = await users.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }
    const usernameExists = await users.findOne({ username });
    if (usernameExists) {
      return res.status(400).json({ error: "Username is already taken" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = crypto.randomInt(100000, 999999);
    const newUser = {
      email,
      username,
      password: hashedPassword,
      otp,
    };
    const redisKey = `otp:signup:${email}`;
    await redisClient.setEx(redisKey, 300, JSON.stringify(newUser)); // Store OTP for 5 minutes
    await transporter.sendMail({
      from: `"ChatMate Support" <${process.env.EMAIL}>`,
      to: email,
      subject: "🔐 ChatMate Signup Verification",
      html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>ChatMate Login Verification</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #4A90E2; margin: 0; font-size: 28px;">ChatMate</h1>
                        <p style="color: #666; margin: 5px 0;">Login Verification</p>
                    </div>
                    <h2 style="color: #333; text-align: center; margin-bottom: 20px;">Secure Login Verification</h2>
                    <p style="color: #555; font-size: 16px; line-height: 1.6; text-align: center;">
                        Someone is trying to log into your ChatMate account. Please use the code below to verify it's you.
                    </p>
                    <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); padding: 30px; text-align: center; border-radius: 8px; margin: 30px 0;">
                        <p style="color: white; margin: 0 0 10px 0; font-size: 18px;">Your Login Code</p>
                        <h1 style="color: white; font-size: 36px; margin: 0; letter-spacing: 8px; font-weight: bold;">${otp}</h1>
                    </div>
                    <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0;">
                        <p style="color: #856404; margin: 0; font-size: 14px; text-align: center;">
                            ⚠️ If this wasn't you, please secure your account immediately
                        </p>
                    </div>
                    <p style="color: #999; font-size: 12px; text-align: center; margin: 30px 0 0 0;">
                        ⏰ This code expires in <strong>5 minutes</strong>.<br>
                        © 2025 ChatMate. This is an automated security message.
                    </p>
                </div>
            </body>
            </html>
            `,
    });

    return res.status(201).json({
      message: "Now please verify your email to complete signup",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ error: "Internal server error", error: error.message });
  }
};

// Step 1: Check password, send OTP
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Please fill all the fields" });
    }
    const user = await users.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ error: "No account found with this email" });
    }
    const checkPassword = await bcrypt.compare(password, user.password);
    if (!checkPassword) {
      return res.status(400).json({ error: "Incorrect password" });
    }
    // Send OTP for login
    const otp = crypto.randomInt(100000, 999999);
    const normalizedEmail = email.toLowerCase();
    const redisKey = `otp:login:${normalizedEmail}`;
    await redisClient.setEx(redisKey, 300, JSON.stringify({ otp })); // 5 minutes
    // Send OTP email (reuse your email template)
    await transporter.sendMail({
      from: `"ChatMate Support" <${process.env.EMAIL}>`,
      to: email,
      subject: "🔐 ChatMate Login Verification",
      html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>ChatMate Login Verification</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #4A90E2; margin: 0; font-size: 28px;">ChatMate</h1>
                        <p style="color: #666; margin: 5px 0;">Login Verification</p>
                    </div>
                    <h2 style="color: #333; text-align: center; margin-bottom: 20px;">Secure Login Verification</h2>
                    <p style="color: #555; font-size: 16px; line-height: 1.6; text-align: center;">
                        Someone is trying to log into your ChatMate account. Please use the code below to verify it's you.
                    </p>
                    <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); padding: 30px; text-align: center; border-radius: 8px; margin: 30px 0;">
                        <p style="color: white; margin: 0 0 10px 0; font-size: 18px;">Your Login Code</p>
                        <h1 style="color: white; font-size: 36px; margin: 0; letter-spacing: 8px; font-weight: bold;">${otp}</h1>
                    </div>
                    <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0;">
                        <p style="color: #856404; margin: 0; font-size: 14px; text-align: center;">
                            ⚠️ If this wasn't you, please secure your account immediately
                        </p>
                    </div>
                    <p style="color: #999; font-size: 12px; text-align: center; margin: 30px 0 0 0;">
                        ⏰ This code expires in <strong>5 minutes</strong>.<br>
                        © 2025 ChatMate. This is an automated security message.
                    </p>
                </div>
            </body>
            </html>
            `,
    });
    return res
      .status(200)
      .json({
        message: "OTP sent to your email. Please verify to complete login.",
      });
  } catch (error) {
    return res
      .status(500)
      .json({ error: "Internal server error", message: error.message });
  }
};

// Step 2: Verify OTP and issue tokens
const verifyOtp = async (req, res) => {
  try {
    const { email, otp, type } = req.body;
    if (!email || !otp || !type) {
      return res
        .status(400)
        .json({ error: "Please provide email, OTP, and type" });
    }

    const normalizedEmail = email.toLowerCase();
    const redisKey = `otp:${type}:${normalizedEmail}`;
    const storedData = await redisClient.get(redisKey);
    if (!storedData) {
      return res.status(400).json({ error: "OTP has expired or is invalid" });
    }

    const parsedData = JSON.parse(storedData);

    // Ensure type consistency in comparison
    if (parsedData.otp.toString() !== otp.toString()) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    if (type === "signup") {
      // Create user in the database
      const { email, username, password } = parsedData;
      const newUser = new users({ email, username, password });
      await newUser.save();

      // Generate tokens
      const { accessToken, refreshToken } = generateToken(newUser);
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      // Clean up Redis key
      await redisClient.del(redisKey);

      return res.status(201).json({
        message: "Signup successful",
        user: {
          id: newUser._id,
          email: newUser.email,
          username: newUser.username,
        },
        token: accessToken,
      });
    } else if (type === "login") {
      // Fetch user from the database
      const user = await users.findOne({ email });
      if (!user) {
        return res
          .status(400)
          .json({ error: "No account found with this email" });
      }

      // Generate tokens
      const { accessToken, refreshToken } = generateToken(user);
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      // Clean up Redis key
      await redisClient.del(redisKey);

      return res.status(200).json({
        message: "Login successful",
        user: {
          id: user._id,
          email: user.email,
          username: user.username,
          avatar: user.avatar || null,
          bio: user.bio || null,
        },
        token: accessToken,
      });
    } else {
      return res.status(400).json({ error: "Invalid type" });
    }
  } catch (error) {
    return res
      .status(500)
      .json({ error: "Internal server error", message: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res
        .status(400)
        .json({ error: "Email, OTP, and new password are required" });
    }
    const user = await users.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ error: "No account found with this email" });
    }
    const redisKey = `otp:reset-password:${email}`;
    const storedOtp = await redisClient.get(redisKey);
    if (!storedOtp || storedOtp !== otp.toString()) {
      return res.status(400).json({ error: "OTP has expired or is invalid" });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    await redisClient.del(redisKey); // Clean up used OTP
    return res
      .status(200)
      .json({
        message:
          "Password reset successful. You can now log in with your new password.",
      });
  } catch (error) {
    return res
      .status(500)
      .json({ error: "Internal server error", message: error.message });
  }
};

const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ error: "No refresh token provided" });
    }
    jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
      async (err, user) => {
        if (err) {
          return res.status(403).json({ error: "Invalid refresh token" });
        }
        const newAccessToken = jwt.sign(
          { id: user.id },
          process.env.JWT_ACCESS_SECRET,
          { expiresIn: "15m" }
        );
        return res.status(200).json({ accessToken: newAccessToken });
      }
    );
  } catch (error) {
    return res
      .status(500)
      .json({ error: "Internal server error", message: error.message });
  }
};

module.exports = {
  signup,
  sendOtp,
  login,
  resetPassword,
  refreshToken,
  verifyOtp,
};
