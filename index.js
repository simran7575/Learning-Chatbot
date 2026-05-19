import 'dotenv/config';   // 👈 MUST be first line

import OpenAI from "openai";
import readline from "readline";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function getWeather(city) {
    // mock data
    return `Weather in ${city} is 30°C`;
}

const tools = [
    {
      type: "function",
      function: {
        name: "getWeather",
        description: "Get current weather of a city",
        parameters: {
          type: "object",
          properties: {
            city: {
              type: "string",
              description: "City name"
            }
          },
          required: ["city"]
        }
      }
    }
];

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
})

const messages = [];

async function chat() {
    rl.question("You: ", async (input) => {
    if (input.toLowerCase() === "exit") {
      rl.close();
      return;
    }
    messages.push({ role: "user", content: input });

    const response = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages,
      tools,
    });
    const message = response.choices[0].message;
    console.log(message);
    if (message?.tool_calls) {
        const toolCall = message.tool_calls[0];
        const args = JSON.parse(toolCall.function.arguments);
        let result;
        if(toolCall.function.name === "getWeather") {
            result = getWeather(args.city);
        }
        messages.push(message);
        messages.push({
            role: 'tool',
            content: result,
            tool_call_id: toolCall.id,
        })
        const finalResponse = await client.chat.completions.create({
            model: "gpt-4.1-mini",
            messages,
        })
        messages.push(finalResponse.choices[0].message);
        console.log("Bot:", finalResponse.choices[0].message.content);
    }else{
        messages.push(message);
        const reply = response.choices[0].message.content;
        console.log("Bot:", reply);
    }

    chat();
  });
}

chat();
