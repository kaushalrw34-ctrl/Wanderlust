
const express = require("express");
const router = express.Router();

const wrapAsync = require("../Utils/wrapAsync.js");
const passport = require("passport");

const { saveRedirectUrl } = require("../middleware.js");

const userController = require("../controllers/users.js");

// Signup Routes
router.route("/signup")
.get(
    userController.renderSignupForm
)
.post(
    wrapAsync(userController.signup)
);

// Login Routes
router.route("/login")
.get(
    userController.renderLoginForm
)
.post(
    saveRedirectUrl,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    (req, res) => {
        req.flash(
            "success",
            "Welcome to Wanderlust! You are logged in!"
        );

        res.redirect(res.locals.redirectUrl || "/listings");
    }
);

// Logout Route
router.get(
    "/logout",
    (req, res, next) => {
        req.logout((err) => {
            if (err) {
                return next(err);
            }

            req.flash("success", "You are logged out!");
            res.redirect("/listings");
        });
    }
);

module.exports = router;
