import {z} from 'zod';import raw from './fixtures.json' with {type:'json'};
export const idSchema=z.enum(['hello','config','marker']);export type Id=z.infer<typeof idSchema>;
const fixtureSchema=z.object({id:idSchema,name:z.string().min(1).max(100),type:z.enum(['text/plain','application/json']),size:z.number().int().nonnegative().max(1024),sha256:z.string().regex(/^[a-f0-9]{64}$/),marker:z.boolean()}).strict();
const allSchema=z.object({hello:fixtureSchema,config:fixtureSchema,marker:fixtureSchema}).strict().refine(x=>Object.entries(x).every(([key,value])=>key===value.id));
export const fixtures=allSchema.parse(raw);export const ids:Id[]=['hello','config','marker'];
export const sampleText:Record<Id,string>={hello:'Hello from the demo.\n',config:'{"mode":"demo","enabled":true}\n',marker:'DEMO_MARKER\n'};
export const historySchema=z.array(z.object({id:idSchema,at:z.iso.datetime()}).strict()).max(10);export type Entry=z.infer<typeof historySchema>[number];
export const storageKey='containment-react-history-v1';
export function readHistory():{entries:Entry[];kind:'ok'|'missing'|'invalid'|'unavailable'}{let raw:string|null;try{raw=localStorage.getItem(storageKey)}catch{return {entries:[],kind:'unavailable'}}if(raw===null)return {entries:[],kind:'missing'};try{const value=historySchema.safeParse(JSON.parse(raw));return value.success?{entries:value.data,kind:'ok'}:{entries:[],kind:'invalid'}}catch{return {entries:[],kind:'invalid'}}}
export function addEntry(history:Entry[],id:Id,at:string):Entry[]|null{const result=historySchema.safeParse([{id,at},...history].slice(0,10));return result.success?result.data:null}
