
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
    .then(() => {
        console.log("Connected to DB");
        return initDB();
    })
    .catch((err) => {
        console.log(err);
    });

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    try {
        const user = await User.findOne({});

        if (!user) {
            console.log("Please signup first to create a user!");
            return;
        }

        const listings = initData.data.map((obj) => ({
            ...obj,
            owner: user._id,
        }));

        await Listing.insertMany(listings);

        console.log("Sample listings initialized successfully!");
    } catch (err) {
        console.log("Initialization Error:", err);
    } finally {
        await mongoose.connection.close();
    }
};

initDB();
