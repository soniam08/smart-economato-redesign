export type Product = { id:string; ref:string; name:string; category:string; supplier:string; qty:number; min:number; unit:string; price:number; expiry:string };
export type Recipe = { id:string; name:string; author:string; cost:number; pvp:number; ingredients:string[]; method:string };
export type StockStatus = 'available'|'low'|'out';
export const categories=['Despensa','Fruta y verdura','Refrigerados'];
export const units=['kg','l','ud.'];
export const productsSeed:Product[]=[
 {id:'p1',ref:'INV-001',name:'Arroz redondo',category:'Despensa',supplier:'Proveedor A',qty:18,min:5,unit:'kg',price:1.68,expiry:''},
 {id:'p2',ref:'INV-002',name:'Aceite de oliva',category:'Despensa',supplier:'Proveedor A',qty:6,min:2,unit:'l',price:6.90,expiry:''},
 {id:'p3',ref:'INV-003',name:'Garbanzos cocidos',category:'Despensa',supplier:'Proveedor A',qty:22,min:6,unit:'ud.',price:1.20,expiry:''},
 {id:'p4',ref:'INV-004',name:'Tomate pera',category:'Fruta y verdura',supplier:'Proveedor B',qty:4,min:5,unit:'kg',price:2.45,expiry:'En 5 días'},
 {id:'p5',ref:'INV-005',name:'Calabaza',category:'Fruta y verdura',supplier:'Proveedor B',qty:12,min:3,unit:'kg',price:1.90,expiry:'En 12 días'},
 {id:'p6',ref:'INV-006',name:'Naranjas',category:'Fruta y verdura',supplier:'Proveedor B',qty:9,min:4,unit:'kg',price:1.80,expiry:'En 8 días'},
 {id:'p7',ref:'INV-007',name:'Queso fresco',category:'Refrigerados',supplier:'Proveedor C',qty:0,min:4,unit:'ud.',price:2.60,expiry:''},
 {id:'p8',ref:'INV-008',name:'Yogur natural',category:'Refrigerados',supplier:'Proveedor C',qty:15,min:6,unit:'ud.',price:.65,expiry:'En 11 días'},
];
export const recipesSeed:Recipe[]=[
 {id:'r1',name:'Arroz de verduras',author:'Cocina A',cost:6.40,pvp:10.50,ingredients:['Arroz redondo','Calabaza','Aceite de oliva','Caldo vegetal'],method:'Saltea las verduras, incorpora el arroz y cuece con el caldo hasta que esté tierno.'},
 {id:'r2',name:'Ensalada de garbanzos',author:'Cocina B',cost:3.30,pvp:7.20,ingredients:['Garbanzos cocidos','Tomate pera','Cebolla','Aceite de oliva'],method:'Mezcla los garbanzos escurridos con tomate y cebolla. Aliña al final.'},
 {id:'r3',name:'Crema de calabaza',author:'Cocina A',cost:2.80,pvp:6.60,ingredients:['Calabaza','Zanahoria','Caldo vegetal'],method:'Cuece la calabaza con la zanahoria y tritura hasta obtener una crema fina.'},
 {id:'r4',name:'Tostas de tomate y queso fresco',author:'Cocina C',cost:3.20,pvp:6.00,ingredients:['Tomate pera','Queso fresco','Pan integral','Aceite de oliva'],method:'Tuesta el pan y añade el tomate, el queso fresco y el aceite.'},
 {id:'r5',name:'Vasito de yogur y naranja',author:'Cocina B',cost:1.90,pvp:4.20,ingredients:['Yogur natural','Naranjas','Avena'],method:'Dispón el yogur y la naranja por capas. Termina con avena.'},
 {id:'r6',name:'Arroz al horno',author:'Cocina C',cost:5.70,pvp:9.00,ingredients:['Arroz redondo','Garbanzos cocidos','Tomate pera','Caldo vegetal'],method:'Combina los ingredientes y hornea hasta que se absorba el caldo.'},
];
export const normal=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
export const euro=(n:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);
export const stockStatus=(p:Product):StockStatus=>p.qty===0?'out':p.qty<=p.min?'low':'available';
export const margin=(r:Recipe)=>r.pvp>0?(r.pvp-r.cost)/r.pvp*100:0;
export function productSummary(rows:Product[]){return {count:rows.length,low:rows.filter(p=>stockStatus(p)==='low').length,out:rows.filter(p=>stockStatus(p)==='out').length,value:Math.round(rows.reduce((t,p)=>t+p.qty*p.price,0)*100)/100};}
export function filterProducts(rows:Product[],query:string,category:string,status:string){const q=normal(query);return rows.filter(p=>(!q||normal(`${p.name} ${p.ref} ${p.supplier}`).includes(q))&&(!category||p.category===category)&&(!status||(status==='attention'?stockStatus(p)!=='available':stockStatus(p)===status)));}
export function filterRecipes(rows:Recipe[],query:string,ingredient:string){const q=normal(query),i=normal(ingredient);return rows.filter(r=>(!q||normal(`${r.name} ${r.author}`).includes(q))&&(!i||r.ingredients.some(x=>normal(x).includes(i))));}
export function uniqueRef(rows:Product[],ref:string,exceptId?:string){return !rows.some(p=>p.id!==exceptId&&normal(p.ref)===normal(ref));}
export function nextRef(rows:Product[]){let n=1;while(rows.some(p=>normal(p.ref)===normal(`INV-${String(n).padStart(3,'0')}`)))n++;return `INV-${String(n).padStart(3,'0')}`;}
export const productKey='smart-economato-antd-v1-products';
export const recipeKey='smart-economato-antd-v1-recipes';
const isObject=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown)=>typeof v==='string'; const num=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
export function isProduct(v:unknown):v is Product {return isObject(v)&&['id','ref','name','category','supplier','unit','expiry'].every(k=>str(v[k]))&&['qty','min','price'].every(k=>num(v[k]));}
export function isRecipe(v:unknown):v is Recipe {return isObject(v)&&['id','name','author','method'].every(k=>str(v[k]))&&['cost','pvp'].every(k=>num(v[k]))&&Array.isArray(v.ingredients)&&v.ingredients.every(str);}
export function readRows<T>(key:string,legacyKey:string,seed:T[],guard:(v:unknown)=>v is T,migrate:(v:unknown,index:number)=>T|null):T[]{
 // Read current and legacy data independently: a corrupt current entry must not hide valid older data.
 try{const saved:unknown=JSON.parse(localStorage.getItem(key)??'null');if(Array.isArray(saved)&&saved.every(guard))return saved;}
 catch{ /* try legacy data even when the current entry is corrupt */ }
 try{const old:unknown=JSON.parse(localStorage.getItem(legacyKey)??'null');if(Array.isArray(old)){const converted=old.map(migrate);if(converted.every((r):r is T=>r!==null))return converted;}}
 catch{ /* recover from corrupt or inaccessible legacy storage */ }
 return seed.map(x=>({...x}));
}
export function storeRows<T>(key:string,rows:T[]):boolean{try{localStorage.setItem(key,JSON.stringify(rows));return true;}catch{return false;}}
export function migrateProduct(v:unknown,index:number):Product|null{if(!Array.isArray(v)||v.length!==9)return null;const p={id:'legacy-p-'+index,ref:v[0],name:v[1],category:v[2],qty:v[3],min:v[4],unit:v[5],price:v[6],supplier:v[7],expiry:v[8]==='—'?'':v[8]};return isProduct(p)?p:null;}
export function migrateRecipe(v:unknown,index:number):Recipe|null{if(!Array.isArray(v)||v.length!==6)return null;const r={id:'legacy-r-'+index,name:v[0],author:v[1],cost:v[2],pvp:v[3],method:v[4],ingredients:v[5]};return isRecipe(r)?r:null;}
export function makeId(){return globalThis.crypto?.randomUUID?.()??'demo-'+Date.now()+'-'+Math.random().toString(36).slice(2);}
