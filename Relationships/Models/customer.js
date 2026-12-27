
const mongoose = require("mongoose");
const { Schema } = mongoose;

main()
    .then(() => console.log("connection successful"))
    .catch((err) => console.log(err));

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/relationshipDemo");
}

const orderSchema = new Schema({
    items: String,
    price: Number,
});

const customerSchema = new Schema({
    name: String,
    orders: [
        {
            type: Schema.Types.ObjectId,
            ref: "Order",
        },
    ],
});

const Order = mongoose.model("Order", orderSchema);

// PRE DELETE MIDDLEWARE
customerSchema.pre("findOneAndDelete", async function () {
    const customer = await this.model.findOne(this.getFilter());

    if (customer) {
        await Order.deleteMany({
            _id: { $in: customer.orders }
        });
        console.log("Associated orders deleted");
    }
});

// POST DELETE MIDDLEWARE
customerSchema.post("findOneAndDelete", async function (deletedCustomer) {
    if (deletedCustomer) {
        console.log("Customer deleted successfully");
    }
});

const Customer = mongoose.model("Customer", customerSchema);


// ADD CUSTOMER
const addCustomer = async () => {
    let cust1 = new Customer({
        name: "Rahul Kumar",
    });

    let order1 = await Order.findOne({ items: "Chips" });
    let order2 = await Order.findOne({ items: "Chocolate" });

    if (order1) cust1.orders.push(order1._id);
    if (order2) cust1.orders.push(order2._id);

    let result = await cust1.save();
    console.log(result);
};


// ADD ORDERS
const addOrders = async () => {
    let res = await Order.insertMany([
        { items: "Samosa", price: 12 },
        { items: "Chips", price: 10 },
        { items: "Chocolate", price: 40 },
    ]);

    console.log(res);
};


// DELETE CUSTOMER AND ASSOCIATED ORDERS
const deleteCustomer = async () => {
    let result = await Customer.findOneAndDelete({
        name: "Rahul Kumar",
    });

    console.log(result);
};


// Execute only one function at a time

// addOrders();
// addCustomer();
deleteCustomer();
