
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const app = express();

const { cloudinary } = require("./cloudConfig.js");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./Utils/ExpressError.js");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

// Import Routes
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/reviews.js");
const userRouter = require("./routes/user.js");

// MongoDB Connection
const dburl = process.env.ATLASDB_URL;

async function main() {
    await mongoose.connect(dburl, {
        family: 4,
        serverSelectionTimeoutMS: 10000
    });
}

// Basic Configuration
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

// Trust Render Proxy
app.set("trust proxy", 1);

// MongoDB Session Store
const store = MongoStore.create({
    mongoUrl: dburl,
    collectionName: "sessions",
    ttl: 7 * 24 * 60 * 60
});

// Session Configuration
const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    }
};

app.use(session(sessionOptions));
app.use(flash());

// Passport Configuration
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ==========================================
// TEMPORARY DEBUGGING CODE - REMOVE LATER
// ==========================================

app.use((req, res, next) => {
    console.log("========== SESSION CHECK ==========");
    console.log("Session ID:", req.sessionID);
    console.log("Authenticated:", req.isAuthenticated());
    console.log(
        "Username:",
        req.user ? req.user.username : "Not logged in"
    );
    console.log("===================================");

    next();
});

// ==========================================
// COMMON EJS LOCALS AND FLASH MESSAGES
// ==========================================

app.use((req, res, next) => {
    res.locals.currUser = req.user || null;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

// Demo User Route
app.get("/demouser", async (req, res) => {
    let fakeUser = new User({
        email: "student@gmail.com",
        username: "delta-student"
    });

    let registeredUser = await User.register(fakeUser, "helloworld");
    res.send(registeredUser);
});

// Database Test Route
app.get("/test-db", async (req, res) => {
    try {
        const result = await mongoose.connection.db.admin().ping();
        res.send("MongoDB connection is working!");
    } catch (err) {
        console.error("MONGOOSE PING ERROR:", err);
        res.status(500).send("MongoDB connection failed");
    }
});

// Mount Routes
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// 404 Error
app.all("/{*splat}", (req, res, next) => {
    next(new ExpressError(404, "page not found"));
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    let { statusCode = 500 } = err;
    res.status(statusCode).render("error.ejs", { err });
});

// Server
main()
    .then(() => {
        console.log("connected to DB");

        app.listen(8080, () => {
            console.log("server is listening to port 8080");
        });
    })
    .catch((err) => {
        console.log("Database connection failed:", err);
    });
