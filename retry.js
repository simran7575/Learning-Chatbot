export async function retryApi(fn, retries = 5, delay = 1000) {
    try {
        return await fn();

    }
    catch (error){
        if(retries == 0){
            throw new Error("Could not complete the request after multiple attempts");
        }
        await new Promise(resolve => setTimeout(resolve, delay));
        return  retryApi(fn, retries-1, delay * 2);
    }

}