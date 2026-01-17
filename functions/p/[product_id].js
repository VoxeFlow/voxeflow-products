export async function onRequest(context) {
  const { params, env } = context;
  const productId = (params.product_id || "").trim();

  if (!productId) {
    return new Response("missing product_id", { status: 400 });
  }

  const url = `${env.SUPABASE_URL}/rest/v1/affiliate_links_latest?product_id=eq.${encodeURIComponent(productId)}&select=product_id,original_url,affiliate_url,created_at,nome,source`;

  const r = await fetch(url, {
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${env.SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
  });

  if (!r.ok) {
    const t = await r.text();
    return new Response(`supabase error: ${t}`, { status: 500 });
  }

  const rows = await r.json();
  const row = rows?.[0];

  if (!row) {
    return new Response("not found", { status: 404 });
  }

  const original = row.original_url || "#";
  const affiliate = row.affiliate_url || "#";

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${row.product_id} - VoxeFlow</title>
  <meta name="robots" content="noindex,nofollow" />
  <style>
    body{font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto; margin:0; background:#0b0f14; color:#e6edf3;}
    .wrap{max-width:860px; margin:0 auto; padding:24px;}
    .card{background:#0f1620; border:1px solid #223043; border-radius:16px; padding:20px;}
    a{color:#7dd3fc; text-decoration:none}
    .btn{display:inline-block; background:#22c55e; color:#06210f; padding:12px 16px; border-radius:12px; font-weight:700}
    .muted{color:#9aa6b2; font-size:14px}
    .row{display:flex; gap:12px; flex-wrap:wrap; align-items:center; justify-content:space-between}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="row">
        <div>
          <div class="muted">Produto</div>
          <h1 style="margin:6px 0 0 0;">${row.product_id}</h1>
          <div class="muted" style="margin-top:6px;">Atualizado em: ${row.created_at}</div>
        </div>
        <div>
          <a class="btn" href="${affiliate}" rel="nofollow sponsored" target="_blank">Comprar agora</a>
        </div>
      </div>

      <hr style="border:0;border-top:1px solid #223043; margin:18px 0;" />

      <div class="muted">Link original (fonte)</div>
      <div style="margin-top:6px;"><a href="${original}" target="_blank" rel="noreferrer">${original}</a></div>

      <div class="muted" style="margin-top:18px;">Origem</div>
      <div style="margin-top:6px;">${row.source || "-"} • ${row.nome || "-"}</div>
    </div>
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
