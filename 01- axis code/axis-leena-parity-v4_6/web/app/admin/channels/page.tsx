
// web/app/admin/channels/page.tsx
'use client'
export default function Page(){
  return (<main style={{padding:24}}>
    <h1>قنوات المحادثة</h1>
    <p>اربط Slack/Teams/WhatsApp عبر Webhooks وSecrets.</p>
    <ul>
      <li>/api/channels/slack/webhook</li>
      <li>/api/channels/teams/webhook</li>
      <li>/api/channels/whatsapp/webhook</li>
    </ul>
  </main>)
}
