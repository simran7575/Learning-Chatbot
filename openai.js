import 'dotenv/config';
import OpenAI from "openai";
import readline from "readline";

let messages = [{role: 'system', content: 'You extract structured information. Return ONLY valid JSON.'}];

const getTemperature = (city) => {
    return `The current temperature in ${city} is 30°C.`
}

let rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})


const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const tools = [
    {
        type: 'function',
        function:{
            name: 'getTemperature',
            description: 'Get the current temperature of the city',
            parameters: {
                type: 'object',
                properties:{
                    city: {
                        type: 'string',
                        description: 'Name of teh city'
                    },
                },
                required: ['city']
            }
        }
    }
]



async function chat() {
    rl.question("You: ", async (input) => {
        if(input.toLowerCase() === 'exit'){
            rl.close();
            return;
        }
        messages.push({
            role: 'user', content: input
        })
        let response = await client.chat.completions.create({
            model: 'gpt-4.1-mini',
            messages: messages,
            tools
        })
        let resp = response.choices[0].message;
        if(resp.tool_calls) {
            messages.push(resp);
            console.log(resp);
            let toolCall = resp.tool_calls[0];
            let args = JSON.parse(toolCall.function.arguments);
            let result;
            if(toolCall.function.name === 'getTemperature') {
                result = getTemperature(args.city);
            }
            console.log(result);

            messages.push({
                role: 'tool', content: result, tool_call_id: toolCall.id
            });
            const finalResponse = await client.chat.completions.create({
                model: 'gpt-4.1-mini',
                messages,
                stream: true,
            })
            let fullResponse = "";  
            for await (const chunk of finalResponse){                
                let content = chunk.choices[0]?.delta?.content || '';
                process.stdout.write(content)
                fullResponse += content
            }
            messages.push({role: 'assistant', content: fullResponse});
        }
        else{
            console.log("Bot: ", resp.content);      
            messages.push({
                role: 'assistant', content: resp.content
            });
        }
        chat();
    })
}
chat();