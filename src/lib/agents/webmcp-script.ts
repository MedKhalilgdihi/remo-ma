/**
 * Inline WebMCP registration script (see components/agents/WebMcpTools.tsx).
 * Kept in a plain .ts module so it can be unit-tested without JSX.
 */

import { WEBMCP_SCRIPT_TOOL } from '@/lib/agents/mcp-info';
import { STORE_SCOPE_EN } from '@/lib/brand/store-scope';

const TOOL_META = {
  name: WEBMCP_SCRIPT_TOOL,
  title: 'Search Remo.ma products',
  description:
    `Search the Remo.ma catalogue (${STORE_SCOPE_EN}, sold in Morocco) by phone model or keywords. ` +
    'Returns up to 12 products with price in Moroccan dirhams (MAD) and product URL. A case fits only the exact model in its name. Read-only.',
  inputSchema: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Phone model or keywords, e.g. "iPhone 15 Pro", "Galaxy A55", "chargeur USB-C".' },
      limit: { type: 'integer', minimum: 1, maximum: 12, description: 'Maximum number of products (default 6).' },
    },
    required: ['query'],
  },
  annotations: { readOnlyHint: true },
};

/** The inline script. `<` is escaped so it cannot close the tag. */
export const WEBMCP_INLINE_SCRIPT = `(function(){
var meta=${JSON.stringify(TOOL_META).replace(/</g, '\\x3c')};
function mc(){var m=document.modelContext||navigator.modelContext;return m&&typeof m.registerTool==="function"?m:null;}
function text(t,err){var r={content:[{type:"text",text:t}]};if(err)r.isError=true;return r;}
function register(){
if(window.__remoWebMcp)return true;
var m=mc();if(!m)return false;
var tool={name:meta.name,title:meta.title,description:meta.description,inputSchema:meta.inputSchema,annotations:meta.annotations,
execute:function(input,options){
input=input||{};
var q=typeof input.query==="string"?input.query.trim().slice(0,100):"";
if(q.length<2)return Promise.resolve(text("query must have at least 2 characters.",true));
var n=typeof input.limit==="number"?Math.min(Math.max(Math.floor(input.limit),1),12):6;
var lang=document.documentElement.lang==="ar"?"ar":"fr";
return fetch("/api/search?q="+encodeURIComponent(q)+"&locale="+lang+"&limit="+n,{signal:options&&options.signal})
.then(function(res){
if(!res.ok)return text("Search is unavailable right now.",true);
return res.json().then(function(data){
var list=(data&&data.products)||[];
var products=list.map(function(p){return{name:lang==="ar"?(p.nameAr||p.nameFr):p.nameFr,price:p.price,currency:"MAD",url:location.origin+"/"+lang+"/product/"+p.slug};});
return text(JSON.stringify({query:q,products:products}));
});
})
.catch(function(){return text("Search is unavailable right now.",true);});
}};
try{
window.__remoWebMcp=true;
var r=m.registerTool(tool);
if(r&&typeof r.catch==="function")r.catch(function(){});
}catch(e){}
return true;
}
try{if(!register())window.addEventListener("load",function(){try{register();}catch(e){}},{once:true});}catch(e){}
})();`;
