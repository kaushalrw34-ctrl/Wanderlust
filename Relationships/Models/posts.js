
const mongoose = require("mongoose");
const { Schema } = mongoose;

main()
.then(() => console.log("connection successful"))
.catch((err) => console.log(err));

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/relationDemo");
}

const userSchema = new Schema({
    username: String,
    email: String
});

const postSchema = new Schema({
    content: String,
    likes: Number,
    user: {
        type: Schema.Types.ObjectId,
        ref:"user"   
    }
});

const Post = mongoose.model("Post", postSchema);


// PRE DELETE MIDDLEWARE
userSchema.pre("findOneAndDelete", async function () {
    const user = await this.model.findOne(this.getFilter());

    if (user) {
        await Post.deleteMany({
            user: user._id
        });

        console.log("Associated posts deleted");
    }
});


// POST DELETE MIDDLEWARE
userSchema.post("findOneAndDelete", function (deletedUser) {
    if (deletedUser) {
        console.log("User deleted successfully");
    }
});


const User = mongoose.model("User", userSchema);

const addData = async () => {
    let user1 = new User({
        username: "rahulkumar",
        email: "rahul@gmail.com",
    });

    let post1 = new Post({
        content: "Hello World!",
        likes: 7,
    });

    post1.user = user1;

    await user1.save();
    await post1.save();
};


// DELETE USER AND ASSOCIATED POSTS
const deleteUser = async () => {
    let result = await User.findOneAndDelete({
        username: "rahulkumar"
    });

    console.log(result);
};


// Execute only one function at a time

// addData();
deleteUser();
