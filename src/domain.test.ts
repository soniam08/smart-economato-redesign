import test from 'node:test';import assert from 'node:assert/strict';
import {productsSeed,recipesSeed,productSummary,filterProducts,filterRecipes,stockStatus,margin,nextRef,uniqueRef,migrateProduct,migrateRecipe,isProduct,isRecipe,readRows,storeRows} from './domain.ts';
test('metrics are derived from sample data',()=>assert.deepEqual(productSummary(productsSeed),{count:8,low:1,out:1,value:156.59}));
test('stock states and combined filters',()=>{assert.equal(stockStatus(productsSeed[6]),'out');assert.equal(filterProducts(productsSeed,'tomate','Fruta y verdura','low').length,1);assert.equal(filterProducts(productsSeed,'','', 'attention').length,2)});
test('case, accents and references are searchable',()=>{assert.equal(filterProducts(productsSeed,'INV-002','','').length,1);assert.equal(filterProducts(productsSeed,'QuesO','','').length,1);assert.equal(filterRecipes(recipesSeed,'','tomate').length,3)});
test('stock reference uniqueness and next reference',()=>{assert.equal(uniqueRef(productsSeed,'inv-001'),false);assert.equal(uniqueRef(productsSeed,'inv-001','p1'),true);assert.equal(nextRef(productsSeed),'INV-009')});
test('recipe margin calculation',()=>assert.equal(Math.round(margin(recipesSeed[0])),39));
test('legacy rows can be migrated without loss',()=>{assert.equal(migrateProduct(['REF','Pan','Despensa',5,2,'ud.',1,'Prov','—'],0)?.qty,5);assert.equal(migrateRecipe(['Pan','Cocina',1,3,'Preparar',['Harina']],0)?.ingredients[0],'Harina');assert.equal(migrateProduct(['bad'],0),null)});

test('malformed or non-finite local data is rejected',()=>{
 assert.equal(isProduct({...productsSeed[0],qty:-1}),false);
 assert.equal(isProduct({...productsSeed[0],price:Infinity}),false);
 assert.equal(isProduct({...productsSeed[0],name:{}}),false);
 assert.equal(isRecipe({...recipesSeed[0],ingredients:['Harina',42]}),false);
});
test('storage failures do not crash or report false persistence',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>'{invalid',setItem:()=>{throw new Error('Storage unavailable')}}});
 try{
  const fallback=readRows('products','legacy',productsSeed,isProduct,migrateProduct);
  assert.deepEqual(fallback,productsSeed);assert.notEqual(fallback,productsSeed);assert.notEqual(fallback[0],productsSeed[0]);
  assert.equal(storeRows('products',fallback),false);
 }finally{if(original)Object.defineProperty(globalThis,'localStorage',original);else Reflect.deleteProperty(globalThis,'localStorage')}
});

test('a corrupt current record does not prevent legacy recovery',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const records:Record<string,string>={products:'{invalid',legacy:JSON.stringify([['INV-042','Pan','Despensa',5,2,'ud.',1,'Prov','—']])};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(key:string)=>records[key]??null}});
 try{
  const recovered=readRows('products','legacy',productsSeed,isProduct,migrateProduct);
  assert.equal(recovered.length,1);assert.equal(recovered[0].ref,'INV-042');assert.equal(recovered[0].qty,5);
 }finally{if(original)Object.defineProperty(globalThis,'localStorage',original);else Reflect.deleteProperty(globalThis,'localStorage')}
});
test('a deliberately empty current inventory takes precedence over legacy records',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const records:Record<string,string>={products:'[]',legacy:JSON.stringify([['INV-042','Pan','Despensa',5,2,'ud.',1,'Prov','—']])};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(key:string)=>records[key]??null}});
 try{
  assert.deepEqual(readRows('products','legacy',productsSeed,isProduct,migrateProduct),[]);
 }finally{if(original)Object.defineProperty(globalThis,'localStorage',original);else Reflect.deleteProperty(globalThis,'localStorage')}
});
test('legacy recovery also works for recipes',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const records:Record<string,string>={recipes:'{broken',legacy:JSON.stringify([['Pan','Cocina',1,3,'Preparar',['Harina']]])};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(key:string)=>records[key]??null}});
 try{
  const recovered=readRows('recipes','legacy',recipesSeed,isRecipe,migrateRecipe);
  assert.equal(recovered.length,1);assert.equal(recovered[0].name,'Pan');assert.deepEqual(recovered[0].ingredients,['Harina']);
 }finally{if(original)Object.defineProperty(globalThis,'localStorage',original);else Reflect.deleteProperty(globalThis,'localStorage')}
});
