// lib/redis.js
import { createClient } from "redis";

const client = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

client.on("error", (err) => console.error("Redis Client Error", err));

let redisClient;

export async function getRedisClient() {
  if (!redisClient) {
    redisClient = client;
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
  }
  return redisClient;
}
