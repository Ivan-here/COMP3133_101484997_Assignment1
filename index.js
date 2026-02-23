
const express = require("express");
const { ApolloServer } = require("apollo-server-express");
const typeDefs = require("./graphql/typeDefs");
const resolvers = require("./graphql/resolvers");
const connectDb = require("./conf/db");

async function startServer() {
    await connectDb();

    const app = express();
    app.use(express.json({ limit: "10mb" }));

    const server = new ApolloServer({
        typeDefs,
        resolvers,
    });

    await server.start();
    server.applyMiddleware({ app, path: "/graphql" });

    app.listen(4000, () =>
        console.log("Server running at http://localhost:4000/graphql")
    );
}

startServer();