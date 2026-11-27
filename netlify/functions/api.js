exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: { ...headers, 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }, body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ success: false, error: 'Vain POST-pyynnöt sallitaan.' }) };
  }

  const gasUrl = process.env.GAS_WEB_APP_URL;
  const apiKey = process.env.GAS_API_KEY;
  if (!gasUrl || !apiKey) {
    return { statusCode: 500, headers, body: JSON.stringify({ success: false, error: 'Testipalvelimen asetukset puuttuvat.' }) };
  }

  let incoming;
  try {
    incoming = JSON.parse(event.body || '{}');
  } catch (_) {
    return { statusCode: 400, headers, body: JSON.stringify({ success: false, error: 'Virheellinen pyyntö.' }) };
  }

  try {
    const response = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: incoming.action, data: incoming.data || {}, apiKey })
    });
    const text = await response.text();
    let result;
    try { result = JSON.parse(text); }
    catch (_) { throw new Error('Apps Script palautti odottamattoman vastauksen.'); }
    return { statusCode: response.ok ? 200 : response.status, headers, body: JSON.stringify(result) };
  } catch (error) {
    return { statusCode: 502, headers, body: JSON.stringify({ success: false, error: error.message || 'Yhteys Apps Scriptiin epäonnistui.' }) };
  }
};
