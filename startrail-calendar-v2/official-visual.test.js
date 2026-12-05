import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanEvent,styleFor,effectiveEndDate,scheduleText,joinEvent,leaveEvent,setPrefs,assignRole,ensureOfficialEditor} from '../api/domain.js';
import {syncAnnouncement} from '../api/discord.js';

const official=(extra={})=>({title:'星芒節',category:'official',date:'2026-12-10',endDate:'2027-01-05',description:'活動期間',officialUrl:'https://example.com/ff14',...extra});
const saved=(extra={})=>({...cleanEvent(official()),id:'official_001',host:'管理員',hostId:'owner001',participants:[],waitlist:[],status:'active',...extra});

test('official dates span months, are all-day, never occupy a registration slot',()=>{
 const e=cleanEvent(official());
 assert.equal(e.endDate,'2027-01-05');
 assert.equal(e.cap,0);assert.equal(e.allDay,true);
 assert.equal(e.roleEnabled,false);assert.equal(e.waitlistEnabled,false);
 assert.equal(effectiveEndDate(e),'2027-01-05');
 assert.match(scheduleText(e),/2026-12-10 → 2027-01-05/);
 assert.equal(e.officialUrl,'https://example.com/ff14');
});

test('single day official note and invalid date ranges',()=>{
 assert.equal(cleanEvent(official({endDate:''})).endDate,'2026-12-10');
 assert.throws(()=>cleanEvent(official({endDate:'2026-12-09'})),/不得早於/);
 assert.throws(()=>cleanEvent(official({endDate:'not-a-date'})),/日期格式/);
 assert.throws(()=>cleanEvent(official({officialUrl:'javascript:alert(1)'})),/HTTPS/);
 assert.throws(()=>cleanEvent(official({officialUrl:'http://example.com'})),/HTTPS/);
 assert.throws(()=>cleanEvent(official({officialUrl:'https://u:p@example.com'})),/HTTPS/);
});

test('official never accepts RSVP, cancel RSVP or role preference',()=>{
 const e=saved();
 assert.throws(()=>joinEvent(e,{uid:'p1',name:'朋友'}),/不開放報名/);
 assert.throws(()=>leaveEvent(e,'p1'),/沒有報名名單/);
 assert.throws(()=>setPrefs(e,'p1',{tank:'騎士'}),/沒有職業志願/);
 assert.throws(()=>assignRole(e,'p1','tank','騎士'),/沒有開啟職業分配/);
});

test('cannot convert existing regular events or notes into official',()=>{
 const regular={...cleanEvent({title:'普通團',date:'2026-12-10',time:'22:00',end:'23:00',cap:8,category:'other'}),participants:[{id:'uid1'}]};
 assert.throws(()=>cleanEvent(official(),regular),/不能互相轉換/);
 assert.throws(()=>cleanEvent({...official(),category:'other',time:'22:00',end:'23:00',cap:8},saved()),/不能互相轉換/);
});

test('style inputs are allowlisted with backwards compatible defaults',()=>{
 assert.deepEqual(styleFor({category:'battle'}),{styleColor:'rose',styleIcon:'⚔️'});
 assert.deepEqual(styleFor({category:'note',noteType:'birthday'}),{styleColor:'lavender',styleIcon:'🎂'});
 assert.deepEqual(styleFor({category:'official'}),{styleColor:'coral',styleIcon:'📣'});
 const custom=cleanEvent(official({styleColor:'sky',styleIcon:'🌙'}));
 assert.equal(custom.styleColor,'sky');assert.equal(custom.styleIcon,'🌙');
 const corrupted=cleanEvent(official({styleColor:'expression(alert)',styleIcon:'<img src=x>'}));
 assert.equal(corrupted.styleColor,'coral');assert.equal(corrupted.styleIcon,'📣');
});

test('official never triggers an automatic Discord announcement even when configured',async()=>{
 const fakeDb={collection(name){assert.equal(name,'events');return {doc(id){assert.equal(id,'official_001');return {async get(){return {exists:true,data(){return {category:'official'};}}}};}}}};
 const result=await syncAnnouncement(fakeDb,'official_001','https://example.org',{env:{DISCORD_BOT_TOKEN:'secret',DISCORD_CHANNEL_ID:'123456789012345678'}});
 assert.equal(result.status,'skipped');
});

test('only admin can create, edit, or remove official entries',()=>{
 const member={role:'member'}, admin={role:'admin'};
 assert.throws(()=>ensureOfficialEditor(member,'official'),e=>e.status===403);
 assert.throws(()=>ensureOfficialEditor(member,'other','official'),e=>e.status===403);
 assert.throws(()=>ensureOfficialEditor(member,'official','other'),e=>e.status===403);
 assert.doesNotThrow(()=>ensureOfficialEditor(admin,'official'));
 assert.doesNotThrow(()=>ensureOfficialEditor(member,'battle'));
});
