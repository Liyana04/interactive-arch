import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Cloud,
  GitBranch,
  Lock,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { ARCHITECTURE_STAGES } from '../data/stages';
import { getLectureById, getLecturesForStage } from '../data/lectures';
import { StageId } from '../types/arch';
import { HoverBubble } from './HoverBubble';

interface ArchitectureWorldProps {
  activeStageId: StageId;
  onSelectStage: (stageId: StageId) => void;
  onOpenLecture: (lectureId: number) => void;
  exploredIds: number[];
  getBranch: (lectureId: number) => string;
  onHoverSound?: () => void;
  onClickSound?: () => void;
}

const CATALOG_ITEMS = [
  { id: 1, name: 'Starter Pack', price: '$9.99', color: '#4338ca' },
  { id: 2, name: 'Crystal Chest', price: '$4.99', color: '#0284c7' },
  { id: 3, name: 'Season Pass', price: '$14.99', color: '#059669' },
  { id: 4, name: 'Hero Skin', price: '$7.99', color: '#d97706' },
  { id: 5, name: 'XP Booster', price: '$2.99', color: '#7c3aed' },
  { id: 6, name: 'Guild Banner', price: '$5.99', color: '#dc2626' },
];

export function ArchitectureWorld({
  activeStageId,
  onSelectStage,
  onOpenLecture,
  exploredIds,
  getBranch,
  onHoverSound,
  onClickSound,
}: ArchitectureWorldProps) {
  const [outcomeMode, setOutcomeMode] = useState<'success' | 'failed'>('failed');
  const [cartItems, setCartItems] = useState<string[]>(['Starter Pack', 'Crystal Chest']);
  const [payMethod, setPayMethod] = useState(0);

  const stageIndex = ARCHITECTURE_STAGES.findIndex((s) => s.id === activeStageId);
  const stage = ARCHITECTURE_STAGES[stageIndex] ?? ARCHITECTURE_STAGES[0];
  const stageLectures = getLecturesForStage(stage.id);

  const goPrev = () => {
    if (stageIndex > 0) {
      onClickSound?.();
      onSelectStage(ARCHITECTURE_STAGES[stageIndex - 1].id);
    }
  };

  const goNext = () => {
    if (stageIndex < ARCHITECTURE_STAGES.length - 1) {
      onClickSound?.();
      onSelectStage(ARCHITECTURE_STAGES[stageIndex + 1].id);
    }
  };

  const renderBrowserChrome = (url: string, bubbleLectureId?: number, emphasizeHover = false) => {
    const bar = (
      <div
        className={`flex items-center gap-2 px-3 py-1.5 bg-[#e8e0d2] border-2 border-[#1b2032] font-mono text-[11px] sm:text-xs truncate cursor-pointer transition-colors ${
          emphasizeHover ? 'hover:bg-[#fef3c7] ring-2 ring-[#d97706]/50' : 'hover:bg-[#fde68a]/60'
        }`}
        onClick={() => bubbleLectureId && onOpenLecture(bubbleLectureId)}
      >
        <Lock className="w-3.5 h-3.5 text-[#059669] shrink-0" />
        <span className="truncate text-[#1b2032]">{url}</span>
        {emphasizeHover && (
          <span className="ml-auto font-pixel text-[9px] text-[#b45309] shrink-0">
            HOVER URL!
          </span>
        )}
      </div>
    );

    return (
      <div className="bg-[#f4efe6] border-b-[3px] border-[#1b2032] px-3 py-2 flex items-center gap-3">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-3 h-3 bg-[#dc2626] border border-[#1b2032]" />
          <span className="w-3 h-3 bg-[#d97706] border border-[#1b2032]" />
          <span className="w-3 h-3 bg-[#059669] border border-[#1b2032]" />
        </div>
        <div className="flex-1 min-w-0">
          {bubbleLectureId ? (
            <HoverBubble
              title={getLectureById(bubbleLectureId).bubbleTitle}
              caption={getLectureById(bubbleLectureId).bubbleCaption}
              anim={getLectureById(bubbleLectureId).bubbleAnim}
              onInspect={() => onOpenLecture(bubbleLectureId)}
              onHoverSound={onHoverSound}
              position="bottom"
            >
              {bar}
            </HoverBubble>
          ) : (
            bar
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Compact Hero + Project 1 label */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-pixel text-[11px] text-[#4338ca] mb-1">
            PROJECT 01 · XSOLLA SCHOOL CHECKOUT LAB
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1b2032] tracking-tight">
            From code to public checkout — playable architecture
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Hover the browser URL bars or stage hotspots to preview live animations, then click any bubble to open the 80% lab view.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={stageIndex <= 0}
            onClick={goPrev}
            className="pixel-btn bg-[#fffdf8] px-3 py-1.5 text-xs font-semibold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <button
            type="button"
            disabled={stageIndex >= ARCHITECTURE_STAGES.length - 1}
            onClick={goNext}
            className="pixel-btn bg-[#4338ca] text-[#fffdf8] px-3 py-1.5 text-xs font-semibold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            Next Stage
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Pixel-Game Level Map */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[760px] flex items-center gap-1">
          {ARCHITECTURE_STAGES.map((s, idx) => {
            const active = s.id === activeStageId;
            const list = getLecturesForStage(s.id);
            const cleared = list.filter((l) => exploredIds.includes(l.id)).length;
            return (
              <React.Fragment key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    onSelectStage(s.id);
                  }}
                  className={`flex-1 px-2.5 py-2.5 border-2 text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1b2032] text-[#fffdf8] border-[#1b2032] shadow-[3px_3px_0_0_#4338ca]'
                      : 'bg-[#fffdf8] text-[#1b2032] border-[#1b2032] hover:bg-[#fef3c7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={`font-pixel text-[10px] ${active ? 'text-[#fde68a]' : 'text-[#4338ca]'}`}>
                      0{s.index}
                    </span>
                    <span className={`font-mono text-[10px] ${active ? 'text-[#cbd5e1]' : 'text-[#64748b]'}`}>
                      {cleared}/{list.length}
                    </span>
                  </div>
                  <p className="font-semibold text-xs truncate mt-0.5">{s.shortLabel}</p>
                </button>
                {idx < ARCHITECTURE_STAGES.length - 1 && (
                  <span className="font-pixel text-[10px] text-[#1b2032] select-none px-0.5" aria-hidden="true">
                    →
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Wireframe Window */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-pixel text-xs text-[#1b2032]">
              STAGE 0{stage.index}: {stage.label.toUpperCase()}
            </span>
            <span className="font-mono text-[11px] text-[#475569]">
              {stageLectures.length} lectures mapped here
            </span>
          </div>

          {/* STAGE 1: Development Editor (matches IMG_1865) */}
          {stage.id === 'dev' && (
            <div className="pixel-box bg-[#161b2e] overflow-visible">
              <div className="bg-[#f4efe6] border-b-[3px] border-[#1b2032] px-4 py-2 flex items-center justify-between">
                <span className="font-pixel text-xs text-[#1b2032]">development · checkout-api</span>
                <X className="w-4 h-4 text-[#1b2032]" />
              </div>
              <div className="p-6 sm:p-8 text-[#e2e8f0] font-mono text-sm space-y-5">
                <div className="max-w-sm">
                  <HoverBubble
                    title="REST API & Clean Code"
                    caption="Go handlers, integer cents, RFC 9457 errors, cursor pagination"
                    anim="idemp"
                    onInspect={() => onOpenLecture(1)}
                    onHoverSound={onHoverSound}
                    position="top"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLecture(1)}
                      className="text-left w-full border-2 border-dashed border-[#6366f1] hover:bg-[#1e293b] p-4 cursor-pointer"
                    >
                      <p className="text-[#93c5fd]">func CreateOrder() {'{'}</p>
                      <p className="pl-4 text-[#6ee7b7]">priceCents := int64(999)</p>
                      <p className="pl-4 text-[#fcd34d]">// hover or click to simulate!</p>
                      <p className="text-[#93c5fd]">{'}'}</p>
                    </button>
                  </HoverBubble>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenLecture(8)}
                    className="pixel-btn bg-[#fde68a] text-[#1b2032] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Inspect 8 Clean-Code Bugs (L8)
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLecture(25)}
                    className="pixel-btn bg-[#e0e7ff] text-[#1b2032] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    AI Tools & Guardrails (L25)
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLecture(28)}
                    className="pixel-btn bg-[#d1fae5] text-[#1b2032] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Claude Code QA Agents (L28)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: CI/CD Security Cloud (matches IMG_1861) */}
          {stage.id === 'cicd' && (
            <div className="pixel-box bg-[#e0f2fe] p-5 sm:p-8 overflow-visible">
              <div className="grid md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5">
                  <HoverBubble
                    title="Security Pipeline Gate"
                    caption="gitleaks · govulncheck · Trivy · Supply-chain audit"
                    anim="scanner"
                    onInspect={() => onOpenLecture(22)}
                    onHoverSound={onHoverSound}
                    position="top"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLecture(22)}
                      className="pixel-box-sm bg-[#fffdf8] p-4 w-full text-left cursor-pointer hover:bg-[#fef3c7]"
                    >
                      <p className="font-pixel text-xs text-[#0284c7] mb-2">CI/CD PIPELINE →</p>
                      <ul className="font-mono text-xs space-y-1.5 text-[#1b2032]">
                        <li>■ gitleaks (secrets)</li>
                        <li>■ govulncheck (Go CVEs)</li>
                        <li>■ Trivy (container scan)</li>
                        <li>■ Supply-chain attack guard</li>
                      </ul>
                    </button>
                  </HoverBubble>
                </div>

                <div className="md:col-span-7">
                  <div className="border-[3px] border-dashed border-[#0284c7] bg-[#fffdf8]/90 p-5 relative">
                    <div className="flex items-center gap-2 mb-3 text-[#0284c7]">
                      <Cloud className="w-6 h-6" />
                      <span className="font-pixel text-xs">CLOUD · DOCKER & KUBERNETES</span>
                    </div>
                    <div className="border-2 border-[#1b2032] bg-[#f4efe6] p-4">
                      <p className="font-mono text-xs text-[#475569] mb-2">https://checkout.lab/login (deployed)</p>
                      <p className="text-xs text-[#1b2032] mb-3">
                        Immutable distroless image (<code className="font-mono">$CI_COMMIT_SHA</code>, ~10 MB) rolling into Kubernetes with zero downtime.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenLecture(13)}
                          className="pixel-btn bg-[#0284c7] text-[#fffdf8] px-2.5 py-1 text-xs font-semibold cursor-pointer"
                        >
                          Docker + CI/CD (L13)
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenLecture(14)}
                          className="pixel-btn bg-[#fffdf8] text-[#1b2032] px-2.5 py-1 text-xs font-semibold cursor-pointer"
                        >
                          Kubernetes (L14)
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: Login Browser (matches IMG_1860) */}
          {stage.id === 'login' && (
            <div className="pixel-box bg-[#fffdf8] overflow-visible">
              {renderBrowserChrome(stage.urlBar, 16, true)}
              <div className="p-6 sm:p-10 max-w-md mx-auto space-y-4">
                <p className="font-pixel text-xs text-[#4338ca] text-center">PLAYER LOGIN</p>
                <div>
                  <label className="block font-mono text-xs mb-1">email</label>
                  <input type="text" readOnly value="player@xsolla.school" className="w-full border-2 border-[#1b2032] bg-[#f4efe6] px-3 py-2 font-mono text-xs" />
                </div>
                <div>
                  <label className="block font-mono text-xs mb-1">password</label>
                  <input type="password" readOnly value="••••••••••••" className="w-full border-2 border-[#1b2032] bg-[#f4efe6] px-3 py-2 font-mono text-xs" />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <HoverBubble
                    title="JWT & AuthN/AuthZ"
                    caption="Bearer wristband · 401 vs 403 · CORS headers"
                    anim="jwt"
                    onInspect={() => onOpenLecture(7)}
                    onHoverSound={onHoverSound}
                    position="top"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLecture(7)}
                      className="font-mono text-xs text-[#4338ca] underline cursor-pointer"
                    >
                      How JWT works?
                    </button>
                  </HoverBubble>

                  <button
                    type="button"
                    onClick={goNext}
                    className="pixel-btn bg-[#4338ca] text-[#fffdf8] px-5 py-2 font-pixel text-xs cursor-pointer"
                  >
                    login &gt;
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 4: Store Catalog Browser (matches IMG_1858) */}
          {stage.id === 'store' && (
            <div className="pixel-box bg-[#fffdf8] overflow-visible">
              {renderBrowserChrome(stage.urlBar, 9, true)}
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-pixel text-xs text-[#1b2032]">IN-GAME STORE</p>
                    <p className="text-xs text-[#64748b]">Click any item to add to cart or hover URL for visual diff</p>
                  </div>
                  <button
                    type="button"
                    onClick={goNext}
                    className="pixel-btn bg-[#fef3c7] px-3 py-1.5 flex items-center gap-2 text-xs font-mono font-bold cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {cartItems.length}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {CATALOG_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onClickSound?.();
                        if (!cartItems.includes(item.name)) {
                          setCartItems((c) => [...c, item.name]);
                        }
                      }}
                      className="border-2 border-[#1b2032] bg-[#f4efe6] p-3 text-left hover:bg-[#fef3c7] transition-colors cursor-pointer"
                    >
                      <div
                        className="h-14 border-2 border-[#1b2032] mb-2 flex items-center justify-center font-pixel text-xs text-[#fffdf8]"
                        style={{ backgroundColor: item.color }}
                      >
                        ITEM {item.id}
                      </div>
                      <p className="font-semibold text-xs truncate">{item.name}</p>
                      <p className="font-mono text-[11px] text-[#059669] font-bold">{item.price}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 5: Cart Browser + signature URL Webhook Hover Bubble (matches IMG_1857 & IMG_1855) */}
          {stage.id === 'cart' && (
            <div className="pixel-box bg-[#fffdf8] overflow-visible">
              {renderBrowserChrome(stage.urlBar, 24, true)}
              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#fef3c7] border-2 border-[#1b2032] px-3 py-2 text-xs">
                  <span className="font-semibold text-[#1b2032]">
                    Hover over the URL bar above to see the animated <strong className="font-pixel text-[10px]">webhook</strong> bubble — click it to open the 80% simulator!
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenLecture(24)}
                    className="font-mono text-[11px] font-bold text-[#4338ca] underline cursor-pointer shrink-0"
                  >
                    Open Webhook Lab
                  </button>
                </div>

                <div className="space-y-2.5">
                  {cartItems.length === 0 ? (
                    <p className="font-mono text-xs text-[#64748b] py-4 text-center border-2 border-dashed border-[#cbd5e1]">
                      Cart empty — go back to Store to add items.
                    </p>
                  ) : (
                    cartItems.map((name, idx) => (
                      <div
                        key={`${name}-${idx}`}
                        className="flex items-center justify-between border-2 border-[#1b2032] bg-[#f4efe6] px-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 bg-[#4338ca] border-2 border-[#1b2032] text-[#fffdf8] font-pixel text-[10px] flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-sm">{name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCartItems((c) => c.filter((_, i) => i !== idx))}
                          aria-label={`Remove ${name}`}
                          className="p-1 hover:bg-[#fee2e2] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 text-[#dc2626]" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <HoverBubble
                    title="RabbitMQ Queue"
                    caption="Break the sync trap (1.2s → 220ms) with async workers & DLQ"
                    anim="queue"
                    onInspect={() => onOpenLecture(23)}
                    onHoverSound={onHoverSound}
                    position="top"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLecture(23)}
                      className="pixel-btn bg-[#e0f2fe] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Queue Preview (L23)
                    </button>
                  </HoverBubble>

                  <button
                    type="button"
                    onClick={goNext}
                    className="pixel-btn bg-[#059669] text-[#fffdf8] px-5 py-2 font-pixel text-xs cursor-pointer"
                  >
                    checkout &gt;
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 6: Checkout & Payment Browser (matches IMG_1862) */}
          {stage.id === 'checkout' && (
            <div className="pixel-box bg-[#fffdf8] overflow-visible">
              {renderBrowserChrome(stage.urlBar, 15, true)}
              <div className="p-5 sm:p-6 space-y-5">
                <div className="grid sm:grid-cols-2 gap-3">
                  {cartItems.slice(0, 2).map((item, i) => (
                    <div key={i} className="border-2 border-[#1b2032] bg-[#f4efe6] px-3 py-2 flex items-center justify-between text-xs font-semibold">
                      <span>{item}</span>
                      <span className="font-mono text-[#059669]">$9.99</span>
                    </div>
                  ))}
                </div>

                <div>
                  <p className="font-pixel text-[11px] mb-2">PAYMENT METHOD (PAYRANK)</p>
                  <div className="grid grid-cols-3 gap-2">
                    {['Card', 'FPX / Local', 'Wallet'].map((m, i) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPayMethod(i)}
                        className={`border-2 border-[#1b2032] py-2.5 text-xs font-semibold cursor-pointer ${
                          payMethod === i ? 'bg-[#4338ca] text-[#fffdf8]' : 'bg-[#f4efe6] hover:bg-[#e8e0d2]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 font-mono text-xs">
                  <input readOnly value="4242 •••• •••• 4242" className="border-2 border-[#1b2032] bg-[#f4efe6] px-3 py-2" aria-label="Card number" />
                  <input readOnly value="12/28   CVC 402" className="border-2 border-[#1b2032] bg-[#f4efe6] px-3 py-2" aria-label="Expiry and CVC" />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOutcomeMode('success');
                      onClickSound?.();
                      onSelectStage('outcome');
                    }}
                    className="pixel-btn bg-[#059669] text-[#fffdf8] px-4 py-2 font-pixel text-xs cursor-pointer"
                  >
                    proceed (success) &gt;
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOutcomeMode('failed');
                      onClickSound?.();
                      onSelectStage('outcome');
                    }}
                    className="pixel-btn bg-[#dc2626] text-[#fffdf8] px-4 py-2 font-pixel text-xs cursor-pointer"
                  >
                    simulate fail &gt;
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 7: Success / Failed Browser + Datadog Callout (matches IMG_1859 & IMG_1863) */}
          {stage.id === 'outcome' && (
            <div className="pixel-box bg-[#fffdf8] overflow-visible">
              {renderBrowserChrome(stage.urlBar, 21, false)}
              <div className="p-6 sm:p-10 text-center space-y-5">
                <div className="inline-flex border-2 border-[#1b2032]">
                  <button
                    type="button"
                    onClick={() => setOutcomeMode('success')}
                    className={`px-3 py-1 text-xs font-semibold cursor-pointer ${outcomeMode === 'success' ? 'bg-[#059669] text-[#fffdf8]' : 'bg-[#f4efe6]'}`}
                  >
                    Payment Successful
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutcomeMode('failed')}
                    className={`px-3 py-1 text-xs font-semibold cursor-pointer ${outcomeMode === 'failed' ? 'bg-[#dc2626] text-[#fffdf8]' : 'bg-[#f4efe6]'}`}
                  >
                    Payment Failed
                  </button>
                </div>

                {outcomeMode === 'success' ? (
                  <div className="space-y-3 py-4">
                    <div className="w-16 h-16 mx-auto bg-[#d1fae5] border-[3px] border-[#059669] flex items-center justify-center">
                      <Check className="w-9 h-9 text-[#059669]" />
                    </div>
                    <h3 className="font-pixel text-lg text-[#059669]">PAYMENT SUCCESSFUL</h3>
                    <p className="text-sm text-[#475569]">
                      Webhook verified (HMAC-SHA256), order marked PAID, fulfillment queued in RabbitMQ.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 py-2">
                    <div className="w-16 h-16 mx-auto bg-[#fee2e2] border-[3px] border-[#dc2626] flex items-center justify-center">
                      <X className="w-9 h-9 text-[#dc2626]" />
                    </div>
                    <h3 className="font-pixel text-lg text-[#dc2626]">PAYMENT FAILED</h3>
                    <p className="text-sm text-[#475569]">
                      PSP timeout spiked p99 latency. Hover & click the Datadog bubble to inspect metrics, traces, and alerts!
                    </p>
                    <div className="max-w-xs mx-auto pt-2">
                      <HoverBubble
                        title="Open Datadog 4-Panel"
                        caption="See timeseries spikes, P99/P95/CPU, traces & 3 alerts"
                        anim="trace"
                        onInspect={() => onOpenLecture(19)}
                        onHoverSound={onHoverSound}
                        position="top"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectStage('observability')}
                          className="pixel-btn bg-[#161b2e] text-[#38bdf8] w-full py-2.5 px-4 font-pixel text-xs flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <AlertTriangle className="w-4 h-4 text-[#fbbf24]" />
                          INSPECT IN DATADOG →
                        </button>
                      </HoverBubble>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STAGE 8: Datadog 4-Panel View (matches IMG_1864) */}
          {stage.id === 'observability' && (
            <div className="pixel-box bg-[#fffdf8] overflow-visible">
              {renderBrowserChrome(stage.urlBar, 19, true)}
              <div className="p-5 sm:p-6 grid sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => onOpenLecture(19)}
                  className="border-2 border-[#1b2032] bg-[#161b2e] p-4 text-left hover:border-[#38bdf8] cursor-pointer"
                >
                  <p className="font-pixel text-xs text-[#38bdf8] mb-2">DATADOG · TIMESERIES</p>
                  <div className="h-16 flex items-end gap-1.5">
                    {[24, 30, 26, 68, 90, 76, 40, 88].map((h, i) => (
                      <div key={i} className={`flex-1 ${h > 60 ? 'bg-[#ef4444]' : 'bg-[#38bdf8]'}`} style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenLecture(26)}
                  className="border-2 border-[#1b2032] bg-[#f4efe6] p-4 text-left hover:bg-[#fef3c7] cursor-pointer"
                >
                  <p className="font-pixel text-xs text-[#1b2032] mb-2">METRICS · P99, P95, CPU</p>
                  <p className="font-mono text-xs text-[#334155]">
                    k6 rush: 50→200 VUs · p95 95.99ms→245.72ms · 453.89 req/s
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenLecture(20)}
                  className="border-2 border-[#1b2032] bg-[#f4efe6] p-4 text-left hover:bg-[#e0f2fe] cursor-pointer"
                >
                  <p className="font-pixel text-xs text-[#1b2032] mb-2">TRACES (OTEL SPAN)</p>
                  <div className="space-y-1.5">
                    <div className="h-3 bg-[#38bdf8] border border-[#1b2032] w-full" />
                    <div className="h-3 bg-[#818cf8] border border-[#1b2032] w-2/3 ml-4" />
                    <div className="h-3 bg-[#d97706] border border-[#1b2032] w-1/2 ml-8" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenLecture(27)}
                  className="border-2 border-[#1b2032] bg-[#fee2e2] p-4 text-left hover:bg-[#fecaca] cursor-pointer"
                >
                  <p className="font-pixel text-xs text-[#dc2626] mb-1">3 ALERTS + ANALYTICS</p>
                  <p className="font-mono text-[11px] text-[#7f1d1d]">
                    Brazil PSP_TIMEOUT · mobile 8.2s · burn rate 14×
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Lectures Mapped to Current Stage */}
        <aside className="lg:col-span-4 space-y-3">
          <div className="bg-[#fffdf8] border-2 border-[#1b2032] p-4">
            <p className="font-pixel text-[10px] text-[#4338ca] mb-1">STAGE SUMMARY</p>
            <p className="text-sm text-[#334155] leading-relaxed">{stage.summary}</p>
          </div>

          <div className="space-y-2.5">
            <p className="font-pixel text-[11px] text-[#1b2032]">
              LECTURES IN THIS STAGE ({stageLectures.length})
            </p>
            {stageLectures.map((lec) => {
              const cleared = exploredIds.includes(lec.id);
              return (
                <button
                  key={lec.id}
                  type="button"
                  onClick={() => onOpenLecture(lec.id)}
                  className="pixel-btn w-full bg-[#fffdf8] p-3 text-left hover:bg-[#fefce8] cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-pixel text-[10px] text-[#4338ca]">
                      L{String(lec.id).padStart(2, '0')} · {lec.shortTitle.toUpperCase()}
                    </span>
                    <span className={`font-mono text-[10px] font-bold ${cleared ? 'text-[#059669]' : 'text-[#94a3b8]'}`}>
                      {cleared ? 'CLEARED' : 'OPEN →'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#1b2032] mt-1 line-clamp-1">{lec.title}</p>
                  <div className="flex items-center gap-1.5 mt-1.5 font-mono text-[10px] text-[#b45309] truncate">
                    <GitBranch className="w-3 h-3 shrink-0" />
                    <span className="truncate">{getBranch(lec.id)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
