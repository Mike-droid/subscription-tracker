import { handler } from './handler.js';

const result = await handler();
console.log(JSON.stringify(result));
if (result.failed > 0) process.exitCode = 1;
