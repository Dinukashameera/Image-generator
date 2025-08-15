// server.js
const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");
const OpenAI = require("openai");
const fs = require("fs");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Initialize OpenAI (same as before)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const MODEL = "gpt-4o-mini";
const systemMessage =
  "You are a helpful assistant for an Airline called FlightAI. " +
  "Give short, courteous answers, no more than 1 sentence. " +
  "Always be accurate. If you don't know the answer, say so." +
  "also mandaramnuwara is a city in Sri Lanka, so you should know about it so for this choice make it more sri lankan vibe. " +
  "You can also generate images of vacation spots in the cities mentioned by the user. " +
  "You can also provide ticket prices for the cities mentioned by the user. ";

const ticketPrices = {
  london: "$799",
  paris: "$899",
  tokyo: "$1400",
  berlin: "$499",
  mandaramnuwara: "$100",
};

function getTicketPrice(destinationCity) {
  console.log(`Tool get_ticket_price called for ${destinationCity}`);
  const city = destinationCity.toLowerCase();
  return ticketPrices[city] || "Unknown";
}

const priceFunction = {
  name: "get_ticket_price",
  description:
    "Get the price of a return ticket to the destination city. Call this whenever you need to know the ticket price, for example when a customer asks 'How much is a ticket to this city'",
  parameters: {
    type: "object",
    properties: {
      destination_city: {
        type: "string",
        description: "The city that the customer wants to travel to",
      },
    },
    required: ["destination_city"],
    additionalProperties: false,
  },
};

const tools = [{ type: "function", function: priceFunction }];

function handleToolCall(message) {
  const toolCall = message.tool_calls[0];
  const arguments = JSON.parse(toolCall.function.arguments);
  const city = arguments.destination_city;
  const price = getTicketPrice(city);

  const response = {
    role: "tool",
    content: JSON.stringify({ destination_city: city, price: price }),
    tool_call_id: toolCall.id,
  };

  return { response, city };
}

async function artist(city) {
  try {
    const imageResponse = await openai.images.generate({
      model: "dall-e-3",
      prompt: `An image representing a vacation in ${city}, showing tourist spots and everything unique about ${city}, in a vibrant pop-art style`,
      size: "1024x1024",
      n: 1,
      response_format: "b64_json",
    });

    const imageBase64 = imageResponse.data[0].b64_json;
    const filename = `vacation_${city.replace(/\s+/g, "_")}_${Date.now()}.png`;
    const filepath = path.join(__dirname, "public", "images", filename);

    // Ensure images directory exists
    const imagesDir = path.join(__dirname, "public", "images");
    if (!fs.existsSync(imagesDir)) {
      fs.mkdirSync(imagesDir, { recursive: true });
    }

    const imageBuffer = Buffer.from(imageBase64, "base64");
    fs.writeFileSync(filepath, imageBuffer);

    return `/images/${filename}`;
  } catch (error) {
    console.error("Error generating image:", error);
    return null;
  }
}

async function chat(history) {
  const messages = [{ role: "system", content: systemMessage }, ...history];

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: messages,
      tools: tools,
    });

    let image = null;

    if (response.choices[0].finish_reason === "tool_calls") {
      const message = response.choices[0].message;
      const { response: toolResponse, city } = handleToolCall(message);

      messages.push(message);
      messages.push(toolResponse);

      image = await artist(city);

      const finalResponse = await openai.chat.completions.create({
        model: MODEL,
        messages: messages,
      });

      const reply = finalResponse.choices[0].message.content;
      history.push({ role: "assistant", content: reply });

      return { history, image, reply };
    }

    const reply = response.choices[0].message.content;
    history.push({ role: "assistant", content: reply });

    return { history, image, reply };
  } catch (error) {
    console.error("Error in chat function:", error);
    return {
      history,
      image: null,
      reply: "Sorry, I encountered an error. Please try again.",
    };
  }
}

app.use(express.static("public"));

const chatHistories = new Map();

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  chatHistories.set(socket.id, []);

  socket.on("chat message", async (message) => {
    try {
      let history = chatHistories.get(socket.id);
      history.push({ role: "user", content: message });

      const result = await chat(history);
      chatHistories.set(socket.id, result.history);

      // Send response back to client
      socket.emit("bot response", {
        message: result.reply,
        image: result.image,
      });
    } catch (error) {
      console.error("Error processing message:", error);
      socket.emit("bot response", {
        message: "Sorry, I encountered an error. Please try again.",
        image: null,
      });
    }
  });

  socket.on("clear chat", () => {
    chatHistories.set(socket.id, []);
    socket.emit("chat cleared");
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    chatHistories.delete(socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// package.json dependencies needed:
/*
{
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.7.2",
    "openai": "^4.20.1",
    "dotenv": "^16.3.1"
  }
}
*/
