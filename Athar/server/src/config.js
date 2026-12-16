import 'dotenv/config';
import {z} from 'zod';

// The admin key is read ONLY from the environment (.env). It is never hardcoded.
// ADMIN_KEY is the documented name; ADMIN_API_KEY (older .env files) keeps working.
const raw={...process.env,ADMIN_API_KEY:process.env.ADMIN_API_KEY||process.env.ADMIN_KEY};
const parsed=z.object({
 PORT:z.coerce.number().int().min(1).max(65535).default(5000),
 MONGODB_URI:z.string().min(1,'MONGODB_URI is missing in .env'),
 ADMIN_API_KEY:z.string({error:'ADMIN_KEY is missing in .env'}).min(32,'ADMIN_KEY must be at least 32 characters (put your own key in .env)'),
 CORS_ORIGIN:z.string().min(1,'CORS_ORIGIN is missing in .env'),
 NODE_ENV:z.enum(['development','test','production']).default('development')
}).safeParse(raw);
if(!parsed.success){
 console.error('Invalid server configuration (.env):');
 for(const issue of parsed.error.issues)console.error(' -',issue.path.join('.')+':',issue.message);
 process.exit(1);
}
const env=parsed.data;
if(env.ADMIN_API_KEY.includes('CHANGE_ME'))throw new Error('Set your own ADMIN_KEY in .env first (see README)');
export default env;
