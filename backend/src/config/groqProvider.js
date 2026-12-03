const Groq=require('groq-sdk');
const DEFAULT_MODEL='openai/gpt-oss-120b';
function configuredModel(env=process.env){
 const model=env.GROQ_MODEL||DEFAULT_MODEL;
 if(typeof model!=='string'||model.length>128||!(/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(model)))throw Error('Invalid model configuration');
 return model;
}
let groq;
function getGroq(){
 if(!process.env.GROQ_API_KEY)return null;
 return groq||(groq=new Groq({apiKey:process.env.GROQ_API_KEY,timeout:25000,maxRetries:0}));
}
async function verifyProvider(client,model){
 if(!client)throw Error('Provider credentials unavailable');
 const list=await client.models.list();
 if(!Array.isArray(list.data)||!list.data.some(x=>x.id===model&&x.active!==false))throw Error('Configured model not active for this key');
 const result=await client.chat.completions.create({model,messages:[{role:'user',content:'Reply with the word READY only.'}],max_completion_tokens:256,temperature:0});
 const content=result.choices?.[0]?.message?.content;
 if(typeof content!=='string'||!content.trim())throw Error('Empty completion');
 return true;
}
function safeStatus(error){return Number.isInteger(error?.status)&&error.status>=400&&error.status<=599?error.status:'unknown';}
module.exports={configuredModel,getGroq,verifyProvider,safeStatus};
