require("dotenv").config();
const express = require("express");

const { connectRabbitMQ } = require("../shared/rabbitmq/connection");
const { setupExchange, EXCHANGE_NAME } = require("../shared/rabbitmq/exchange");
const { getChannel } = require("../shared/rabbitmq/connection");
const connectDB = require("./config/db");

const app = express();
app.use(express.json());
connectDB();

async function startServer() {
  await connectRabbitMQ();
  await setupExchange();

  app.post("/create-user", async (req, res) => {
    const { name, email } = req.body;

    const user = {
      id: Date.now(),
      name,
      email,    
    };

    // 🔥 SEND EVENT
    const channel = getChannel();

    channel.publish(
      EXCHANGE_NAME,
      "user.created", // routing key
      Buffer.from(JSON.stringify(user)),
        { persistent: true }
    );

    console.log("📤 Event Sent: user.created", user);

    res.json({ message: "User created", user });
  });

  app.listen(3001, () => {
    console.log("🚀 User Service running on port 3001");
  });
}

startServer();