const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const db = require("./db");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3") (session);

const app = express();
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
// Start server
app.listen(PORT, () => {
    console.log(`Emmanuel Tech server running on port ${PORT}`);
});