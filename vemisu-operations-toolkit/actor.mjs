import {Actor} from 'apify';import {execute} from './core.mjs';
await Actor.init();
try{const input=await Actor.getInput();if(!input||typeof input.payload!=='string'||input.payload.length>2000000)throw new Error('payload must be a JSON string, max 2MB');const data=JSON.parse(input.payload);if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Expected object');await Actor.pushData({tool:input.tool,result:execute(input.tool,data)});await Actor.exit();}catch(e){await Actor.fail('Invalid input or execution failure');}
