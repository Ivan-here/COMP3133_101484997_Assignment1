const mongoose = require("mongoose");

module.exports = async function connectDb() {
    mongoose.set("strictQuery", true);
    await mongoose.connect("mongodb+srv://admin:admin@cluster0.pr9ljgt.mongodb.net/comp3133_101484997_Assigment1?appName=Cluster0");
    console.log("MongoDB connected");
};