import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { SimulationKind } from '../types/arch';

interface SimulationProps {
  kind: SimulationKind;
  onSound?: (kind: 'click' | 'success' | 'error') => void;
}

export function LectureSimulation({ kind, onSound }: SimulationProps) {
  switch (kind) {
    case 'webhook':
      return <WebhookSim onSound={onSound} />;
    case 'idempotency':
      return <IdempotencySim onSound={onSound} />;
    case 'queue':
      return <QueueSim onSound={onSound} />;
    case 'circuit':
      return <CircuitSim onSound={onSound} />;
    case 'cicd':
      return <CicdSim onSound={onSound} />;
    case 'datadog':
      return <DatadogSim onSound={onSound} />;
    case 'payment':
      return <PaymentSim onSound={onSound} />;
    case 'auth':
      return <AuthSim onSound={onSound} />;
    case 'visualdiff':
      return <VisualDiffSim />;
    case 'analytics':
      return <AnalyticsSim onSound={onSound} />;
    case 'ai':
      return <AiGuardrailSim />;
    default:
      return <ApiSim onSound={onSound} />;
  }
}

/* 1. Webhook client <-> server animation + HMAC / duplicate / out-of-order lab */
function WebhookSim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [validHmac, setValidHmac] = useState(true);
  const [freshTs, setFreshTs] = useState(true);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [events, setEvents] = useState<{ id: string; type: string; status: string; note: string }[]>([]);
  const [orderState, setOrderState] = useState('ORDER_CREATED');
  const [firing, setFiring] = useState(false);

  const sendWebhook = (evtType: 'payment.paid' | 'refund.issued', forceDup = false) => {
    setFiring(true);
    setTimeout(() => setFiring(false), 700);
    const id = forceDup && seenIds.length > 0 ? seenIds[seenIds.length - 1] : `evt_${Math.floor(1000 + Math.random() * 9000)}`;

    if (!validHmac) {
      onSound?.('error');
      setEvents((prev) => [{ id, type: evtType, status: '401', note: 'HMAC-SHA256 mismatch — rejected' }, ...prev].slice(0, 5));
      return;
    }
    if (!freshTs) {
      onSound?.('error');
      setEvents((prev) => [{ id, type: evtType, status: '401', note: 'Expired timestamp (>5 min replay window)' }, ...prev].slice(0, 5));
      return;
    }
    if (seenIds.includes(id)) {
      onSound?.('click');
      setEvents((prev) => [{ id, type: evtType, status: '200', note: 'Duplicate ignored (idempotent), replied 200 fast' }, ...prev].slice(0, 5));
      return;
    }

    onSound?.('success');
    setSeenIds((prev) => [...prev, id]);
    if (evtType === 'payment.paid') {
      setOrderState('PAID');
      setEvents((prev) => [{ id, type: evtType, status: '200', note: 'Stored & marked PAID via store.PayOrder' }, ...prev].slice(0, 5));
    } else {
      const note = orderState === 'ORDER_CREATED'
        ? 'Out-of-order refund buffered until PAID arrives'
        : 'Refund recorded safely';
      setOrderState(orderState === 'ORDER_CREATED' ? 'ORDER_CREATED' : 'REFUNDED');
      setEvents((prev) => [{ id, type: evtType, status: '200', note }, ...prev].slice(0, 5));
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#f4efe6] border-2 border-[#1b2032] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="font-pixel text-xs text-[#1b2032]">DISTRIBUTED DESIGN & WEBHOOK</span>
          <span className="font-mono text-xs font-semibold text-[#4338ca]">
            Order State: {orderState}
          </span>
        </div>

        <svg viewBox="0 0 540 120" className="w-full h-28 bg-[#fffdf8] border-2 border-[#1b2032]">
          <rect x="24" y="28" width="128" height="64" fill="#fffdf8" stroke="#1b2032" strokeWidth="3" />
          <text x="88" y="56" textAnchor="middle" fontSize="13" fontFamily="Silkscreen, monospace" fill="#1b2032">
            CLIENT
          </text>
          <text x="88" y="75" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#475569">
            Xsolla PSP
          </text>

          <rect x="388" y="28" width="128" height="64" fill="#e0e7ff" stroke="#1b2032" strokeWidth="3" />
          <text x="452" y="56" textAnchor="middle" fontSize="13" fontFamily="Silkscreen, monospace" fill="#1b2032">
            SERVER
          </text>
          <text x="452" y="75" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#4338ca">
            /webhooks/pay
          </text>

          <path d="M158 46 L380 46" stroke="#4338ca" strokeWidth="3" className="animate-dash" />
          <polygon points="374,39 386,46 374,53" fill="#4338ca" />
          <text x="270" y="34" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#4338ca">
            POST + HMAC-SHA256 + timestamp
          </text>

          <path d="M382 78 L160 78" stroke={validHmac && freshTs ? '#059669' : '#dc2626'} strokeWidth="3" className="animate-dash-reverse" />
          <polygon points="166,71 154,78 166,85" fill={validHmac && freshTs ? '#059669' : '#dc2626'} />
          <text x="270" y="98" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill={validHmac && freshTs ? '#059669' : '#dc2626'}>
            {validHmac && freshTs ? '200 OK (reply fast, verify stored)' : '401 REJECTED (bad signature / stale)'}
          </text>

          {firing && (
            <circle cx="270" cy="46" r="7" fill="#d97706" stroke="#1b2032" strokeWidth="2" className="animate-pulse-dot" />
          )}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#1b2032] cursor-pointer">
          <input type="checkbox" checked={validHmac} onChange={(e) => setValidHmac(e.target.checked)} className="accent-[#4338ca]" />
          Valid HMAC-SHA256
        </label>
        <label className="flex items-center gap-2 text-xs font-semibold text-[#1b2032] cursor-pointer">
          <input type="checkbox" checked={freshTs} onChange={(e) => setFreshTs(e.target.checked)} className="accent-[#4338ca]" />
          Timestamp within 5 min
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => sendWebhook('payment.paid')} className="pixel-btn bg-[#4338ca] text-[#fffdf8] px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
          <Send className="w-3.5 h-3.5" />
          Send payment.paid
        </button>
        <button type="button" onClick={() => sendWebhook('payment.paid', true)} className="pixel-btn bg-[#d97706] text-[#fffdf8] px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
          <RefreshCw className="w-3.5 h-3.5" />
          Replay Duplicate
        </button>
        <button type="button" onClick={() => sendWebhook('refund.issued')} className="pixel-btn bg-[#fffdf8] text-[#1b2032] px-3 py-1.5 text-xs font-semibold cursor-pointer">
          Send Out-of-Order Refund
        </button>
      </div>

      <div className="bg-[#161b2e] border-2 border-[#1b2032] p-3 font-mono text-xs space-y-1.5 min-h-[92px]">
        <p className="text-[#94a3b8]">/webhook-dashboard delivery log</p>
        {events.length === 0 ? (
          <p className="text-[#64748b]">Click a button above to fire a webhook call.</p>
        ) : (
          events.map((ev, idx) => (
            <div key={`${ev.id}-${idx}`} className="flex flex-wrap items-center gap-2">
              <span className={ev.status === '200' ? 'text-[#34d399]' : 'text-[#f87171]'}>[{ev.status}]</span>
              <span className="text-[#fcd34d]">{ev.id}</span>
              <span className="text-[#e2e8f0]">{ev.type}</span>
              <span className="text-[#94a3b8]">— {ev.note}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* 2. Idempotency Key Retry Simulator */
function IdempotencySim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [useKey, setUseKey] = useState(true);
  const [charges, setCharges] = useState<string[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const [orderKey] = useState('b7c9-4e2f-99a1');

  const submitCheckout = () => {
    if (useKey && charges.length > 0) {
      onSound?.('click');
      setLog((p) => [`[200 REPLAY] Key ${orderKey} matched → returned existing charge (${charges[0]}). $0 extra charged.`, ...p].slice(0, 5));
      return;
    }
    const id = `chg_${Math.floor(100 + Math.random() * 899)}`;
    onSound?.(charges.length > 0 ? 'error' : 'success');
    setCharges((p) => [...p, id]);
    setLog((p) => [
      charges.length > 0
        ? `[201 DOUBLE CHARGE!] No key sent → charged customer AGAIN (${id})!`
        : `[201 CREATED] Charged $19.98 (${id}) and stored key ${orderKey}.`,
      ...p,
    ].slice(0, 5));
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#f4efe6] border-2 border-[#1b2032] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-pixel text-xs text-[#1b2032]">DOUBLE-CLICK / TIMEOUT RETRY TEST</p>
          <p className="text-xs text-[#334155] mt-1">Click Submit twice fast to see why Idempotency-Key matters.</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-xs text-[#475569]">Total Charged</p>
          <p className={`font-pixel text-lg ${charges.length > 1 ? 'text-[#dc2626]' : 'text-[#059669]'}`}>
            ${(charges.length * 19.98).toFixed(2)} ({charges.length}×)
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input type="checkbox" checked={useKey} onChange={(e) => setUseKey(e.target.checked)} className="accent-[#4338ca]" />
          Send <code className="font-mono bg-[#e8e0d2] px-1">Idempotency-Key: {orderKey}</code>
        </label>
        <button type="button" onClick={submitCheckout} className="pixel-btn bg-[#4338ca] text-[#fffdf8] px-3.5 py-1.5 text-xs font-semibold cursor-pointer">
          POST /checkout ($19.98)
        </button>
        <button
          type="button"
          onClick={() => {
            setCharges([]);
            setLog([]);
          }}
          className="pixel-btn bg-[#fffdf8] px-3 py-1.5 text-xs font-semibold cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="bg-[#161b2e] border-2 border-[#1b2032] p-3 font-mono text-xs space-y-1.5 min-h-[100px]">
        {log.length === 0 ? (
          <p className="text-[#64748b]">Press POST /checkout multiple times to test retry safety.</p>
        ) : (
          log.map((line, i) => (
            <p key={i} className={line.includes('DOUBLE') ? 'text-[#f87171]' : line.includes('REPLAY') ? 'text-[#fcd34d]' : 'text-[#34d399]'}>
              {line}
            </p>
          ))
        )}
      </div>
    </div>
  );
}

/* 3. RabbitMQ Queue, Outbox, Fan-out & DLQ Simulator (matches prep-rabbitmq-homework.pdf) */
function QueueSim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [rabbitUp, setRabbitUp] = useState(true);
  const [analyticsUp, setAnalyticsUp] = useState(true);
  const [outbox, setOutbox] = useState<string[]>([]);
  const [emailQueue, setEmailQueue] = useState<string[]>(['order.paid:1']);
  const [analyticsQueue, setAnalyticsQueue] = useState<string[]>(['order.paid:1']);
  const [processedIds, setProcessedIds] = useState<string[]>([]);
  const [dlq, setDlq] = useState<string[]>([]);
  const [nextOrder, setNextOrder] = useState(2);
  const [log, setLog] = useState<string[]>([
    'Ready! Try stopping RabbitMQ (Ex 2), publishing 999 twice (Ex 1), or stopping Analytics (Ex 4).',
  ]);

  const addLog = (line: string) => setLog((prev) => [line, ...prev].slice(0, 6));

  const placeOrder = (customId?: string, poison = false) => {
    const id = customId ?? (poison ? `poison.${Math.floor(10 + Math.random() * 89)}` : `order.paid:${nextOrder}`);
    if (!customId && !poison) setNextOrder((n) => n + 1);

    if (!rabbitUp && !poison) {
      setOutbox((prev) => [...prev, id]);
      onSound?.('click');
      addLog(`[HTTP 201] RabbitMQ DOWN → saved ${id} in outbox (sent_at = NULL).`);
      return;
    }

    if (poison) {
      setEmailQueue((prev) => [...prev, id]);
      onSound?.('error');
      addLog(`[PUBLISHED] Added unreadable note ${id} to order_notifications.`);
      return;
    }

    setEmailQueue((prev) => [...prev, id]);
    setAnalyticsQueue((prev) => [...prev, id]);
    onSound?.('click');
    addLog(`[EXCHANGE] Copied ${id} → order_notifications + order_analytics.`);
  };

  const toggleRabbit = () => {
    const next = !rabbitUp;
    setRabbitUp(next);
    if (next && outbox.length > 0) {
      setEmailQueue((q) => [...q, ...outbox]);
      setAnalyticsQueue((q) => [...q, ...outbox]);
      addLog(`[OUTBOX FLUSHED] RabbitMQ back! Published ${outbox.length} note(s) & filled sent_at.`);
      setOutbox([]);
      onSound?.('success');
    } else {
      addLog(next ? '[RABBITMQ UP] Ready for deliveries.' : '[RABBITMQ STOPPED] New orders wait in outbox.');
      onSound?.('click');
    }
  };

  const consumeEmail = () => {
    if (emailQueue.length === 0) return;
    const [head, ...rest] = emailQueue;
    setEmailQueue(rest);

    if (head.startsWith('poison')) {
      setDlq((d) => [head, ...d].slice(0, 8));
      onSound?.('error');
      addLog(`[DLQ] Unreadable ${head} moved to order_notifications.dlq.`);
      return;
    }

    if (processedIds.includes(head)) {
      onSound?.('click');
      addLog(`[SKIP] duplicate message_id=${head} already in processed_messages — no 2nd email!`);
      return;
    }

    setProcessedIds((p) => [head, ...p]);
    onSound?.('success');
    addLog(`[EMAIL SENT] Wrote ${head} to processed_messages, sent email & Acked.`);
  };

  const consumeAnalytics = () => {
    if (!analyticsUp) {
      onSound?.('error');
      addLog('[ANALYTICS OFF] Notes wait safely in order_analytics until restarted.');
      return;
    }
    if (analyticsQueue.length === 0) return;
    const [head, ...rest] = analyticsQueue;
    setAnalyticsQueue(rest);
    onSound?.('success');
    addLog(`[ANALYTICS] Counted ${head} & Acked.`);
  };

  const replayDlq = () => {
    if (dlq.length === 0) return;
    const count = dlq.length;
    setEmailQueue((q) => [...q, ...dlq]);
    setDlq([]);
    onSound?.('click');
    addLog(`[dlq-replay --limit 10] Moved ${count} note(s) back to order_notifications.`);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 bg-[#f4efe6] border-2 border-[#1b2032] p-2.5">
        <button
          type="button"
          onClick={toggleRabbit}
          className={`px-2.5 py-1 text-[11px] font-mono font-semibold border-2 border-[#1b2032] cursor-pointer ${rabbitUp ? 'bg-[#059669] text-[#fffdf8]' : 'bg-[#dc2626] text-[#fffdf8]'}`}
        >
          RabbitMQ: {rabbitUp ? 'UP' : 'STOPPED'}
        </button>
        <button
          type="button"
          onClick={() => {
            const next = !analyticsUp;
            setAnalyticsUp(next);
            addLog(next ? '[ANALYTICS UP] Restarted — click Consume Analytics to catch up!' : '[ANALYTICS STOPPED] Emails still keep sending.');
            onSound?.('click');
          }}
          className={`px-2.5 py-1 text-[11px] font-mono font-semibold border-2 border-[#1b2032] cursor-pointer ${analyticsUp ? 'bg-[#0284c7] text-[#fffdf8]' : 'bg-[#d97706] text-[#fffdf8]'}`}
        >
          Analytics: {analyticsUp ? 'UP' : 'STOPPED'}
        </button>
        <span className="font-mono text-[11px] text-[#334155]">
          processed_messages: {processedIds.length}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="bg-[#e0e7ff] border-2 border-[#1b2032] p-2.5">
          <p className="font-pixel text-[9px] mb-1.5">OUTBOX ({outbox.length})</p>
          <div className="flex flex-wrap gap-1 min-h-[34px]">
            {outbox.map((m, i) => (
              <span key={`${m}-${i}`} className="font-mono text-[10px] px-1 border border-[#1b2032] bg-[#fffdf8]">
                {m}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-[#fef3c7] border-2 border-[#1b2032] p-2.5">
          <p className="font-pixel text-[9px] mb-1.5">EMAIL Q ({emailQueue.length})</p>
          <div className="flex flex-wrap gap-1 min-h-[34px]">
            {emailQueue.map((m, i) => (
              <span key={`${m}-${i}`} className={`font-mono text-[10px] px-1 border border-[#1b2032] ${m.startsWith('poison') ? 'bg-[#fee2e2] text-[#991b1b]' : 'bg-[#fffdf8]'}`}>
                {m}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-[#e0f2fe] border-2 border-[#1b2032] p-2.5">
          <p className="font-pixel text-[9px] mb-1.5">ANALYTICS Q ({analyticsQueue.length})</p>
          <div className="flex flex-wrap gap-1 min-h-[34px]">
            {analyticsQueue.map((m, i) => (
              <span key={`${m}-${i}`} className="font-mono text-[10px] px-1 border border-[#1b2032] bg-[#fffdf8]">
                {m}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-[#fee2e2] border-2 border-[#1b2032] p-2.5">
          <p className="font-pixel text-[9px] mb-1.5">DLQ ({dlq.length})</p>
          <div className="flex flex-wrap gap-1 min-h-[34px]">
            {dlq.map((m, i) => (
              <span key={`${m}-${i}`} className="font-mono text-[10px] px-1 border border-[#1b2032] bg-[#fffdf8] text-[#991b1b]">
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => placeOrder()} className="pixel-btn bg-[#4338ca] text-[#fffdf8] px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer">
          Place Order
        </button>
        <button type="button" onClick={() => placeOrder('order.paid:999')} className="pixel-btn bg-[#d97706] text-[#fffdf8] px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer">
          Publish 999 (Dup Test)
        </button>
        <button type="button" onClick={() => placeOrder(undefined, true)} className="pixel-btn bg-[#dc2626] text-[#fffdf8] px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer">
          Publish Poison
        </button>
        <button type="button" onClick={consumeEmail} className="pixel-btn bg-[#059669] text-[#fffdf8] px-2.5 py-1.5 text-[11px] font-semibold flex items-center gap-1 cursor-pointer">
          <Play className="w-3 h-3" />
          Email Worker
        </button>
        <button type="button" onClick={consumeAnalytics} className="pixel-btn bg-[#0284c7] text-[#fffdf8] px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer">
          Analytics Worker
        </button>
        {dlq.length > 0 && (
          <button type="button" onClick={replayDlq} className="pixel-btn bg-[#fffdf8] text-[#1b2032] px-2.5 py-1.5 text-[11px] font-semibold flex items-center gap-1 cursor-pointer">
            <RefreshCw className="w-3 h-3" />
            dlq-replay
          </button>
        )}
      </div>

      <div className="bg-[#161b2e] border-2 border-[#1b2032] p-2.5 font-mono text-[11px] space-y-1 min-h-[82px]">
        {log.map((line, i) => (
          <p
            key={`${i}-${line.slice(0, 12)}`}
            className={
              line.includes('DLQ') || line.includes('STOPPED') || line.includes('OFF')
                ? 'text-[#f87171]'
                : line.includes('SKIP') || line.includes('201')
                  ? 'text-[#fcd34d]'
                  : 'text-[#6ee7b7]'
            }
          >
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

/* 4. Circuit Breaker + Retry Jitter Simulator */
function CircuitSim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [breaker, setBreaker] = useState<'CLOSED' | 'OPEN' | 'HALF-OPEN'>('CLOSED');
  const [failures, setFailures] = useState(0);
  const [pspDown, setPspDown] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const callPsp = () => {
    if (breaker === 'OPEN') {
      onSound?.('error');
      setLog((p) => ['[FAST FAIL 503] Circuit OPEN — skipped slow PSP call in 1ms.', ...p].slice(0, 5));
      return;
    }
    if (pspDown) {
      const nextF = failures + 1;
      setFailures(nextF);
      onSound?.('error');
      if (nextF >= 3 || breaker === 'HALF-OPEN') {
        setBreaker('OPEN');
        setLog((p) => [`[TRIP → OPEN] Failure ${nextF}/3 — breaker opened to protect checkout-api.`, ...p].slice(0, 5));
      } else {
        setLog((p) => [`[502] PSP timeout (${nextF}/3 before opening breaker).`, ...p].slice(0, 5));
      }
    } else {
      setFailures(0);
      setBreaker('CLOSED');
      onSound?.('success');
      setLog((p) => ['[200 OK] Probe succeeded → Circuit CLOSED, traffic flowing.', ...p].slice(0, 5));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {(['CLOSED', 'OPEN', 'HALF-OPEN'] as const).map((s) => (
          <div
            key={s}
            className={`border-2 border-[#1b2032] p-3 text-center ${
              breaker === s
                ? s === 'CLOSED'
                  ? 'bg-[#d1fae5]'
                  : s === 'OPEN'
                    ? 'bg-[#fee2e2]'
                    : 'bg-[#fef3c7]'
                : 'bg-[#f4efe6] opacity-60'
            }`}
          >
            <p className="font-pixel text-xs">{s}</p>
            <p className="text-[11px] text-[#334155] mt-1">
              {s === 'CLOSED' ? 'Normal flow' : s === 'OPEN' ? 'Fast-fail' : 'Probe call'}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input type="checkbox" checked={pspDown} onChange={(e) => setPspDown(e.target.checked)} className="accent-[#dc2626]" />
          Simulate PSP Outage (100% fail)
        </label>
        <button type="button" onClick={callPsp} className="pixel-btn bg-[#4338ca] text-[#fffdf8] px-3.5 py-1.5 text-xs font-semibold cursor-pointer">
          Send Payment Call
        </button>
        {breaker === 'OPEN' && (
          <button
            type="button"
            onClick={() => setBreaker('HALF-OPEN')}
            className="pixel-btn bg-[#d97706] text-[#fffdf8] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            Test Half-Open Probe
          </button>
        )}
      </div>

      <div className="bg-[#161b2e] border-2 border-[#1b2032] p-3 font-mono text-xs space-y-1.5 min-h-[88px]">
        {log.length === 0 ? (
          <p className="text-[#64748b]">Toggle PSP outage and click Send Payment Call 3 times to trip the breaker.</p>
        ) : (
          log.map((l, i) => (
            <p key={i} className={l.includes('200') ? 'text-[#34d399]' : l.includes('OPEN') ? 'text-[#f87171]' : 'text-[#fcd34d]'}>
              {l}
            </p>
          ))
        )}
      </div>
    </div>
  );
}

/* 5. CI/CD Security Cloud Gate Simulator */
function CicdSim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [injectSecret, setInjectSecret] = useState(false);
  const [injectCve, setInjectCve] = useState(false);
  const [ran, setRan] = useState(false);

  const stages = [
    { name: 'gitleaks', ok: !injectSecret, note: injectSecret ? 'Hardcoded API key detected in .env!' : '0 secrets leaked' },
    { name: 'govulncheck', ok: !injectCve, note: injectCve ? 'Reachable CVE in dependency!' : 'No reachable Go CVEs' },
    { name: 'Trivy Image', ok: !injectCve, note: injectCve ? 'HIGH CVE in base image' : 'Distroless ~10MB clean' },
    { name: 'Supply-Chain', ok: true, note: 'npm ci --ignore-scripts verified' },
  ];

  const allPass = stages.every((s) => s.ok);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 bg-[#f4efe6] border-2 border-[#1b2032] p-3">
        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input type="checkbox" checked={injectSecret} onChange={(e) => { setInjectSecret(e.target.checked); setRan(false); }} className="accent-[#dc2626]" />
          Inject leaked secret
        </label>
        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input type="checkbox" checked={injectCve} onChange={(e) => { setInjectCve(e.target.checked); setRan(false); }} className="accent-[#dc2626]" />
          Inject vulnerable package
        </label>
        <button
          type="button"
          onClick={() => {
            setRan(true);
            onSound?.(allPass ? 'success' : 'error');
          }}
          className="pixel-btn bg-[#0284c7] text-[#fffdf8] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
        >
          Run GitLab Pipeline
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {stages.map((st) => (
          <div
            key={st.name}
            className={`border-2 border-[#1b2032] p-3 flex items-start gap-2.5 ${
              !ran ? 'bg-[#fffdf8]' : st.ok ? 'bg-[#d1fae5]' : 'bg-[#fee2e2]'
            }`}
          >
            {!ran ? (
              <ShieldCheck className="w-5 h-5 text-[#475569] shrink-0" />
            ) : st.ok ? (
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-[#dc2626] shrink-0" />
            )}
            <div>
              <p className="font-pixel text-xs">{st.name}</p>
              <p className="text-xs text-[#334155] mt-0.5">{ran ? st.note : 'Waiting for pipeline run'}</p>
            </div>
          </div>
        ))}
      </div>

      {ran && (
        <p className={`font-mono text-xs font-bold ${allPass ? 'text-[#059669]' : 'text-[#dc2626]'}`}>
          {allPass ? 'DEPLOY ALLOWED → Rolling update to Kubernetes (maxUnavailable: 0)' : 'PIPELINE BLOCKED → Fix finding before merging to main!'}
        </p>
      )}
    </div>
  );
}

/* 6. Datadog 4-Panel Dashboard Simulator (matches IMG_1864 sketch) */
function DatadogSim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [spike, setSpike] = useState(false);

  const bars = spike ? [25, 32, 28, 70, 92, 85, 64, 96] : [18, 22, 19, 25, 21, 20, 24, 19];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-pixel text-xs text-[#1b2032]">DATADOG 4-PANEL OBSERVABILITY</span>
        <button
          type="button"
          onClick={() => {
            const next = !spike;
            setSpike(next);
            onSound?.(next ? 'error' : 'success');
          }}
          className={`pixel-btn px-3 py-1 text-xs font-semibold cursor-pointer ${spike ? 'bg-[#059669] text-[#fffdf8]' : 'bg-[#dc2626] text-[#fffdf8]'}`}
        >
          {spike ? 'Resolve Latency Spike' : 'Simulate Flash-Sale Spike'}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div className="bg-[#161b2e] border-2 border-[#1b2032] p-3 text-[#e2e8f0]">
          <p className="font-pixel text-[11px] text-[#38bdf8] mb-2">DATADOG TIMESERIES</p>
          <div className="h-20 flex items-end gap-1.5">
            {bars.map((h, i) => (
              <div
                key={i}
                className={`flex-1 transition-all ${h > 60 ? 'bg-[#ef4444]' : 'bg-[#38bdf8]'}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <p className="font-mono text-[10px] text-[#94a3b8] mt-2">
            9×100ms + 1×10s → avg 1,090ms vs p99 {spike ? '10,000ms' : '245ms'}
          </p>
        </div>

        <div className="bg-[#fffdf8] border-2 border-[#1b2032] p-3">
          <p className="font-pixel text-[11px] text-[#1b2032] mb-2">METRICS (P99 · P95 · CPU)</p>
          <div className="grid grid-cols-3 gap-2 text-center font-mono">
            <div className="bg-[#f4efe6] p-2 border border-[#1b2032]">
              <p className="text-[10px] text-[#475569]">P99</p>
              <p className={`text-sm font-bold ${spike ? 'text-[#dc2626]' : 'text-[#059669]'}`}>
                {spike ? '2.4s' : '245ms'}
              </p>
            </div>
            <div className="bg-[#f4efe6] p-2 border border-[#1b2032]">
              <p className="text-[10px] text-[#475569]">P95</p>
              <p className={`text-sm font-bold ${spike ? 'text-[#d97706]' : 'text-[#0284c7]'}`}>
                {spike ? '890ms' : '118ms'}
              </p>
            </div>
            <div className="bg-[#f4efe6] p-2 border border-[#1b2032]">
              <p className="text-[10px] text-[#475569]">CPU</p>
              <p className={`text-sm font-bold ${spike ? 'text-[#dc2626]' : 'text-[#1b2032]'}`}>
                {spike ? '88%' : '34%'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#fffdf8] border-2 border-[#1b2032] p-3">
          <p className="font-pixel text-[11px] text-[#1b2032] mb-2">TRACES (WATERFALL)</p>
          <div className="space-y-2 font-mono text-[10px]">
            <div>
              <span>POST /checkout</span>
              <div className="h-3 bg-[#38bdf8] border border-[#1b2032] w-full" />
            </div>
            <div className="pl-4">
              <span>pgxpool INSERT order</span>
              <div className="h-3 bg-[#818cf8] border border-[#1b2032] w-1/3" />
            </div>
            <div className="pl-8">
              <span>PSP charge {spike ? '(SLOW!)' : '(ok)'}</span>
              <div className={`h-3 border border-[#1b2032] ${spike ? 'bg-[#dc2626] w-5/6' : 'bg-[#059669] w-1/2'}`} />
            </div>
          </div>
        </div>

        <div className="bg-[#fef2f2] border-2 border-[#1b2032] p-3">
          <p className="font-pixel text-[11px] text-[#dc2626] mb-2 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            {spike ? '3 ALERTS FIRING' : '3 MONITORS (1 WARN)'}
          </p>
          <ul className="space-y-1.5 font-mono text-[11px]">
            <li className={spike ? 'text-[#991b1b] font-bold' : 'text-[#475569]'}>
              1. Error rate &gt; 5% (5m window)
            </li>
            <li className={spike ? 'text-[#991b1b] font-bold' : 'text-[#475569]'}>
              2. Checkout p99 &gt; 500ms
            </li>
            <li className="text-[#b45309]">
              3. SLO burn rate 14× check
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* 7. Payment Station Token & Outcome Flow */
function PaymentSim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [step, setStep] = useState(0);
  const [outcome, setOutcome] = useState<'success' | 'declined'>('success');

  const steps = [
    '1. checkout-api calls Create Token (Sandbox)',
    '2. XPayStationWidget.init(access_token)',
    '3. PayRank sorts 1,000+ local methods (FPX / Card / Wallet)',
    '4. 3-layer Anti-Fraud check',
    outcome === 'success' ? '5. Webhook payment.paid → 200 OK' : '5. Webhook ps_declined / afs_reject → retry safe',
  ];

  const advance = () => {
    const next = (step + 1) % (steps.length + 1);
    setStep(next);
    if (next === steps.length) {
      onSound?.(outcome === 'success' ? 'success' : 'error');
    } else {
      onSound?.('click');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={advance} className="pixel-btn bg-[#4338ca] text-[#fffdf8] px-3.5 py-1.5 text-xs font-semibold cursor-pointer">
          {step >= steps.length ? 'Restart Flow' : `Next Step (${step + 1}/${steps.length})`}
        </button>
        <select
          value={outcome}
          onChange={(e) => setOutcome(e.target.value as 'success' | 'declined')}
          className="border-2 border-[#1b2032] bg-[#fffdf8] px-2.5 py-1.5 text-xs font-semibold"
          aria-label="Select payment outcome"
        >
          <option value="success">Outcome: Approved</option>
          <option value="declined">Outcome: Card Declined (402)</option>
        </select>
      </div>

      <div className="space-y-2">
        {steps.map((s, i) => {
          const active = i < step;
          return (
            <div
              key={s}
              className={`border-2 border-[#1b2032] px-3 py-2 text-xs font-mono flex items-center gap-2 ${
                active
                  ? i === steps.length - 1 && outcome === 'declined'
                    ? 'bg-[#fee2e2] text-[#991b1b]'
                    : 'bg-[#d1fae5] text-[#065f46]'
                  : 'bg-[#f4efe6] text-[#64748b]'
              }`}
            >
              {active ? (
                i === steps.length - 1 && outcome === 'declined' ? <XCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <span className="w-4 h-4 border-2 border-[#64748b] inline-block shrink-0" />
              )}
              <span>{s}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 8. AuthN / AuthZ / JWT Wristband Lab */
function AuthSim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [hasToken, setHasToken] = useState(true);
  const [owner, setOwner] = useState<'alice' | 'bob'>('alice');

  const status = !hasToken ? 401 : owner === 'bob' ? 403 : 200;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 bg-[#f4efe6] border-2 border-[#1b2032] p-3">
        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input type="checkbox" checked={hasToken} onChange={(e) => { setHasToken(e.target.checked); onSound?.('click'); }} className="accent-[#4338ca]" />
          Send Bearer JWT
        </label>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span>Accessing order owned by:</span>
          <button
            type="button"
            onClick={() => { setOwner('alice'); onSound?.('success'); }}
            className={`px-2 py-0.5 border-2 border-[#1b2032] cursor-pointer ${owner === 'alice' ? 'bg-[#1b2032] text-[#fffdf8]' : 'bg-[#fffdf8]'}`}
          >
            Alice (you)
          </button>
          <button
            type="button"
            onClick={() => { setOwner('bob'); onSound?.('error'); }}
            className={`px-2 py-0.5 border-2 border-[#1b2032] cursor-pointer ${owner === 'bob' ? 'bg-[#dc2626] text-[#fffdf8]' : 'bg-[#fffdf8]'}`}
          >
            Bob
          </button>
        </div>
      </div>

      <div className={`border-2 border-[#1b2032] p-4 font-mono text-xs ${status === 200 ? 'bg-[#d1fae5]' : status === 401 ? 'bg-[#fef3c7]' : 'bg-[#fee2e2]'}`}>
        <p className="font-bold text-sm mb-1">
          HTTP {status} {status === 200 ? 'OK' : status === 401 ? 'Unauthorized (AuthN)' : 'Forbidden (AuthZ)'}
        </p>
        <p className="text-[#1b2032]">
          {status === 200 && 'JWT signature valid AND order.UserID == alice.'}
          {status === 401 && 'Missing or expired JWT wristband — prove who you are first.'}
          {status === 403 && 'Authenticated as Alice, but requireOwner() blocked access to Bob’s order.'}
        </p>
      </div>
    </div>
  );
}

/* 9. Playwright Visual Regression Baseline vs Diff Slider */
function VisualDiffSim() {
  const [split, setSplit] = useState(50);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-mono">
        <span>Baseline (Figma)</span>
        <span className="text-[#dc2626] font-bold">774 px diff · tolerance 0.002</span>
        <span>Snapshot (CI)</span>
      </div>

      <div className="relative h-36 border-2 border-[#1b2032] overflow-hidden bg-[#e0e7ff]">
        <div className="absolute inset-0 p-4 flex items-center justify-between">
          <div className="bg-[#fffdf8] border-2 border-[#1b2032] p-3 w-44">
            <p className="font-pixel text-xs">Starter Pack</p>
            <p className="font-mono text-sm font-bold text-[#059669] mt-1">$9.99</p>
          </div>
          <div className="bg-[#4338ca] text-[#fffdf8] px-3 py-1.5 border-2 border-[#1b2032] font-pixel text-[10px]">
            BUY NOW
          </div>
        </div>

        <div
          className="absolute inset-y-0 right-0 bg-[#fee2e2] border-l-[3px] border-[#dc2626] overflow-hidden"
          style={{ width: `${100 - split}%` }}
        >
          <div className="absolute right-0 top-0 bottom-0 w-full flex items-center justify-end p-4">
            <div className="bg-[#dc2626]/20 border-2 border-dashed border-[#dc2626] p-3 text-right">
              <p className="font-pixel text-[10px] text-[#991b1b]">DRIFT DETECTED</p>
              <p className="font-mono text-[11px] text-[#991b1b]">"null per share" / +6px shift</p>
            </div>
          </div>
        </div>
      </div>

      <label className="block text-xs font-semibold">
        Comparison wipe: {split}%
        <input
          type="range"
          min={10}
          max={90}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          className="w-full accent-[#4338ca] mt-1"
        />
      </label>
    </div>
  );
}

/* 10. Product Analytics Clean vs Messy Funnel */
function AnalyticsSim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [clean, setClean] = useState(true);

  const steps = clean
    ? [
        { name: 'paystation_store_view', count: 1000, pct: 100 },
        { name: 'paystation_cart_checkout_click', count: 480, pct: 48 },
        { name: 'paystation_payment_result_view', count: 312, pct: 31 },
      ]
    : [
        { name: 'checkout_started', count: 290, pct: 29 },
        { name: 'Checkout_Started (dup)', count: 140, pct: 14 },
        { name: 'chekout_started (typo)', count: 50, pct: 5 },
      ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => { setClean(true); onSound?.('success'); }}
          className={`pixel-btn px-3 py-1.5 text-xs font-semibold cursor-pointer ${clean ? 'bg-[#059669] text-[#fffdf8]' : 'bg-[#fffdf8]'}`}
        >
          Clean Taxonomy
        </button>
        <button
          type="button"
          onClick={() => { setClean(false); onSound?.('error'); }}
          className={`pixel-btn px-3 py-1.5 text-xs font-semibold cursor-pointer ${!clean ? 'bg-[#dc2626] text-[#fffdf8]' : 'bg-[#fffdf8]'}`}
        >
          Messy Event Names
        </button>
      </div>

      <div className="space-y-2.5">
        {steps.map((s) => (
          <div key={s.name}>
            <div className="flex justify-between font-mono text-[11px] mb-1">
              <span>{s.name}</span>
              <span className="font-bold">{s.count} events ({s.pct}%)</span>
            </div>
            <div className="h-5 bg-[#e8e0d2] border-2 border-[#1b2032]">
              <div
                className={`h-full transition-all ${clean ? 'bg-[#4338ca]' : 'bg-[#dc2626]'}`}
                style={{ width: `${s.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 11. AI Agent Compounding Reliability Calculator */
function AiGuardrailSim() {
  const [steps, setSteps] = useState(20);
  const [acc, setAcc] = useState(99);
  const success = Math.pow(acc / 100, steps) * 100;

  return (
    <div className="space-y-4">
      <div className="bg-[#f4efe6] border-2 border-[#1b2032] p-4 space-y-3">
        <label className="block text-xs font-semibold">
          Chained Agent Steps: <span className="font-mono">{steps}</span>
          <input type="range" min={1} max={100} value={steps} onChange={(e) => setSteps(Number(e.target.value))} className="w-full accent-[#4338ca] mt-1" />
        </label>
        <label className="block text-xs font-semibold">
          Per-Step Accuracy: <span className="font-mono">{acc}%</span>
          <input type="range" min={85} max={100} value={acc} onChange={(e) => setAcc(Number(e.target.value))} className="w-full accent-[#059669] mt-1" />
        </label>
      </div>

      <div className={`border-2 border-[#1b2032] p-4 flex items-center justify-between ${success >= 80 ? 'bg-[#d1fae5]' : success >= 50 ? 'bg-[#fef3c7]' : 'bg-[#fee2e2]'}`}>
        <div>
          <p className="font-pixel text-xs">END-TO-END RELIABILITY</p>
          <p className="text-xs text-[#334155] mt-1">Formula: ({acc}%)^{steps} — cap turns & add evals/HITL!</p>
        </div>
        <p className="font-pixel text-2xl text-[#1b2032]">{success.toFixed(1)}%</p>
      </div>
    </div>
  );
}

/* 12. API / Clean Code Request Tester */
function ApiSim({ onSound }: { onSound?: SimulationProps['onSound'] }) {
  const [resp, setResp] = useState<string>('Pick a request to test RFC 9457 status codes & integer cents.');

  const run = (code: number, label: string) => {
    onSound?.(code < 300 ? 'success' : 'error');
    setResp(label);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => run(201, '201 Created · Location: /me/orders/ord_42 · {"total_cents": 1998}')} className="pixel-btn bg-[#059669] text-[#fffdf8] px-3 py-1.5 text-xs font-semibold cursor-pointer">
          POST /orders (valid)
        </button>
        <button type="button" onClick={() => run(400, '400 Bad Request · {"code":"UNKNOWN_FIELD","message":"field itemId not allowed"}')} className="pixel-btn bg-[#d97706] text-[#fffdf8] px-3 py-1.5 text-xs font-semibold cursor-pointer">
          POST typo "itemId"
        </button>
        <button type="button" onClick={() => run(403, '403 Forbidden · {"code":"FORBIDDEN","message":"requireOwner failed"}')} className="pixel-btn bg-[#dc2626] text-[#fffdf8] px-3 py-1.5 text-xs font-semibold cursor-pointer">
          GET Bob’s cart
        </button>
      </div>
      <div className="bg-[#161b2e] border-2 border-[#1b2032] p-3 font-mono text-xs text-[#e2e8f0] min-h-[68px]">
        {resp}
      </div>
    </div>
  );
}
