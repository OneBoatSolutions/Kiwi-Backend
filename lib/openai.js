import OpenAI from "openai";
import dotenv from 'dotenv'

dotenv.config()


if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is missing");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_URL
});

export default openai;
