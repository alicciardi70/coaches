export const rinks = [
  ['Wonderland of Ice','Bridgeport'],['Champions Skating Center','Cromwell'],['Danbury Ice Arena','Danbury'],['Darien Ice House','Darien'],['Martire Family Arena','Fairfield'],['Dorothy Hamill Skating Rink','Greenwich'],['Louis Astorino Ice Arena','Hamden'],['Ralph Walker Skating Rink','New Haven'],['Northford Ice Pavilion','Northford'],['SoNo Ice House','Norwalk'],['SportsCenter of Connecticut','Shelton'],['International Skating Center of Connecticut','Simsbury'],['Chelsea Piers Connecticut','Stamford'],['Stamford Twin Rinks','Stamford'],['Terry Conners Ice Rink','Stamford'],['Wings Arena','Stamford'],['Veterans Memorial Skating Rink','West Hartford']
].map(([name,city],i)=>({id:i+1,name,city,state:'CT'}));

export const coaches = [
 {id:1,name:'Maya Thompson',initials:'MT',specialty:'Power skating & edge work',rating:4.9,reviews:38,rate:95,years:11,rinks:['Chelsea Piers Connecticut','Terry Conners Ice Rink'],badges:['Background checked','USA Hockey'],color:'#d8ff55'},
 {id:2,name:'Evan Caruso',initials:'EC',specialty:'Shooting & offensive skills',rating:4.8,reviews:27,rate:85,years:8,rinks:['Wonderland of Ice','SportsCenter of Connecticut'],badges:['Background checked','SafeSport'],color:'#74d4ff'},
 {id:3,name:'Nina Patel',initials:'NP',specialty:'Goaltending development',rating:5.0,reviews:19,rate:110,years:9,rinks:['Northford Ice Pavilion','Ralph Walker Skating Rink'],badges:['Background checked','Goalie specialist'],color:'#ffb86b'},
 {id:4,name:'Marcus Reid',initials:'MR',specialty:'Defense & game IQ',rating:4.9,reviews:31,rate:90,years:14,rinks:['Danbury Ice Arena','Winter Garden Ice Arena'],badges:['NCAA alumni','SafeSport'],color:'#c9b5ff'}
];

export const requests = [
 {id:101,player:'Liam, 12',level:'AA travel',goal:'Improve first three strides and acceleration before tryouts.',rink:'Chelsea Piers Connecticut',window:'Tue or Thu · 5–8 PM',budget:'$80–$120/hr',offers:3,posted:'18 min ago'},
 {id:102,player:'Sofia, 10',level:'First-year goalie',goal:'Build stance, angles, and rebound-control fundamentals.',rink:'Northford Ice Pavilion',window:'Sat · 9 AM–1 PM',budget:'Up to $110/hr',offers:1,posted:'1 hr ago'},
 {id:103,player:'Noah, 15',level:'High school varsity',goal:'Shooting under pressure and quicker release.',rink:'Wonderland of Ice',window:'Weekdays · after 6 PM',budget:'$75–$100/hr',offers:4,posted:'3 hrs ago'}
];
