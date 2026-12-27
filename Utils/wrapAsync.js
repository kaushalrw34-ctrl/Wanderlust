
function wrapAsync(fn) {
    return (req, res, next) => {
        if (typeof fn !== "function") {
            return next(new Error("wrapAsync expected a function"));
        }

        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

module.exports = wrapAsync;
