import { coaches as demoCoaches, requests as demoRequests, rinks as demoRinks } from './demo';

const base = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8004').replace(/\/$/, '');
const getJson = async (path: string) => { const response = await fetch(`${base}${path}`); if (!response.ok) throw new Error(`${path} returned ${response.status}`); return response.json(); };

export async function loadMarketplace() {
  try {
    const [rinkRows, coachRows, requestRows] = await Promise.all([getJson('/api/rinks'), getJson('/api/coaches'), getJson('/api/requests')]);
    return {
      live: true,
      rinks: rinkRows.map((r: any) => ({ id: r.id, name: r.name, city: r.city, state: r.state })),
      coaches: coachRows.map((c: any, index: number) => ({ id:c.id,name:`${c.first_name} ${c.last_name}`,initials:`${c.first_name[0]}${c.last_name[0]}`,specialty:c.specialty,rating:c.average_rating,reviews:c.review_count,rate:c.base_hourly_rate,years:c.years_coaching,rinks:c.rinks,badges:[c.background_checked?'Background checked':null,c.safesport_verified?'SafeSport':null].filter((badge): badge is string => Boolean(badge)),color:['#d8ff55','#74d4ff','#ffb86b','#c9b5ff'][index%4] })),
      requests: requestRows.map((r: any) => ({ id:r.id,player:`${r.player_name}, ${r.birth_year?new Date().getFullYear()-r.birth_year:'age private'}`,level:r.level,goal:r.details,rink:r.rink||'Flexible location',window:[r.preferred_date,r.time_window_start&&`${r.time_window_start}–${r.time_window_end}`].filter(Boolean).join(' · '),budget:r.min_budget&&r.max_budget?`$${r.min_budget}–$${r.max_budget}/hr`:r.max_budget?`Up to $${r.max_budget}/hr`:'Open budget',offers:r.offer_count,posted:'Recently' })),
    };
  } catch (error) {
    console.warn('Using demo marketplace data because the API is unavailable.', error);
    return { live:false, rinks:demoRinks, coaches:demoCoaches, requests:demoRequests };
  }
}
