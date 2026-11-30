import amqplib from "amqplib";

export let channel, connection;

export async function connectToRabbitMQ() {
    if (channel) return channel;

    try {
        connection = await amqplib.connect(process.env.RABBITMQ_URL);
        console.log("Connected to RabbitMQ");

        // CloudAMQP idle TLS connections drop with ECONNRESET — handle gracefully
        // so the process doesn't crash; next publishToQueue call will reconnect
        connection.on("error", (err) => {
            console.warn("RabbitMQ connection error (auth):", err.message);
            connection = null;
            channel = null;
        });
        connection.on("close", () => {
            console.warn("RabbitMQ connection closed (auth) — will reconnect on next publish");
            connection = null;
            channel = null;
        });

        channel = await connection.createChannel();

        channel.on("error", (err) => {
            console.warn("RabbitMQ channel error (auth):", err.message);
            channel = null;
        });
        channel.on("close", () => {
            console.warn("RabbitMQ channel closed (auth)");
            channel = null;
        });
    } catch (error) {
        console.error("Failed to connect to RabbitMQ:", error);
    }
}

export async function publishToQueue(queueName, data = {}) {
    if (!channel || !connection) {
        await connectToRabbitMQ();
    }

    // channel null-guard: agar reconnect ke baad bhi unavailable ho to crash mat karo
    if (!channel) {
        console.warn(`publishToQueue: channel unavailable, skipping queue: ${queueName}`);
        return;
    }

    await channel.assertQueue(queueName, { durable: true });

    //rabbitMQ transfer the data in buffer format to the queue binary format
    channel.sendToQueue(queueName, Buffer.from(JSON.stringify(data)));
    console.log(`Message published to queue: ${queueName}`);
}

export async function subscribeToQueue(queueName, callback) {
    if (!channel || !connection) {
        await connectToRabbitMQ();
    }
    await channel.assertQueue(queueName, { durable: true });

    channel.consume(queueName, async (msg) => {
        if (msg !== null) {
            const data = JSON.parse(msg.content.toString());
            await callback(data);
            channel.ack(msg);
        }
    });
}
