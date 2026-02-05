import express from "express";
import dotenv from 'dotenv'
import connectDB from "./database/connectDB.js"
import userRouter from './routes/user.route.js'
import cors from 'cors'
import chatrouter from "./routes/chat.route.js";


dotenv.config()
const PORT = process.env.PORT

const app = express();

connectDB();

app.use(express.json());
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
  }))
app.get('/' , (req, res) => {
    res.status(200).send("Server is Running")
})

app.use('/api/v1',userRouter)
app.use('/api/v1',chatrouter)

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});