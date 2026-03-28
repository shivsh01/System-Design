const { getChannel } = require("./connection");

const EXCHANGE_NAME = "event_exchange";

async function setupExchange() {
  const channel = getChannel();

  await channel.assertExchange(EXCHANGE_NAME, "topic", {
    durable: true,
  });

  console.log("✅ Exchange created");
}

module.exports = {
  setupExchange,
  EXCHANGE_NAME,
};