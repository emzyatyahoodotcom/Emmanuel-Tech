const express = require("express");
const path = require("path");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const db = require("./db");
const fs = require("fs");
const crypto = require("crypto");
require("dotenv").config();


const emailTemplate = fs.readFileSync(path.join(__dirname, "email-templates", "password-reset.html"), "utf8");

const session = require("express-session");
const SQLiteStore = require("connect-sqlite3") (session);

const app = express();
app.use(cors({
    origin: "http://127.0.0.1:5500"
}))
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    store: new SQLiteStore({
        db: "sessions.db",
        dir: __dirname
    }),
    secret: process.env.SESSION_SECRET || "development-only-secret",
    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}))

app.get("/home.html", (req, res) => {
    if (!req.session.userId) {
        return res.redirect("/");
    }

    res.sendFile(path.join(__dirname, "..", "public", "home.html"));
});
// Serve the frontend website
app.use(express.static(path.join(__dirname, "..", "public")));

// Registration endpoint
app.post("/register", async (req, res) => {

    try {
        // Get information from the registration form
        const {
            fullName,
            email,
            phone,
            password,
            confirmPassword,
            terms
        } = req.body;

        // Check required fields
        if (!fullName || !email || !phone || !password || !confirmPassword) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        // Check password confirmation
        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match."
            });
        }

        // Check password length
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        // Check Terms and Conditions
        if (!(terms === true || terms === "true" || terms === "on")) {
            return res.status(400).json({
                message: "You must accept the Terms and Conditions."
            });
        }

        // Prepare user information
        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Save user information in SQLite
        db.run(
            `INSERT INTO users
            (full_name, email, phone, password_hash)
            VALUES (?, ?, ?, ?)`,
            [cleanName, cleanEmail, cleanPhone, hashedPassword],
            function (err) {

                if (err) {
                    if (err.code === "SQLITE_CONSTRAINT") {
                        return res.status(409).json({
                            message: "This email is already registered."
                        });
                    }

                    console.error("Registration error:", err.message);

                    return res.status(500).json({
                        message: "Something went wrong during registration."
                    });
                }

                return res.status(201).json({
                    message: "Account created successfully!",
                    userId: this.lastID
                });
            }
        );

    } catch (error) {
        console.error("Server error:", error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
});

// Login endpoint
console.log("login endpoint is being registered.");
app.post("/login", async (req, res) => {
    console.log("POST/login reached.");
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter your email and password."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        db.get(
            "SELECT * FROM users WHERE email = ?",
            [cleanEmail],
            async (err, user) => {
                if (err) {
                    console.error("Login database error:", err.message);
                    return res.status(500).json({
                        message: "Something went wrong."
                    });
                }

                if (!user) {
                    return res.status(404).json({
                        message: "Account not found. Please create an account."
                    });
                }

                const passwordMatches = await bcrypt.compare(
                    password,
                    user.password_hash
                );

                if (!passwordMatches) {
                    return res.status(401).json({
                        message: "Incorrect email or password."
                    });
                }

               req.session.regenerate((err) => {

    if (err) {
        console.error("Session error:", err);

        return res.status(500).json({
            message: "Could not create login session."
        });
    }

    req.session.userId = user.id;

    req.session.save((err) => {

        if (err) {
            console.error("Session save error:", err);

            return res.status(500).json({
                message: "Could not save login session."
            });
        }

        return res.status(200).json({
            message: "Login successful!",
            userId: user.id
        });

    });
});

    }
);
} catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
});
// logout endpoint
app.post("/logout", (req, res) => {
    req.session.destroy((err) => {

        if (err) {
            console.error("Logout error:", err);

            return res.status(500).json({
                messsage: "could not logout."
            });
        }
        res.clearCookie("connect.sid");

        return res.status(200).json({
        message: "Logged out successfully."
    });
    });
});
                 /* forgotpassword */
app.post("/forgot-password", (req, res) => {

    //receives the email from the frontend
    const email = req.body.email;

    //check that an email was supplied
    if (!email || typeof email !== "string") {
        return res.status(400).json({
            message: "Please provide a valid email address."
        });
    }

    //search the user's table
    db.get(
        "SELECT id FROM users WHERE LOWER(email) = LOWER(?)",
        [email.trim()],
        (err, user) => {

            //handle database error
            if (err) {
                console.error("Database error:", err);

                return res.status(500).json({
                    message: "Somthing went wrong. Please try again."
                });
            }
            if (!user) {
                return res.status(200).json({
                    message: "If an account exists with the email, a reset link will be sent."
                });
            }
            //generate 32 secure random bytes
            const resetToken = crypto.randomBytes(32).toString("hex");

            const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

            // 15 minutes in milliseconds
            const expiresAt = Date.now() + 15 * 60 * 1000; 

            //password reset table
            db.run(
    `INSERT INTO password_resets (
        user_id,
        token_hash,
        expires_at
    )
    VALUES (?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
        token_hash = excluded.token_hash,
        expires_at = excluded.expires_at`,
    [user.id, hashedToken, expiresAt],
    async (err) => {
        if (err) {
            console.error("Password reset database error:", err);
            return res.status(500).json({
                message: "Something went wrong. Please try again."
            });
        }

        const resetLink = `https://emmanuel-tech.onrender.com/reset-password.html?token=${resetToken}`;

        const emailHtml = emailTemplate.replace(
            "{{RESET_LINK}}",
            resetLink
        );

        try {
            const emailResponse = await fetch(
                "https://api.brevo.com/v3/smtp/email",
                {
                    method: "POST",
                    headers: {
                        "api-key": process.env.BREVO_API_KEY,
                        "Content-Type": "application/json",
                        "accept": "application/json"
                    },
                    body: JSON.stringify({
                        sender: {
                            name: "Emmanuel Tech",
                            email: "osikhenaemmanuel96@gmail.com"
                        },
                        to: [
                            { email: email.trim() }
                        ],
                        subject: "Emmanuel Tech - Password Reset",
                        htmlContent: emailHtml
                    })
                }
            );

            const emailResult = await emailResponse.json();

            if (!emailResponse.ok) {
                console.error("Email sending failed:", emailResult);
            } else {
                console.log("Reset email accepted:", emailResult.messageId);
            }

        } catch (error) {
            console.error("Email sending failed:", error);
        }

        return res.status(200).json({
            message: "If an account exists with this email, a reset link will be sent."
        });
    }
);
        }
    );
});

app.post("/reset-password", (req, res) => {
    const { token, password } = req.body;

    if (
        typeof token !== "string" || !token ||
        typeof password !== "string" ||
        password.length < 8
    ) {
        return res.status(400).json({
            message: "Please provide a valid token and a password of at least 8 characters."
        });
    }

    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    db.get(
        `SELECT user_id FROM password_resets
         WHERE token_hash = ? AND expires_at > ?`,
        [hashedToken, Date.now()],
        (err, resetRecord) => {

            if (err) {
                console.error("Token lookup error:", err);
                return res.status(500).json({
                    message: "Something went wrong."
                });
            }

            if (!resetRecord) {
                return res.status(400).json({
                    message: "This reset link is invalid or has expired."
                });
            }

            bcrypt.hash(password, 10, (err, hashedPassword) => {

                if (err) {
                    console.error("Password hashing error:", err);
                    return res.status(500).json({
                        message: "Something went wrong."
                    });
                }

                db.run(
                    "UPDATE users SET password_hash = ? WHERE id = ?",
                    [hashedPassword, resetRecord.user_id],
                    function (err) {

                        if (err) {
                            console.error("Password update error:", err);
                            return res.status(500).json({
                                message: "Unable to update your password."
                            });
                        }

                        if (this.changes === 0) {
                            return res.status(400).json({
                                message: "User account could not be found."
                            });
                        }

                        db.run(
                            "DELETE FROM password_resets WHERE user_id = ?",
                            [resetRecord.user_id],
                            (deleteErr) => {

                                if (deleteErr) {
                                    console.error("Token deletion error:", deleteErr);
                                    return res.status(500).json({
                                        message: "Password changed, but reset token cleanup failed."
                                    });
                                }

                                return res.status(200).json({
                                    message: "Password reset successfully. You can now log in."
                                });
                            }
                        );
                    }
                );
            });
        }
    );
});
// Start server
app.listen(PORT, () => {
    console.log(`Emmanuel Tech server running on port ${PORT}`);
});