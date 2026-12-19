export async function notifyWebhook(webhookUrl, event, payload) {
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Peopi-Event': event,
      'X-Service-Token': process.env.API_TOKEN || ''
    },
    body: JSON.stringify({
      event,
      timestamp: new Date().toISOString(),
      data: payload
    })
  });

  return {
    ok: response.ok,
    status: response.status
  };
}
