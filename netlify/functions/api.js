
exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: 'Method not allowed'
    };
  }

  const gasUrl = process.env.GAS_WEB_APP_URL;
  const apiKey = process.env.GAS_API_KEY;

  if (!gasUrl || !apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        error: 'Palvelimen asetukset puuttuvat.'
      })
    };
  }

  try {
    const incoming = JSON.parse(event.body || '{}');

    const upstream = await fetch(gasUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action: incoming.action,
        data: incoming.data,
        apiKey: apiKey
      }),
      redirect: 'follow'
    });

    const text = await upstream.text();
    let result;

    try {
      result = JSON.parse(text);
    } catch (_) {
      throw new Error(
        'Google Apps Script ei palauttanut JSON-vastausta. Tarkista käyttöönotto ja käyttöoikeudet.'
      );
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      },
      body: JSON.stringify(result)
    };

  } catch (err) {
    return {
      statusCode: 502,
      headers: {
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: JSON.stringify({
        success: false,
        error: err.message || 'Yhteysvirhe.'
      })
    };
  }
};
