import express from 'express'
import auth from '../middleware/auth.middleware.js';
import { chatWithAI, getChatById, getChatTitles } from '../controller/chat.controller.js';

const chatrouter = express.Router()

chatrouter.post('/user/chat', auth,chatWithAI)
chatrouter.get('/user/chat',auth,getChatTitles)
chatrouter.get('/user/chat/:chatId',auth,getChatById)


export default chatrouter;

