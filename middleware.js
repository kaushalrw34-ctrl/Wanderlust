
const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const ExpressError = require("./Utils/ExpressError.js");
const { reviewSchema } = require("./schema.js");

// Authentication Middleware
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in!");
        return res.redirect("/login");
    }

    next();
};

// Save Redirect URL
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }

    next();
};

// Listing Owner Middleware
module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;

    console.log("IS OWNER MIDDLEWARE ID:", id);

    if (!id || id === "undefined") {
        req.flash("error", "Invalid listing ID!");
        return res.redirect("/listings");
    }

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    if (!listing.owner || !req.user ||
        !listing.owner.equals(req.user._id)) {
        req.flash("error", "You are not the owner of this listing!");
        return res.redirect(`/listings/${id}`);
    }

    next();
};

// Review Validation Middleware
module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);

    if (error) {
        const errMsg = error.details
            .map((el) => el.message)
            .join(",");

        throw new ExpressError(400, errMsg);
    }

    next();
};

// Review Author Middleware
module.exports.isReviewAuthor = async (req, res, next) => {
    const { id, reviewId } = req.params;

    if (!id || !reviewId) {
        req.flash("error", "Invalid review or listing ID!");
        return res.redirect("/listings");
    }

    const review = await Review.findById(reviewId);

    if (!review) {
        req.flash("error", "Review not found!");
        return res.redirect(`/listings/${id}`);
    }

    if (
        !review.author ||
        !req.user ||
        !review.author.equals(req.user._id)
    ) {
        req.flash("error", "You are not the author of this review!");
        return res.redirect(`/listings/${id}`);
    }

    next();
};
