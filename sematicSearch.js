import 'dotenv/config';
import OpenAI from "openai";
import {documents} from "./data.js";
import {retryApi} from "./retry.js";
import similarity from "compute-cosine-similarity";


let client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})

let embeddingDocs = []

export const generateEmbedding = async () => {
    for (let doc of documents){
        console.log(`Generating embedding for: ${doc}`);
        let response = await retryApi(() => client.embeddings.create({
            model: "text-embedding-3-small",
            input: doc
        }))
        let embeddedDoc = response.data[0].embedding;
        embeddingDocs.push({
            text: doc,
            embedding: embeddedDoc
        })
    
    }
}


export const cosineSimilaritySearch = async (query) => {
    let queryResponse = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: query
    })
    let vectorQuery = queryResponse.data[0].embedding;
    const scores = embeddingDocs.map(doc => {

        const score = similarity(
          vectorQuery,
          doc.embedding
        );
    
        return {
          text: doc.text,
          score,
        };
      });
    
      scores.sort((a, b) => b.score - a.score);
    
      console.log(scores);
    

}


async function main() {

    await generateEmbedding();
  
    await cosineSimilaritySearch(
      "frontend UI framework"
    );
  }
  
main();

