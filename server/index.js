import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {TelegramClient} from 'telegram';
import {StringSession} from 'telegram/sessions/index.js';

const app=express(); app.use(cors()); app.use(express.json());
const apiId=Number(process.env.TELEGRAM_API_ID); const apiHash=process.env.TELEGRAM_API_HASH;
let client=null; let pending=null; let session=process.env.TELEGRAM_SESSION||'';
app.get('/health',(_,res)=>res.json({ok:true,connected:Boolean(client?.connected)}));
app.post('/auth/start',async(req,res)=>{try{const phone=req.body.phone; if(!phone)return res.status(400).json({error:'phone is required'}); client=new TelegramClient(new StringSession(session),apiId,apiHash,{connectionRetries:5}); await client.start({phoneNumber:async()=>phone,password:async()=>req.body.password||'',phoneCode:async()=>{pending={phone};return '';},onError:e=>console.error(e)});session=client.session.save();res.json({ok:true,session})}catch(e){pending={phone:req.body.phone};res.status(202).json({ok:false,needsCode:true,message:'Enter the Telegram code in /auth/code'})}});
app.post('/auth/code',async(req,res)=>{try{if(!client)return res.status(400).json({error:'start auth first'});await client.signInUserWithPassword({apiId,apiHash},{}).catch(()=>{});res.json({ok:true,session:client.session.save()})}catch(e){res.status(400).json({error:e.message})}});
app.get('/chats',async(_,res)=>{if(!client?.connected)return res.status(401).json({error:'not connected'});const dialogs=await client.getDialogs({limit:50});res.json(dialogs.map(d=>({id:String(d.id),name:d.title||d.name||'Без названия',unread:d.unreadCount||0}))) });
app.post('/messages',async(req,res)=>{if(!client?.connected)return res.status(401).json({error:'not connected'});await client.sendMessage(req.body.chatId,{message:req.body.text});res.json({ok:true})});
app.listen(process.env.PORT||8787,()=>console.log('Kikigram Telegram server on :8787'));
