const amqp = require("amqplib");

let channel;

async function connectRabbitMQ() {
  try {
    const connection = await amqp.connect("amqp://localhost:5672");
    channel = await connection.createChannel();

    console.log("✅ RabbitMQ Connected");

  } catch (error) {
    console.error("❌ RabbitMQ Connection Error:", error);
  }
}

function getChannel() {
  if (!channel) {
    throw new Error("RabbitMQ not connected!");
  }
  return channel;
}

module.exports = {
  connectRabbitMQ,
  getChannel,
};