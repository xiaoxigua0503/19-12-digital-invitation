import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const sandbox={window:{}};
vm.runInNewContext(readFileSync(new URL('../secret-pathways-assets/programme-data.js',import.meta.url),'utf8'),sandbox);
const {groups,dictionary}=sandbox.window.HueProgrammeData;
test('programme keeps every activity contiguous and agrees with translated overview times',()=>{
  const rows=groups.flatMap(g=>g.items);
  assert.equal(groups.length,3);assert.equal(rows.length,12);
  const interval=rows[0][1]+'–'+rows.at(-1)[2];
  for(const lang of ['vi','en','zh'])assert.ok(dictionary[lang]['programme.date'].includes(interval),lang+': overview must match shared timeline');
  const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
  rows.forEach(([id,start,end],i)=>{assert.ok(minutes(end)>minutes(start),id);if(i)assert.equal(start,rows[i-1][2]);});
  assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
});
test('all programme interface and activity keys have full VI/EN/中文 translations',()=>{
  const keys=['title','date','note','open','close','register','languages',...groups.map(g=>g.id),...groups.flatMap(g=>g.items.flatMap(([id])=>[id+'.title',id+'.body']))];
  for(const lang of ['vi','en','zh'])for(const key of keys)assert.ok(dictionary[lang]['programme.'+key]?.trim(),lang+':'+key);
  assert.deepEqual(Object.keys(dictionary.vi).sort(),Object.keys(dictionary.en).sort());assert.deepEqual(Object.keys(dictionary.vi).sort(),Object.keys(dictionary.zh).sort());
});
test('song titles remain Vietnamese in every language',()=>{
  const songs={opening:'Hò vươn mình',folk:'Lý kéo chài',song:'Bèo dạt mây trôi',dance:'Thịnh vượng Việt Nam sáng ngời',closing:'Một vòng Việt Nam'};
  for(const lang of ['vi','en','zh'])for(const [id,title] of Object.entries(songs))assert.ok(dictionary[lang]['programme.'+id+'.title'].includes(title));
});
