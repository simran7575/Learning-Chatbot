import "dotenv/config";
import OpenAI from 'openai';
import readline from 'readline';

let client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})

let rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})
let prompt = {
    "summarizer": `
    Summarize the following text briefly:

    {input}
    `,

    "translator": `
    Translate the following text into Hindi:

    {input}
    `,

    "code_helper": `
    Explain this code simply:

    {input}
    `
}


rl.question("Choose Mode:", (mode) => {
    rl.question("Enter text:", async (text)=>{
        let userPrompt = prompt[mode].replace("{input}", text);
        
        let response = await client.chat.completions.create({
            model: 'gpt-4.1-mini',
            messages: [
                {role: 'user', content: userPrompt}
            ]
        })
        
        console.log("Bot: ", response.choices[0].message.content)
    })
})


