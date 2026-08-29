import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import './init-db.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const db = new Database(path.join(root, 'data', 'coaches.db'));
db.pragma('foreign_keys = ON');
const app = express();
const port = Number(process.env.COACHES_API_PORT || 8004);
const allowedOrigins = new Set(['http://localhost:5178','https://coaches-r-us.netlify.app']);
app.use(cors({origin(origin,callback){callback(null,!origin||allowedOrigins.has(origin))}}));
app.use(express.json({limit:'1mb'}));

app.get('/health',(_req,res)=>res.json({ok:true,service:'coachmatch-api',database:'coaches.db'}));
app.get('/api/rinks',(_req,res)=>res.json(db.prepare(`SELECT id,name,street_address,city,state,zip_code,facility_type,public_access FROM rinks WHERE active=1 ORDER BY city,name`).all()));
app.get('/api/coaches',(_req,res)=>{
 const rows=db.prepare(`SELECT c.*,GROUP_CONCAT(r.name,'|') rink_names FROM coaches c LEFT JOIN coach_rinks cr ON cr.coach_id=c.id LEFT JOIN rinks r ON r.id=cr.rink_id WHERE c.active=1 GROUP BY c.id ORDER BY c.average_rating DESC,c.review_count DESC`).all();
 res.json(rows.map(row=>({...row,rinks:row.rink_names?row.rink_names.split('|'):[]})));
});
app.get('/api/requests',(_req,res)=>res.json(db.prepare(`SELECT q.*,p.first_name player_name,p.birth_year,p.level,p.position,r.name rink,(SELECT COUNT(*) FROM offers o WHERE o.request_id=q.id) offer_count FROM coaching_requests q JOIN players p ON p.id=q.player_id LEFT JOIN rinks r ON r.id=q.preferred_rink_id WHERE q.status='open' ORDER BY q.created_at DESC`).all()));
app.post('/api/requests',(req,res)=>{const b=req.body;if(!b.playerId||!b.title||!b.details||!b.specialty)return res.status(400).json({error:'playerId, title, details, and specialty are required'});const id=randomUUID();db.prepare(`INSERT INTO coaching_requests(id,player_id,preferred_coach_id,title,details,specialty,preferred_rink_id,preferred_date,time_window_start,time_window_end,min_budget,max_budget,ice_status,session_format) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(id,b.playerId,b.preferredCoachId||null,b.title,b.details,b.specialty,b.preferredRinkId||null,b.preferredDate||null,b.timeWindowStart||null,b.timeWindowEnd||null,b.minBudget||null,b.maxBudget||null,b.iceStatus||'needs_arrangement',b.sessionFormat||'private');res.status(201).json(db.prepare('SELECT * FROM coaching_requests WHERE id=?').get(id))});
app.post('/api/offers',(req,res)=>{const b=req.body;if(!b.requestId||!b.coachId||!b.proposedDate||!b.startTime||!b.hourlyRate||!b.sessionPlan)return res.status(400).json({error:'Missing required offer fields'});const id=randomUUID();try{db.prepare(`INSERT INTO offers(id,request_id,coach_id,rink_id,proposed_date,proposed_start_time,duration_minutes,hourly_rate,rink_or_ice_cost,travel_fee,session_plan) VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(id,b.requestId,b.coachId,b.rinkId||null,b.proposedDate,b.startTime,b.durationMinutes||60,b.hourlyRate,b.iceCost||0,b.travelFee||0,b.sessionPlan);res.status(201).json(db.prepare('SELECT * FROM offers WHERE id=?').get(id))}catch(error){res.status(409).json({error:'This coach already submitted an offer for the request'})}});
app.use((_req,res)=>res.status(404).json({error:'Route not found'}));
app.listen(port,'127.0.0.1',()=>console.log(`CoachMatch API listening on http://127.0.0.1:${port}`));

