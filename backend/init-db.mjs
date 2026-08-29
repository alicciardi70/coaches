import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dataDir = path.join(root, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'coaches.db'));
db.exec(fs.readFileSync(path.join(here, 'schema.sql'), 'utf8'));

if (db.prepare('SELECT COUNT(*) count FROM rinks').get().count === 0) {
  const postgresSeed = fs.readFileSync(path.join(root, 'db', 'postgres', '20260829010100_seed.sql'), 'utf8');
  const rinkInsert = postgresSeed.match(/INSERT INTO rinks\([\s\S]*?;\s*(?=\n\nINSERT INTO users)/)?.[0];
  if (!rinkInsert) throw new Error('Unable to locate rink seed data');
  db.exec(rinkInsert.replaceAll('true', '1').replaceAll('false', '0'));
}

const seedCoach = db.prepare(`INSERT OR IGNORE INTO coaches
  (id,first_name,last_name,email,headline,biography,specialty,years_coaching,base_hourly_rate,travel_radius_miles,safesport_verified,background_checked,insurance_verified,average_rating,review_count,response_rate)
  VALUES (@id,@first_name,@last_name,@email,@headline,@biography,@specialty,@years,@rate,@radius,1,1,1,@rating,@reviews,@response)`);
const coaches = [
 {id:'coach-maya',first_name:'Maya',last_name:'Thompson',email:'maya@demo.coachmatchct.com',headline:'Power skating and edge-work specialist',biography:'Former collegiate player focused on efficient movement, confidence, and measurable skating progress.',specialty:'Power skating & edge work',years:11,rate:95,radius:25,rating:4.9,reviews:38,response:98,rinks:['Chelsea Piers Connecticut','Terry Conners Ice Rink']},
 {id:'coach-evan',first_name:'Evan',last_name:'Caruso',email:'evan@demo.coachmatchct.com',headline:'Shooting and offensive-skills coach',biography:'Skills coach helping players create space, release faster, and finish under pressure.',specialty:'Shooting & scoring',years:8,rate:85,radius:30,rating:4.8,reviews:27,response:94,rinks:['Wonderland of Ice','SportsCenter of Connecticut']},
 {id:'coach-nina',first_name:'Nina',last_name:'Patel',email:'nina@demo.coachmatchct.com',headline:'Goaltending development coach',biography:'Goalie specialist building movement, tracking, rebound control, and game-ready habits.',specialty:'Goaltending',years:9,rate:110,radius:35,rating:5,reviews:19,response:100,rinks:['Northford Ice Pavilion','Ralph Walker Skating Rink']},
 {id:'coach-marcus',first_name:'Marcus',last_name:'Reid',email:'marcus@demo.coachmatchct.com',headline:'Defense and hockey-IQ coach',biography:'Former NCAA defenseman teaching retrievals, transitions, gap control, and decision-making.',specialty:'Defense & game IQ',years:14,rate:90,radius:30,rating:4.9,reviews:31,response:96,rinks:['Danbury Ice Arena','Winter Garden Ice Arena']}
];
const linkCoach = db.prepare('INSERT OR IGNORE INTO coach_rinks(coach_id,rink_id,is_primary) SELECT ?,id,? FROM rinks WHERE name=?');
const seedAll = db.transaction(() => { for (const coach of coaches) { seedCoach.run(coach); coach.rinks.forEach((rink,index)=>linkCoach.run(coach.id,index===0?1:0,rink)); } });
seedAll();

db.prepare(`INSERT OR IGNORE INTO customers(id,email,first_name,last_name,phone) VALUES ('customer-alex','alex@demo.coachmatchct.com','Alex','Rivera','203-555-0201')`).run();
db.prepare(`INSERT OR IGNORE INTO players(id,customer_id,first_name,birth_year,level,position,goals,guardian_consent) VALUES ('player-liam','customer-alex','Liam',2014,'AA travel','forward','Acceleration and first three strides',1)`).run();
const chelsea = db.prepare(`SELECT id FROM rinks WHERE name='Chelsea Piers Connecticut'`).get();
db.prepare(`INSERT OR IGNORE INTO coaching_requests(id,player_id,title,details,specialty,preferred_rink_id,preferred_date,time_window_start,time_window_end,min_budget,max_budget,ice_status) VALUES ('request-liam','player-liam','U12 power skating and acceleration','Improve first three strides and acceleration before tryouts.','Power skating & edge work',?,date('now','+7 day'),'17:00','20:00',80,120,'needs_arrangement')`).run(chelsea.id);

console.log(`CoachMatch database ready: ${db.prepare('SELECT COUNT(*) count FROM rinks').get().count} rinks, ${db.prepare('SELECT COUNT(*) count FROM coaches').get().count} coaches.`);
db.close();

