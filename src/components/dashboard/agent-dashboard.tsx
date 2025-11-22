"use client";

import { useMemo, useState } from "react";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import {
  Bot,
  CalendarClock,
  Check,
  CheckCircle,
  Flame,
  Inbox as InboxIcon,
  MessageCircle,
  Play,
  Rocket,
  Sparkle,
  TimerReset
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { craftCaption, recommendNextSlots, scorePostReadiness, summarizeInboxLoad } from "@/lib/agent-brain";
import { formatNumber, formatPercent, cn } from "@/lib/utils";
import { useAgentStore, type ContentPillar } from "@/store/agent-store";

const controlClass =
  "w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40";

const pillClass =
  "rounded-full border border-white/10 bg-white/[0.07] px-3 py-1 text-xs uppercase tracking-wide text-white/70";

const statusStyle: Record<string, string> = {
  scheduled: "bg-emerald-500/10 text-emerald-300 border border-emerald-400/20",
  "needs-approval": "bg-amber-500/10 text-amber-300 border border-amber-400/20",
  draft: "bg-white/10 text-white/70 border border-white/10",
  published: "bg-sky-500/10 text-sky-300 border border-sky-400/20",
  "awaiting-approval": "bg-amber-500/10 text-amber-300 border border-amber-400/20",
  "needs-attention": "bg-rose-500/10 text-rose-300 border border-rose-400/20",
  "auto-sent": "bg-emerald-500/10 text-emerald-200 border border-emerald-400/20"
};

function modeLabel(mode: string) {
  switch (mode) {
    case "growth":
      return "Accelerate net-new followers";
    case "sales":
      return "Convert reach into revenue moments";
    default:
      return "Blend reach, nurture, and revenue";
  }
}

export default function AgentDashboard() {
  const {
    profile,
    focusMode,
    autopilot,
    scheduled,
    insights,
    tasks,
    inbox,
    experiments,
    captionRecipes,
    updateFocusMode,
    toggleAutopilot,
    queuePost,
    updatePostStatus,
    toggleTask,
    acknowledgeInsight,
    updateInboxStatus,
    markInboxReply
  } = useAgentStore((state) => ({
    profile: state.profile,
    focusMode: state.focusMode,
    autopilot: state.autopilot,
    scheduled: state.scheduled,
    insights: state.insights,
    tasks: state.tasks,
    inbox: state.inbox,
    experiments: state.experiments,
    captionRecipes: state.captionRecipes,
    updateFocusMode: state.updateFocusMode,
    toggleAutopilot: state.toggleAutopilot,
    queuePost: state.queuePost,
    updatePostStatus: state.updatePostStatus,
    toggleTask: state.toggleTask,
    acknowledgeInsight: state.acknowledgeInsight,
    updateInboxStatus: state.updateInboxStatus,
    markInboxReply: state.markInboxReply
  }));

  const [goal, setGoal] = useState<"awareness" | "engagement" | "conversion">("engagement");
  const [tone, setTone] = useState<"bold" | "warm" | "playful" | "luxury">("bold");
  const [assetType, setAssetType] = useState<"Reel" | "Post" | "Story">("Reel");
  const [pillar, setPillar] = useState<ContentPillar>(profile.pillars[0] ?? "Education");
  const [audience, setAudience] = useState("busy creatives");
  const [offer, setOffer] = useState("your next product drop");
  const [callToAction, setCallToAction] = useState("Comment “PLAYBOOK” for the template.");
  const [keyPointsInput, setKeyPointsInput] = useState("Hook with movement\nHighlight hero benefit\nClose with CTA shot");
  const [captionPreview, setCaptionPreview] = useState<ReturnType<typeof craftCaption> | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const recommendedSlots = useMemo(() => recommendNextSlots(profile.timezone, 4), [profile.timezone]);

  const sortedSchedule = useMemo(
    () =>
      [...scheduled].sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime()),
    [scheduled]
  );

  const experimentsInFlight = useMemo(
    () => experiments.filter((experiment) => experiment.status !== "won"),
    [experiments]
  );

  const nextSlot = selectedSlot ?? recommendedSlots[0]?.iso ?? new Date().toISOString();

  const handleGenerateCaption = () => {
    const recipe = captionRecipes[Math.floor(Math.random() * captionRecipes.length)];
    const keyPoints = keyPointsInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const generated = craftCaption(
      {
        goal,
        pillar,
        productOrOffer: offer,
        audience,
        tone,
        callToAction,
        keyPoints
      },
      recipe,
      profile
    );
    setCaptionPreview(generated);
  };

  const handleQueueGenerated = () => {
    if (!captionPreview) return;
    queuePost({
      assetType,
      pillar,
      heroIdea: captionPreview.hook,
      caption: captionPreview.caption,
      hashtags: captionPreview.hashtags.slice(0, 10),
      scheduledFor: nextSlot,
      status: "scheduled",
      autopilot: autopilot.publishing,
      mediaPrompt: `Agent-generated ${assetType.toLowerCase()} focusing on ${pillar}.`,
      nextAction: "Agent will auto-optimize hook 1h pre-publish."
    });
    setCaptionPreview(null);
    setSelectedSlot(null);
  };

  const primaryMetric = [
    {
      label: "Followers",
      value: formatNumber(profile.followers),
      delta: "+420 this week"
    },
    {
      label: "Engagement",
      value: formatPercent(profile.engagementRate),
      delta: "+0.9% vs. avg"
    },
    {
      label: "Reach Growth",
      value: formatPercent(profile.reachGrowth),
      delta: "30-day trend"
    }
  ];

  return (
    <section className="space-y-8">
      <Card className="relative overflow-hidden border-white/10 bg-gradient-to-br from-white/[0.04] via-white/[0.02] to-transparent">
        <div className="pointer-events-none absolute -top-16 -right-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
        <CardContent className="relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                <Bot className="h-8 w-8 text-accent" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-white/40">Instagram AI Agent</p>
                <h1 className="text-2xl font-semibold text-white">
                  {profile.fullName} <span className="text-white/60">{profile.handle}</span>
                </h1>
                <p className="text-sm text-white/60">
                  {modeLabel(focusMode)} • timezone synced to {profile.timezone}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-start gap-3 text-sm lg:items-end">
              <div className="flex items-center gap-2">
                <div className={pillClass}>Focus Mode</div>
                <div className="flex gap-2">
                  {(["balance", "growth", "sales"] as const).map((mode) => (
                    <Button
                      key={mode}
                      size="sm"
                      variant={mode === focusMode ? "primary" : "secondary"}
                      onClick={() => updateFocusMode(mode)}
                    >
                      {mode === "balance" ? "Balanced" : mode === "growth" ? "Growth" : "Sales"}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className={pillClass}>Autopilot</div>
                {(
                  [
                    ["publishing", "Auto-post", <Play key="play" className="h-3 w-3" />],
                    ["replies", "Smart replies", <MessageCircle key="msg" className="h-3 w-3" />],
                    ["hashtagDiscovery", "Hashtag intel", <Flame key="flame" className="h-3 w-3" />]
                  ] as const
                ).map(([key, label, icon]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleAutopilot(key)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-4 py-1 text-xs transition",
                      autopilot[key]
                        ? "border-accent/40 bg-accent/20 text-accent"
                        : "border-white/10 bg-white/5 text-white/50 hover:text-white/80"
                    )}
                  >
                    {icon}
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {primaryMetric.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 shadow-inner shadow-black/25"
              >
                <p className="text-xs uppercase tracking-[0.25em] text-white/40">{metric.label}</p>
                <p className="mt-2 text-2xl font-semibold text-white">{metric.value}</p>
                <p className="text-xs text-accent/90">{metric.delta}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[2fr,1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Content Pipeline"
              meta="Agent keeps your next 7 days primed"
              accent={<CalendarClock className="h-5 w-5 text-accent" />}
            />
            <CardContent className="space-y-5">
              <div className="space-y-4">
                {sortedSchedule.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className={pillClass}>{post.assetType}</span>
                          <span className={pillClass}>{post.pillar}</span>
                          <span className={cn("rounded-full px-3 py-1 text-xs", statusStyle[post.status])}>
                            {post.status.replace("-", " ")}
                          </span>
                        </div>
                        <p className="text-lg font-medium text-white">{post.heroIdea}</p>
                        <p className="text-sm text-white/60">{post.mediaPrompt}</p>
                        <div className="flex flex-wrap gap-2 text-xs text-white/50">
                          {post.hashtags.map((tag) => (
                            <span key={tag} className="rounded-full bg-white/5 px-2 py-1">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="text-xs text-white/40">
                          Scheduled {format(parseISO(post.scheduledFor), "MMM d • h:mma")}
                        </div>
                      </div>
                      <div className="flex flex-col items-start gap-3 md:items-end">
                        <div className="flex items-center gap-2 text-sm text-emerald-300">
                          <Sparkle className="h-4 w-4" />
                          {post.optimizationScore}% optimization score
                        </div>
                        <ul className="space-y-1 text-xs text-white/60">
                          {scorePostReadiness(post).map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                        <p className="text-xs text-white/40">{post.nextAction}</p>
                        {post.status === "needs-approval" ? (
                          <Button
                            size="sm"
                            onClick={() => updatePostStatus(post.id, "scheduled")}
                            variant="primary"
                          >
                            Approve & schedule
                          </Button>
                        ) : post.status === "scheduled" ? (
                          <Button size="sm" variant="secondary" onClick={() => updatePostStatus(post.id, "draft")}>
                            Move to draft
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-white/40">Agent recommended slots</p>
                <div className="mt-3 grid gap-3 md:grid-cols-4">
                  {recommendedSlots.map((slot) => (
                    <button
                      key={slot.iso}
                      type="button"
                      onClick={() => setSelectedSlot(slot.iso)}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-left text-xs transition",
                        selectedSlot === slot.iso
                          ? "border-accent/40 bg-accent/20 text-accent"
                          : "border-white/10 bg-white/5 text-white/70 hover:text-white"
                      )}
                    >
                      <p>{slot.label}</p>
                      <p className="text-[11px] text-white/40">Confidence {(slot.confidence * 100).toFixed(0)}%</p>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title="Caption Studio"
              meta="Agent crafts voice-locked captions"
              accent={<Sparkle className="h-5 w-5 text-accent" />}
            />
            <CardContent className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <label className="space-y-1 text-sm text-white/70">
                    <span>Goal</span>
                    <select
                      className={controlClass}
                      value={goal}
                      onChange={(event) => setGoal(event.target.value as typeof goal)}
                    >
                      <option value="awareness">Awareness</option>
                      <option value="engagement">Engagement</option>
                      <option value="conversion">Conversion</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-sm text-white/70">
                    <span>Asset type</span>
                    <select
                      className={controlClass}
                      value={assetType}
                      onChange={(event) => setAssetType(event.target.value as typeof assetType)}
                    >
                      <option value="Reel">Reel</option>
                      <option value="Post">Carousel</option>
                      <option value="Story">Story</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-sm text-white/70">
                    <span>Content pillar</span>
                    <select
                      className={controlClass}
                      value={pillar}
                      onChange={(event) => setPillar(event.target.value as ContentPillar)}
                    >
                      {profile.pillars.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 text-sm text-white/70">
                    <span>Audience</span>
                    <input
                      className={controlClass}
                      value={audience}
                      onChange={(event) => setAudience(event.target.value)}
                    />
                  </label>
                </div>
                <div className="space-y-3">
                  <label className="space-y-1 text-sm text-white/70">
                    <span>Tone</span>
                    <select
                      className={controlClass}
                      value={tone}
                      onChange={(event) => setTone(event.target.value as typeof tone)}
                    >
                      <option value="bold">Bold</option>
                      <option value="warm">Warm</option>
                      <option value="playful">Playful</option>
                      <option value="luxury">Luxury</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-sm text-white/70">
                    <span>Offer or product</span>
                    <input
                      className={controlClass}
                      value={offer}
                      onChange={(event) => setOffer(event.target.value)}
                    />
                  </label>
                  <label className="space-y-1 text-sm text-white/70">
                    <span>Call to action</span>
                    <input
                      className={controlClass}
                      value={callToAction}
                      onChange={(event) => setCallToAction(event.target.value)}
                    />
                  </label>
                  <label className="space-y-1 text-sm text-white/70">
                    <span>Key beats (one per line)</span>
                    <textarea
                      className={`${controlClass} min-h-[120px]`}
                      value={keyPointsInput}
                      onChange={(event) => setKeyPointsInput(event.target.value)}
                    />
                  </label>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleGenerateCaption} variant="primary">
                  <Sparkle className="h-4 w-4" />
                  Generate caption
                </Button>
                {captionPreview ? (
                  <Button onClick={handleQueueGenerated} variant="secondary">
                    <Rocket className="h-4 w-4" />
                    Queue with agent
                  </Button>
                ) : null}
              </div>
              {captionPreview ? (
                <div className="rounded-2xl border border-accent/30 bg-accent/10 p-4 text-sm text-white">
                  <p className="text-xs uppercase tracking-[0.3em] text-accent/70">Agent Draft</p>
                  <p className="mt-2 font-semibold text-accent">{captionPreview.hook}</p>
                  <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-white/80">
                    {captionPreview.caption}
                  </pre>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/70">
                    {captionPreview.hashtags.map((tag) => (
                      <span key={tag} className="rounded-full bg-white/10 px-3 py-1">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/60">
                  <p>Agent is ready to spin up a caption tuned to your voice. Fill in the brief and generate.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Experiments" meta="Run ongoing tests like a growth team" accent={<Flame className="h-5 w-5 text-accent" />} />
            <CardContent className="space-y-4">
              {experimentsInFlight.map((experiment) => (
                <div key={experiment.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs text-white/50">
                    <TimerReset className="h-4 w-4" />
                    Running since {format(parseISO(experiment.runningSince), "MMM d")}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">{experiment.hypothesis}</p>
                  <p className="text-xs text-white/60">Metric • {experiment.metric}</p>
                  <p className="mt-2 text-sm text-emerald-300">Projected lift {(experiment.uplift * 100).toFixed(0)}%</p>
                  <p className="text-xs text-white/50">{experiment.nextStep}</p>
                </div>
              ))}
              {experimentsInFlight.length === 0 ? (
                <p className="text-sm text-white/50">All live experiments are in “won” state — queue a new one from the caption studio prompt.</p>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Inbox Autopilot" meta={summarizeInboxLoad(inbox.length, autopilot.replies)} accent={<InboxIcon className="h-5 w-5 text-accent" />} />
            <CardContent className="space-y-4">
              {inbox.map((message) => (
                <div key={message.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm text-white/80">
                      <MessageCircle className="h-4 w-4 text-accent" />
                      {message.sender}
                    </div>
                    <span className={cn("rounded-full px-3 py-1 text-xs", statusStyle[message.status])}>
                      {message.status.replace("-", " ")}
                    </span>
                  </div>
                  <p className="text-sm text-white/70">{message.message}</p>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/60">
                    {message.autoReply}
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] uppercase text-white/40">
                    <span className={pillClass}>Intent • {message.intent}</span>
                    <span className={pillClass}>Sentiment • {message.sentiment}</span>
                    <span>
                      {formatDistanceToNow(parseISO(message.receivedAt), {
                        addSuffix: true
                      })}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {message.status === "awaiting-approval" ? (
                      <>
                        <Button size="sm" onClick={() => markInboxReply(message.id, message.autoReply)}>
                          <Check className="h-3 w-3" />
                          Send auto-reply
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => updateInboxStatus(message.id, "needs-attention")}
                        >
                          Needs review
                        </Button>
                      </>
                    ) : message.status === "needs-attention" ? (
                      <Button size="sm" variant="secondary" onClick={() => markInboxReply(message.id, message.autoReply)}>
                        Approve macro
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-emerald-300">
                        <CheckCircle className="h-4 w-4" />
                        Auto reply sent
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Agent Insights" meta="AI pattern matching from the last 48h" accent={<Sparkle className="h-5 w-5 text-accent" />} />
            <CardContent className="space-y-4">
              {insights.map((insight) => (
                <div key={insight.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between text-xs text-white/50">
                    <span className={pillClass}>Focus • {insight.category}</span>
                    <span>{formatDistanceToNow(parseISO(insight.issuedAt), { addSuffix: true })}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">{insight.title}</p>
                  <p className="text-sm text-white/60">{insight.detail}</p>
                  <div className="mt-3">
                    <Button size="sm" variant="secondary" onClick={() => acknowledgeInsight(insight.id)}>
                      Dismiss
                    </Button>
                  </div>
                </div>
              ))}
              {insights.length === 0 ? (
                <p className="text-sm text-white/60">
                  Inbox clear. Agent will surface the next insight as soon as there’s a pattern worth acting on.
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Mission Control" meta="Agent priorities ranked by impact" accent={<Rocket className="h-5 w-5 text-accent" />} />
            <CardContent className="space-y-4">
              {tasks.map((task) => (
                <div key={task.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">{task.title}</p>
                    <span className={pillClass}>
                      Impact • {task.impact} {task.auto ? "• Agent" : "• You"}
                    </span>
                  </div>
                  <p className="text-xs text-white/50">
                    Due {format(parseISO(task.due), "MMM d, h:mma")} · {task.notes}
                  </p>
                  <div className="mt-3 flex items-center gap-3 text-sm text-white/60">
                    <Button
                      size="sm"
                      variant={task.status === "done" ? "secondary" : "primary"}
                      onClick={() => toggleTask(task.id)}
                    >
                      {task.status === "done" ? "Mark active" : "Mark done"}
                    </Button>
                    <span className={cn("rounded-full px-3 py-1 text-xs", statusStyle[task.status] ?? "bg-white/10 text-white/60")}>
                      {task.status}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
