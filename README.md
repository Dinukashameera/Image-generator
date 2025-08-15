# AI-Powered Vacation Image Generator with FlightAI Chatbot

An interactive web application that combines a chatbot for airline inquiries with AI-generated vacation destination images using OpenAI's GPT-4 and DALL-E 3.

## Features

- **FlightAI Chatbot**: Interactive chatbot for airline inquiries
- **Ticket Price Lookup**: Get prices for various destinations
- **AI Image Generation**: Automatically generates vacation images for mentioned cities
- **Real-time Communication**: Socket.io for instant messaging
- **Multi-city Support**: Includes prices for London, Paris, Tokyo, Berlin, and Mandaramnuwara (Sri Lanka)

## Tech Stack

- **Backend**: Node.js, Express.js
- **Real-time Communication**: Socket.io
- **AI Integration**: OpenAI GPT-4 mini and DALL-E 3
- **Frontend**: HTML, CSS, JavaScript

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/Dinukashameera/Image-generator.git
   cd Image-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_actual_openai_api_key_here
   ```

4. **Run the application**
   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## Usage

1. Open the application in your browser
2. Chat with the FlightAI assistant about travel destinations
3. Ask about ticket prices for specific cities
4. The bot will automatically generate beautiful vacation images for mentioned destinations
5. Clear chat history using the "Clear Chat" button

## Supported Destinations

- **London**: $799
- **Paris**: $899  
- **Tokyo**: $1400
- **Berlin**: $499
- **Mandaramnuwara, Sri Lanka**: $100

## API Integration

The application uses:
- **OpenAI GPT-4 mini** for conversational AI
- **OpenAI DALL-E 3** for image generation
- **Function calling** for ticket price lookups

## File Structure

```
├── server.js           # Main server file
├── package.json        # Dependencies and scripts
├── public/
│   ├── index.html     # Frontend interface
│   └── images/        # Generated vacation images
├── .env.example       # Environment variables template
└── README.md          # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Note

Make sure to keep your OpenAI API key secure and never commit it to version control.
