import ChatModel from "../models/chat.model.js";
import openai from "../lib/openai.js";

export const chatWithAI = async (req, res) => {
  try {
    const { chatId, message } = req.body;
    const userId = req.user.id;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    let chat;
    if (chatId) {
      chat = await ChatModel.findOne({ _id: chatId, userId });
      if (!chat) {
        return res.status(404).json({ error: "Chat not found" });
      }
    } else {
      chat = await ChatModel.create({
        userId,
        title: message.slice(0, 40),
        messages: [],
      });
    }


    chat.messages.push({
      role: "user",
      content: message,
    });

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      messages: chat.messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
      temperature: 0.7,
      stream: false,
    });

    const assistantMessage = completion.choices[0].message;

    chat.messages.push({
      role: "assistant",
      content: assistantMessage.content,
      tokens: completion.usage?.completion_tokens,
    });

    await chat.save();

    // 5️⃣ Respond
    res.status(200).json({
      chatId: chat._id,
      message: assistantMessage.content,
    });

  } catch (error) {
    console.error("OpenRouter Chat Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getChatTitles = async (req, res) => {
  try {
    const userId = req.user.id; // or req.userId depending on your auth

    const chats = await ChatModel.find({ userId })
      .select("_id title updatedAt")
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      chats,
    });
  } catch (error) {
    console.error("Get chat titles error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat titles",
    });
  }
}



export const getChatById = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id; // from auth middleware

    const chat = await ChatModel.findOne({
      _id: chatId,
      userId, // 🔒 security: user can only access own chats
    }).lean();

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    return res.status(200).json({
      success: true,
      chat: {
        id: chat._id,
        title: chat.title,
        messages: chat.messages,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
      },
    });
  } catch (error) {
    console.error("Get chat by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load chat",
    });
  }
};


