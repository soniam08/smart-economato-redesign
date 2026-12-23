import test from 'node:test';import assert from 'node:assert/strict';
import {productsSeed,recipesSeed,productSummary,filterProducts,filterRecipes,stockStatus,margin,nextRef,uniqueRef,migrateProduct,migrateRecipe} from './domain.ts';
test('metrics are derived from sample data',()=>assert.deepEqual(productSummary(productsSeed),{count:8,low:1,out:1,value:156.59}));
test('stock states and combined filters',()=>{assert.equal(stockStatus(productsSeed[6]),'out');assert.equal(filterProducts(productsSeed,'tomate','Fruta y verdura','low').length,1);assert.equal(filterProducts(productsSeed,'','', 'attention').length,2)});
test('case, accents and references are searchable',()=>{assert.equal(filterProducts(productsSeed,'INV-002','','').length,1);assert.equal(filterProducts(productsSeed,'QuesO','','').length,1);assert.equal(filterRecipes(recipesSeed,'','tomate').length,3)});
test('stock reference uniqueness and next reference',()=>{assert.equal(uniqueRef(productsSeed,'inv-001'),false);assert.equal(uniqueRef(productsSeed,'inv-001','p1'),true);assert.equal(nextRef(productsSeed),'INV-009')});
test('recipe margin calculation',()=>assert.equal(Math.round(margin(recipesSeed[0])),39));
test('legacy rows can be migrated without loss',()=>{assert.equal(migrateProduct(['REF','Pan','Despensa',5,2,'ud.',1,'Prov','—'],0)?.qty,5);assert.equal(migrateRecipe(['Pan','Cocina',1,3,'Preparar',['Harina']],0)?.ingredients[0],'Harina');assert.equal(migrateProduct(['bad'],0),null)});
