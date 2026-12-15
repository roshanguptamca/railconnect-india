export default async function handler(req,res){
res.setHeader('Cache-Control','no-store');
if(req.method!=='GET')return res.status(405).json({error:'GET only'});
const {src,dst,date}=req.query;
if(![src,dst].every(x=>typeof x==='string'&&/^[A-Z]{2,5}$/.test(x))||src===dst||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return res.status(400).json({error:'Invalid stations or date'});
const stamp=Date.parse(date+'T00:00:00Z'),today=new Date(Date.now()+19800000).toISOString().slice(0,10);
if(!Number.isFinite(stamp)||new Date(stamp).toISOString().slice(0,10)!==date||date<today||stamp>Date.parse(today)+65*86400000)return res.status(400).json({error:'Invalid booking date'});
if(!process.env.RAIL_API_URL)return res.status(503).json({error:'Live provider not configured. Import a saved JSON snapshot instead.'});
try{
const url=new URL(process.env.RAIL_API_URL);if(url.protocol!=='https:')throw Error('HTTPS required');
url.searchParams.set('sourceStationCode',src);url.searchParams.set('destinationStationCode',dst);url.searchParams.set('dateOfJourney',date.split('-').reverse().join('-'));
const headers={Accept:'application/json'};if(process.env.RAIL_API_TOKEN)headers.Authorization='Bearer '+process.env.RAIL_API_TOKEN;
const r=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(10000)});
if(!r.ok)return res.status(503).json({error:'Provider unavailable or request restricted'});
const j=await r.json();if(!Array.isArray(j.data?.trainList))throw Error('Invalid provider response');
for(const t of j.data.trainList)for(const a of Object.values(t.availabilityCache||{}))a.date=date;
return res.json({data:{trainList:j.data.trainList.map(t=>({trainNumber:t.trainNumber,trainName:t.trainName,fromStnCode:t.fromStnCode,toStnCode:t.toStnCode,departureTime:t.departureTime,duration:t.duration,hasDeparted:t.hasDeparted,availabilityCache:t.availabilityCache}))}});
}catch{return res.status(503).json({error:'Provider unavailable'});}
}