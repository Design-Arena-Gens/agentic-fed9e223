import { addDays, addHours, formatISO, subDays } from "date-fns";
import { create } from "zustand";

type AgentMode = "balance" | "growth" | "sales";

export type ContentPillar = "Community" | "Education" | "Lifestyle" | "Product";

type ScheduledPostStatus = "draft" | "needs-approval" | "scheduled" | "published";

export type ScheduledPost = {
  id: string;
  assetType: "Reel" | "Post" | "Story";
  pillar: ContentPillar;
  heroIdea: string;
  caption: string;
  hashtags: string[];
  scheduledFor: string;
  status: ScheduledPostStatus;
  autopilot: boolean;
  mediaPrompt: string;
  optimizationScore: number;
  nextAction: string;
};

export type InboxMessage = {
  id: string;
  sender: string;
  receivedAt: string;
  message: string;
  intent: "collaboration" | "support" | "fan" | "other";
  sentiment: "positive" | "neutral" | "negative";
  autoReply: string;
  status: "awaiting-approval" | "auto-sent" | "needs-attention";
};

export type AgentTask = {
  id: string;
  title: string;
  status: "in-progress" | "done" | "blocked";
  impact: "high" | "medium" | "low";
  due: string;
  auto: boolean;
  notes: string;
};

export type AgentInsight = {
  id: string;
  title: string;
  detail: string;
  issuedAt: string;
  category: "growth" | "engagement" | "conversion" | "alert";
};

export type Experiment = {
  id: string;
  hypothesis: string;
  runningSince: string;
  metric: string;
  uplift: number;
  status: "monitoring" | "won" | "scaling";
  nextStep: string;
};

export type CaptionRecipe = {
  hook: string;
  proof: string;
  callToAction: string;
  emojis: string[];
};

export type AgentProfile = {
  handle: string;
  fullName: string;
  followers: number;
  engagementRate: number;
  reachGrowth: number;
  avatarUrl: string;
  pillars: ContentPillar[];
  timezone: string;
};

type AgentStore = {
  profile: AgentProfile;
  focusMode: AgentMode;
  autopilot: {
    publishing: boolean;
    replies: boolean;
    hashtagDiscovery: boolean;
  };
  scheduled: ScheduledPost[];
  inbox: InboxMessage[];
  tasks: AgentTask[];
  insights: AgentInsight[];
  experiments: Experiment[];
  captionRecipes: CaptionRecipe[];
  updateFocusMode: (mode: AgentMode) => void;
  toggleAutopilot: (key: keyof AgentStore["autopilot"]) => void;
  queuePost: (
    payload: Omit<ScheduledPost, "id" | "optimizationScore" | "status"> &
      Partial<Pick<ScheduledPost, "status">>
  ) => void;
  upsertPost: (post: ScheduledPost) => void;
  updatePostStatus: (id: string, status: ScheduledPostStatus) => void;
  addTask: (task: Omit<AgentTask, "id">) => void;
  toggleTask: (id: string) => void;
  upsertInbox: (message: Omit<InboxMessage, "id">) => void;
  updateInboxStatus: (id: string, status: InboxMessage["status"]) => void;
  markInboxReply: (id: string, reply: string) => void;
  acknowledgeInsight: (id: string) => void;
  addInsight: (insight: Omit<AgentInsight, "id" | "issuedAt">) => void;
  setExperiments: (experiments: Experiment[]) => void;
};

const now = new Date();

const initialPosts: ScheduledPost[] = [
  {
    id: "post-1",
    assetType: "Reel",
    pillar: "Education",
    heroIdea: "3 editing tricks for glossy product reels",
    caption:
      "Hook your audience in the first 3 seconds. I'm showing you the b-roll layering workflow we use on @glowhaus to triple watch time. Save this for your next product drop!",
    hashtags: ["#reelsstrategy", "#productvideo", "#contentmarketing"],
    scheduledFor: formatISO(addHours(now, 5)),
    status: "scheduled",
    autopilot: true,
    mediaPrompt: "Showcase hero product unboxing blended with behind-the-scenes shots.",
    optimizationScore: 86,
    nextAction: "Agent will auto-post and monitor retention funnel."
  },
  {
    id: "post-2",
    assetType: "Post",
    pillar: "Community",
    heroIdea: "Customer spotlight: GlowHaus ambassadors",
    caption:
      "Our ambassador @lanareads turned a DM idea into a sold-out bundle. Carousels still convert when you lead with customer stories.",
    hashtags: ["#ugc", "#community", "#digitalcreator"],
    scheduledFor: formatISO(addHours(addDays(now, 1), 3)),
    status: "needs-approval",
    autopilot: false,
    mediaPrompt: "Carousel featuring before/after plus testimonial pull quote.",
    optimizationScore: 74,
    nextAction: "Needs brand voice check. Suggest swapping slide 2 headline."
  }
];

const initialInbox: InboxMessage[] = [
  {
    id: "dm-1",
    sender: "Brandsy",
    receivedAt: formatISO(subDays(now, 0)),
    message: "We'd love to collab on a spring giveaway! Are you open to sharing a concept?",
    intent: "collaboration",
    sentiment: "positive",
    autoReply:
      "Hey! Appreciate you reaching out — sending over our collab playbook and a slot to brainstorm tomorrow. Let me know if that works! ✨",
    status: "awaiting-approval"
  },
  {
    id: "dm-2",
    sender: "GlowHaus Customer",
    receivedAt: formatISO(subDays(now, 0.5)),
    message: "My bundle hasn't shipped yet. Can you check the status?",
    intent: "support",
    sentiment: "neutral",
    autoReply: "Thanks for the heads-up! Looping in support with your order ID so we can get this sorted ASAP.",
    status: "needs-attention"
  }
];

const initialTasks: AgentTask[] = [
  {
    id: "task-1",
    title: "Approve ambassador carousel copy",
    status: "in-progress",
    impact: "high",
    due: formatISO(addHours(now, 4)),
    auto: false,
    notes: "Agent drafted v2 with stronger CTA on slide 5."
  },
  {
    id: "task-2",
    title: "Audit reel retention funnel",
    status: "done",
    impact: "medium",
    due: formatISO(subDays(now, 1)),
    auto: true,
    notes: "Average view duration up 13% after hook swap."
  }
];

const initialInsights: AgentInsight[] = [
  {
    id: "insight-1",
    title: "Golden hour posts drive +28% saves",
    detail:
      "Your audience is leaning into aspirational evening content. Let's queue a sunset BTS the agent captured from yesterday's shoot for tomorrow.",
    issuedAt: formatISO(subDays(now, 0.2)),
    category: "growth"
  },
  {
    id: "insight-2",
    title: "DM response time slipped to 4h",
    detail:
      "Enable the support macro in the inbox panel so the agent can auto-triage and route urgent tickets instantly.",
    issuedAt: formatISO(subDays(now, 0.1)),
    category: "alert"
  }
];

const initialExperiments: Experiment[] = [
  {
    id: "exp-1",
    hypothesis: "Add curiosity hooks to product reels to lift retention",
    runningSince: formatISO(subDays(now, 6)),
    metric: "Average view duration",
    uplift: 0.18,
    status: "won",
    nextStep: "Rolling out hook formula to all reels this week."
  },
  {
    id: "exp-2",
    hypothesis: "Swap CTA to 'comment keyword' on carousels for leads",
    runningSince: formatISO(subDays(now, 9)),
    metric: "Comments + DMs about bundle",
    uplift: 0.11,
    status: "monitoring",
    nextStep: "Scaling to community pillar posts next sprint."
  }
];

const initialProfile: AgentProfile = {
  handle: "@glowhaus",
  fullName: "GlowHaus Studio",
  followers: 68000,
  engagementRate: 0.061,
  reachGrowth: 0.23,
  avatarUrl: "https://avatars.dicebear.com/api/initials/GH.svg",
  pillars: ["Education", "Community", "Product"],
  timezone: "America/Los_Angeles"
};

const initialRecipes: CaptionRecipe[] = [
  {
    hook: "Stop scrolling if you care about {pillar}!",
    proof: "We tripled {metric} by leaning on {tactic}.",
    callToAction: "Drop a 🔥 if you want the breakdown.",
    emojis: ["🔥", "⚡️", "📈"]
  },
  {
    hook: "POV: you're ready to {outcome} but don't know where to start",
    proof: "Here's the {framework} we run for our clients weekly.",
    callToAction: "Comment “SEND IT” and the agent will DM you the template.",
    emojis: ["🚀", "🧠"]
  },
  {
    hook: "{number}% of you asked for this playbook 👇",
    proof: "Swipe for the exact moves we use inside GlowHaus launches.",
    callToAction: "Save for later — your future self will thank you.",
    emojis: ["💾", "✨", "💬"]
  }
];

export const useAgentStore = create<AgentStore>((set) => ({
  profile: initialProfile,
  focusMode: "balance",
  autopilot: {
    publishing: true,
    replies: false,
    hashtagDiscovery: true
  },
  scheduled: initialPosts,
  inbox: initialInbox,
  tasks: initialTasks,
  insights: initialInsights,
  experiments: initialExperiments,
  captionRecipes: initialRecipes,
  updateFocusMode: (mode) => set({ focusMode: mode }),
  toggleAutopilot: (key) =>
    set((state) => ({
      autopilot: {
        ...state.autopilot,
        [key]: !state.autopilot[key]
      }
    })),
  queuePost: (payload) =>
    set((state) => {
      const { status, nextAction, ...rest } = payload;
      return {
        scheduled: [
          {
            id: crypto.randomUUID(),
            status: status ?? "scheduled",
            optimizationScore: Math.floor(70 + Math.random() * 25),
            nextAction: nextAction ?? "Agent scheduled and will optimize hashtags 1h before publish.",
            ...rest
          },
          ...state.scheduled
        ]
      };
    }),
  upsertPost: (post) =>
    set((state) => ({
      scheduled: state.scheduled.map((item) => (item.id === post.id ? post : item))
    })),
  updatePostStatus: (id, status) =>
    set((state) => ({
      scheduled: state.scheduled.map((item) => (item.id === id ? { ...item, status } : item))
    })),
  addTask: (task) =>
    set((state) => ({
      tasks: [
        {
          id: crypto.randomUUID(),
          ...task
        },
        ...state.tasks
      ]
    })),
  toggleTask: (id) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id
          ? { ...task, status: task.status === "done" ? "in-progress" : "done" }
          : task
      )
    })),
  upsertInbox: (message) =>
    set((state) => ({
      inbox: [
        {
          id: crypto.randomUUID(),
          ...message
        },
        ...state.inbox
      ]
    })),
  updateInboxStatus: (id, status) =>
    set((state) => ({
      inbox: state.inbox.map((dm) => (dm.id === id ? { ...dm, status } : dm))
    })),
  markInboxReply: (id, reply) =>
    set((state) => ({
      inbox: state.inbox.map((dm) =>
        dm.id === id
          ? {
              ...dm,
              autoReply: reply,
              status: "auto-sent"
            }
          : dm
      )
    })),
  acknowledgeInsight: (id) =>
    set((state) => ({
      insights: state.insights.filter((insight) => insight.id !== id)
    })),
  addInsight: (insight) =>
    set((state) => ({
      insights: [
        {
          id: crypto.randomUUID(),
          issuedAt: formatISO(new Date()),
          ...insight
        },
        ...state.insights
      ]
    })),
  setExperiments: (experiments) => set({ experiments })
}));
