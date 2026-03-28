const { connectRabbitMQ, getChannel } = require("../shared/rabbitmq/connection");
const { setupExchange, EXCHANGE_NAME } = require("../shared/rabbitmq/exchange");

const MAIN_QUEUE = "notification_queue";
const DLQ = "notification_dlq";
const RETRY_QUEUE = "notification_retry_queue";

async function startConsumer() {
    await connectRabbitMQ();
    await setupExchange();

    const channel = getChannel();
    
    channel.prefetch(1);
    // DLQ create
    await channel.assertQueue(DLQ, { durable: true });


    await channel.assertQueue(RETRY_QUEUE, {
        durable: true,
        arguments: {
            "x-dead-letter-exchange": "",
            "x-dead-letter-routing-key": MAIN_QUEUE,
            "x-message-ttl": 5000, 
        },
    });
    // Main Queue with DLQ config
    await channel.assertQueue(MAIN_QUEUE, {
        durable: true,
        arguments: {
            "x-dead-letter-exchange": "", 
            "x-dead-letter-routing-key": DLQ,
        },
    });

    await channel.bindQueue(MAIN_QUEUE, EXCHANGE_NAME, "user.*");

    console.log("Notification Service with Retry + DLQ...");

    channel.consume(MAIN_QUEUE, async (msg) => {
        if (msg !== null) {
            const data = JSON.parse(msg.content.toString());

            try {
                console.log("Processing:", data);

                // Simulate failure (test ke liye)
                if (Math.random() < 0.5) {
                    throw new Error("Random email failure");
                }

                console.log(`Email sent to ${data.email}`);

                channel.ack(msg);

            } catch (error) {
                console.log("Error:", error.message);

                const retries = msg.properties.headers["x-retry"] || 0;

                if (retries < 3) {
                    console.log(`Retrying... attempt ${retries + 1}`);

                    channel.sendToQueue(
                        RETRY_QUEUE,
                        Buffer.from(JSON.stringify(data)),
                        {
                            headers: {
                                "x-retry": retries + 1,
                            },
                            persistent: true,
                        }
                    );

                    channel.ack(msg);

                } else {
                    console.log(" Sending to DLQ");

                    channel.nack(msg, false, false); 
                }
            }
        }
    });
}

startConsumer();