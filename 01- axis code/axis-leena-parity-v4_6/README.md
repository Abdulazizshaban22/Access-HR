
# Axis HR — Leena Parity++ v4.6

**الهدف**: مطابقة/تفوق قدرات Leena AI في HR Service Delivery: Helpdesk ذكي، Knowledge Management، Deflection عبر وكيل محادثة متعدد القنوات (Slack/Teams/WhatsApp)، وواجهات للوكيل والتحليلات.

## ما يتضمنه
- Service Desk:
  - `/servicedesk/tickets/*` — إنشاء/رد/حل + SLA (نواة).
  - `/servicedesk/kb/*` — قاعدة معرفة متعددة اللغات + تقييم المقالات.
  - `/servicedesk/analytics` — KPIs (Created/Resolved/Deflected%).

- Agentic AI:
  - `/ai/deflection/answer` — محاولة الإجابة من قاعدة المعرفة (تصنيف وثوقية).
  - `/ai/nlu/route` — نواة توجيه نيات.
  - قنوات: `/channels/slack|teams|whatsapp/webhook` (سكلتونات جاهزة للربط).

- Workflows:
  - قواعد بسيطة لردود تلقائية / إنشاء تذكرة / إسناد.

- Web (Next.js):
  - `web/app/agent/console` — قائمة التذاكر.
  - `web/app/admin/kb` — إدارة المقالات.
  - `web/app/admin/servicedesk-analytics` — تحليلات الخدمة.
  - `web/app/admin/channels` — ربط القنوات.

- Mobile (Expo):
  - تبويب **HR Chat** للمحادثة مع الذكاء (deflection أولي).

## ملاحظات تشغيل
- وصّل Slack/Teams/WhatsApp على المسارات المذكورة مع التحقق من التوقيع.
- بدّل خوارزمية deflection لاحقًا بـ embeddings + pgvector + RAG.
- ادعم الترجمة التلقائية والمرادفات لرفع معدل التطابق.
