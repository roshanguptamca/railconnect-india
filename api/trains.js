import { searchTrains } from '../lib/api.js';

export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET') return res.status(405).json({error:'GET only'});
  const {src,dst,date}=req.query;
  if(![src,dst].every(x=>typeof x==='string'&&/^[A-Z]{2,5}$/.test(x))||src===dst||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.status(400).json({error:'Invalid stations or date'});
  const stamp=Date.parse(date+'T00:00:00Z'),today=new Date(Date.now()+19800000).toISOString().slice(0,10);
  if(!Number.isFinite(stamp)||new Date(stamp).toISOString().slice(0,10)!==date||date<today||stamp>Date.parse(today)+65*86400000) return res.status(400).json({error:'Invalid booking date'});
  try {
    const trains=await searchTrains(src,dst,date);
    return res.json({data:{trainList:trains.map(t=>({
      trainNumber:t.trainNumber,trainName:t.trainName,fromStnCode:t.fromStnCode,toStnCode:t.toStnCode,departureTime:t.departureTime,duration:t.duration,hasDeparted:t.hasDeparted,
      availabilityCache:Object.fromEntries(Object.entries(t.availabilityCache||{}).filter(([,a])=>a?.quota==='GN').map(([cls,a])=>[cls,{...a,date}]))
    }))}});
  } catch(e) {
    const code = e.cause?.code || e.code || e.name || 'UNKNOWN';
    const safeCode = /^[A-Z0-9_]{2,64}$/.test(code) ? code : 'UPSTREAM_ERROR';
    console.error('Railway provider request failed', { code: safeCode, kind: e.name, upstreamStatus: /^Railway provider HTTP [0-9]{3}$/.test(e.message) ? e.message.slice(-3) : undefined });
    const details = {
      ENOTFOUND: 'Provider DNS lookup failed',
      EAI_AGAIN: 'Provider DNS temporarily unavailable',
      ECONNREFUSED: 'Provider refused the connection',
      ECONNRESET: 'Provider closed the connection',
      ETIMEDOUT: 'Provider connection timed out',
      UND_ERR_CONNECT_TIMEOUT: 'Provider connection timed out',
      CERT_HAS_EXPIRED: 'Provider TLS certificate expired',
      UNABLE_TO_VERIFY_LEAF_SIGNATURE: 'Provider TLS certificate could not be verified',
      ERR_TLS_CERT_ALTNAME_INVALID: 'Provider TLS hostname mismatch'
    };
    const reason = details[safeCode] || (e.name === 'TimeoutError' ? 'Provider request timed out' : /^Railway provider HTTP [0-9]{3}$/.test(e.message) ? e.message : e.message === 'Invalid railway provider response' ? e.message : 'Provider request failed');
    return res.status(503).json({error:reason,code:safeCode});
  }
}
