require("dotenv").config();

const mongoose = require("mongoose");
const { connectRabbitMQ, getChannel } = require("../shared/rabbitmq/connection");
const { setupExchange, EXCHANGE_NAME } = require("../shared/rabbitmq/exchange");

const QUEUE_NAME = "analytics_queue";

//mongo Schema
const eventSchema = new mongoose.Schema({
    type: String,
    data: Object,
    createdAt: { type: Date, default: Date.now },
});

const Event = mongoose.model("Event", eventSchema);

async function startConsumer() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    //RabbitMQ connection
    await connectRabbitMQ();
    await setupExchange();

    const channel = getChannel();

    await channel.assertQueue(QUEUE_NAME, { durable: true });
    channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, "user.created");

    console.log("✅ Analytics Service waiting for messages...");

    channel.consume(QUEUE_NAME, async (msg) => {
        if (msg !== null) {
            const data = JSON.parse(msg.content.toString());
            console.log("📥 Analytics Received:", data);

            await Event.create({
                type: "user.created",
                data,
            });

            console.log("✅ Event stored in MongoDB");
            
            channel.ack(msg);
        }
    })
}
startConsumer();