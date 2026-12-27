
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function restoreImages() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log("Connected to MongoDB");

        let restored = 0;
        let notFound = [];

        for (let obj of initData.data) {
            const result = await Listing.updateOne(
                {
                    title: obj.title,
                    $or: [
                        { image: { $exists: false } },
                        { image: null }
                    ]
                },
                {
                    $set: {
                        image: obj.image
                    }
                }
            );

            if (result.modifiedCount > 0) {
                restored++;
                console.log("Image restored:", obj.title);
            } else if (result.matchedCount === 0) {
                notFound.push(obj.title);
            }
        }

        console.log("--------------------------------");
        console.log("Images restored:", restored);
        console.log("Listings not found:", notFound.length);
        console.log("Restoration completed!");

    } catch (err) {
        console.log("Error restoring images:", err);
    } finally {
        await mongoose.connection.close();
    }
}

restoreImages();
