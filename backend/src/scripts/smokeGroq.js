require('dotenv').config();
const {configuredModel,getGroq,verifyProvider,safeStatus}=require('../config/groqProvider');
async function main(){
 if(!process.argv.includes('--live'))throw Error('Pass --live to authorize one small paid provider request');
 await verifyProvider(getGroq(),configuredModel());
 console.log('PASS: configured Groq model listed and nonempty completion received');
}
main().catch(err=>{console.error('FAIL: provider configuration or smoke request failed (status '+safeStatus(err)+'). Check key, model access and quota locally.');process.exitCode=1;});
