import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Code2,
  Compass,
  DollarSign,
  GraduationCap,
  HeartPulse,
  Lightbulb,
  ListChecks,
  MessageSquareText,
  Monitor,
  PenTool,
  Plus,
  Search,
  Send,
  Settings2,
  Sparkles,
  Store,
  Target,
  Trash2,
  Workflow,
  X,
} from 'lucide-react';

type ServiceId =
  | 'knowledge'
  | 'education'
  | 'business'
  | 'finance'
  | 'career'
  | 'creator'
  | 'productivity'
  | 'marketplace'
  | 'technology'
  | 'health';

interface Service {
  id: ServiceId;
  name: string;
  category: string;
  description: string;
  purpose: string;
  icon: React.ElementType;
  color: string;
  tools: string[];
  examples: string[];
}

interface WorkspaceTask {
  id: number;
  title: string;
  completed: boolean;
}

const services: Service[] = [
  {
    id: 'knowledge',
    name: 'AI & Knowledge',
    category: 'Research and intelligence',
    description: 'Research, understand information and explore ideas.',
    purpose: 'A workspace for research, knowledge discovery, explanations and structured thinking.',
    icon: Lightbulb,
    color: 'amber',
    tools: ['Research brief', 'Explain a topic', 'Compare ideas', 'Summarize information'],
    examples: ['Explain a complex topic simply', 'Prepare a research brief', 'Compare two technologies'],
  },
  {
    id: 'education',
    name: 'Education & Learning',
    category: 'Learning environment',
    description: 'Study, practise skills and organize learning.',
    purpose: 'A learning environment for lessons, revision, study plans and practice activities.',
    icon: GraduationCap,
    color: 'blue',
    tools: ['Study plan', 'Lesson explanation', 'Practice questions', 'Revision notes'],
    examples: ['Create a study plan for this subject', 'Explain this lesson step by step', 'Generate practice questions'],
  },
  {
    id: 'business',
    name: 'Business Solutions',
    category: 'Business operations',
    description: 'Plan business activities and improve operations.',
    purpose: 'A workspace for business planning, operations, customer communication and strategy.',
    icon: Building2,
    color: 'violet',
    tools: ['Business plan', 'Market research', 'Customer response', 'Business strategy'],
    examples: ['Create a business plan outline', 'Research a target market', 'Draft a customer service response'],
  },
  {
    id: 'finance',
    name: 'Finance & Intelligence',
    category: 'Financial organization',
    description: 'Organize budgets, expenses and financial information.',
    purpose: 'A workspace for budgeting, financial education and organizing financial records.',
    icon: DollarSign,
    color: 'emerald',
    tools: ['Budget planner', 'Expense organizer', 'Financial concepts', 'Financial report outline'],
    examples: ['Build a monthly budget template', 'Organize these expenses into categories', 'Explain a financial concept'],
  },
  {
    id: 'career',
    name: 'Career & Employment',
    category: 'Career development',
    description: 'Prepare professional documents and career plans.',
    purpose: 'A workspace for CVs, applications, interview preparation and career development.',
    icon: BriefcaseBusiness,
    color: 'cyan',
    tools: ['CV improvement', 'Cover letter', 'Interview practice', 'Career roadmap'],
    examples: ['Improve my CV summary', 'Draft a cover letter', 'Prepare interview questions for this role'],
  },
  {
    id: 'creator',
    name: 'Creator Studio',
    category: 'Digital content',
    description: 'Plan and develop content for digital platforms.',
    purpose: 'A workspace for content planning, scripts, creative briefs and publishing workflows.',
    icon: PenTool,
    color: 'pink',
    tools: ['Content ideas', 'Video script', 'Content calendar', 'Creative brief'],
    examples: ['Create a 30-second video script', 'Plan one week of content', 'Develop a creative brief'],
  },
  {
    id: 'productivity',
    name: 'Productivity & Automation',
    category: 'Personal workflows',
    description: 'Organize tasks, projects and repeatable workflows.',
    purpose: 'A workspace for task organization, project planning and automation design.',
    icon: Workflow,
    color: 'indigo',
    tools: ['Task breakdown', 'Project roadmap', 'Workflow design', 'Daily priorities'],
    examples: ['Break this project into tasks', 'Create a project roadmap', 'Design a simple workflow'],
  },
  {
    id: 'marketplace',
    name: 'Marketplace',
    category: 'Digital commerce',
    description: 'Organize products, listings and marketplace operations.',
    purpose: 'A workspace for product information, listings, store planning and commerce workflows.',
    icon: Store,
    color: 'orange',
    tools: ['Product description', 'Listing checklist', 'Store plan', 'Customer FAQ'],
    examples: ['Write a product listing', 'Create a store launch checklist', 'Draft product FAQs'],
  },
  {
    id: 'technology',
    name: 'Technology & Development',
    category: 'Software and technology',
    description: 'Plan software, understand code and solve technical problems.',
    purpose: 'A workspace for software planning, programming concepts, debugging and technical documentation.',
    icon: Code2,
    color: 'sky',
    tools: ['Code explanation', 'Debugging guidance', 'Technical plan', 'Documentation outline'],
    examples: ['Explain this code', 'Help me understand this error', 'Plan a software feature'],
  },
  {
    id: 'health',
    name: 'Health Information',
    category: 'Health education',
    description: 'Explore general health information and prepare questions.',
    purpose: 'An informational workspace for health education and preparing for conversations with qualified professionals.',
    icon: HeartPulse,
    color: 'rose',
    tools: ['Health topic explanation', 'Medical terms', 'Appointment questions', 'Wellness information'],
    examples: ['Explain these health terms', 'Prepare questions for a healthcare professional', 'Explain a general health topic'],
  },
];

const colorClasses: Record<string, string> = {
  amber: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  blue: 'border-blue-400/20 bg-blue-400/10 text-blue-300',
  violet: 'border-violet-400/20 bg-violet-400/10 text-violet-300',
  emerald: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  cyan: 'border-cyan-400/20 bg-cyan-400/10 text-cyan-300',
  pink: 'border-pink-400/20 bg-pink-400/10 text-pink-300',
  indigo: 'border-indigo-400/20 bg-indigo-400/10 text-indigo-300',
  orange: 'border-orange-400/20 bg-orange-400/10 text-orange-300',
  sky: 'border-sky-400/20 bg-sky-400/10 text-sky-300',
  rose: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
};

interface Props {
  onAskAI: (prompt: string) => void;
}

export function ServiceCenterView({ onAskAI }: Props) {
  const [selected, setSelected] = useState<ServiceId | null>(null);
  const [search, setSearch] = useState('');
  const [request, setRequest] = useState('');
  const [tasks, setTasks] = useState<WorkspaceTask[]>([]);
  const [newTask, setNewTask] = useState('');
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const currentService = services.find((service) => service.id === selected);

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return services;

    return services.filter((service) =>
      [
        service.name,
        service.category,
        service.description,
        ...service.tools,
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [search]);

  const submitAIRequest = (text: string) => {
    const clean = text.trim();
    if (!clean || !currentService) return;

    onAskAI(
      `I am working in the ${currentService.name} workspace. ` +
      `Workspace purpose: ${currentService.purpose} ` +
      `Please help with this request: ${clean}. ` +
      `Give a clear, accurate, practical response. State assumptions and limitations where relevant.`,
    );
    setRequest('');
    setActiveTool(null);
  };

  const addTask = () => {
    const title = newTask.trim();
    if (!title) return;

    setTasks((previous) => [
      ...previous,
      { id: Date.now(), title, completed: false },
    ]);
    setNewTask('');
  };

  if (currentService) {
    const Icon = currentService.icon;

    return (
      <section className="mx-auto w-full max-w-7xl px-4 pb-32 pt-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => {
            setSelected(null);
            setRequest('');
            setActiveTool(null);
          }}
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
        >
          <ArrowLeft size={16} />
          All service centers
        </button>

        <div className="mb-7 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 p-5 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border ${colorClasses[currentService.color]}`}>
              <Icon size={30} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-300">
                {currentService.category}
              </p>
              <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                {currentService.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                {currentService.purpose}
              </p>
            </div>
            <div className="flex items-center gap-2 self-start rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Workspace
            </div>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
          <div className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
              <div className="mb-4 flex items-center gap-2">
                <Sparkles size={18} className="text-indigo-300" />
                <h2 className="font-bold text-white">Workspace AI</h2>
              </div>
              <p className="mb-4 text-sm leading-6 text-slate-400">
                Tumia AI kupata msaada unaohusiana na huduma hii. Ombi lako litatumwa kwenye AI Assistant iliyopo.
              </p>

              <div className="flex flex-wrap gap-2">
                {currentService.examples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setRequest(example)}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-left text-xs text-slate-300 transition hover:border-indigo-400/30 hover:bg-indigo-500/10 hover:text-white"
                  >
                    {example}
                  </button>
                ))}
              </div>

              <textarea
                value={request}
                onChange={(event) => setRequest(event.target.value)}
                rows={4}
                placeholder={`Andika unachotaka kufanya ndani ya ${currentService.name}...`}
                className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-slate-950/80 p-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/50"
              />

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  disabled={!request.trim()}
                  onClick={() => submitAIRequest(request)}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={15} />
                  Ask AI
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
              <div className="mb-4 flex items-center gap-2">
                <Settings2 size={18} className="text-indigo-300" />
                <h2 className="font-bold text-white">Workspace tools</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {currentService.tools.map((tool) => (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => {
                      setActiveTool(tool);
                      setRequest(`Help me use the ${tool} tool. Guide me through it step by step.`);
                    }}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm transition ${
                      activeTool === tool
                        ? 'border-indigo-400/40 bg-indigo-500/10 text-white'
                        : 'border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20 hover:bg-white/[0.05]'
                    }`}
                  >
                    <span>{tool}</span>
                    <ArrowRight size={15} className="shrink-0 text-slate-500" />
                  </button>
                ))}
              </div>
              <p className="mt-4 text-[11px] leading-5 text-slate-500">
                Zana hizi kwa sasa zinaanzisha workflow kupitia AI Assistant. Zana zinazohitaji mifumo maalumu zitaunganishwa katika hatua zake za utekelezaji.
              </p>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
              <div className="mb-4 flex items-center gap-2">
                <ListChecks size={18} className="text-indigo-300" />
                <h2 className="font-bold text-white">My workspace tasks</h2>
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  addTask();
                }}
                className="flex gap-2"
              >
                <input
                  value={newTask}
                  onChange={(event) => setNewTask(event.target.value)}
                  placeholder="Add a task..."
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400/50"
                />
                <button
                  type="submit"
                  disabled={!newTask.trim()}
                  aria-label="Add task"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white hover:bg-indigo-400 disabled:opacity-40"
                >
                  <Plus size={18} />
                </button>
              </form>

              <div className="mt-4 space-y-2">
                {tasks.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">
                    Your workspace tasks will appear here.
                  </p>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3"
                    >
                      <button
                        type="button"
                        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                        onClick={() =>
                          setTasks((previous) =>
                            previous.map((item) =>
                              item.id === task.id
                                ? { ...item, completed: !item.completed }
                                : item,
                            ),
                          )
                        }
                        className={task.completed ? 'text-emerald-400' : 'text-slate-500'}
                      >
                        <CheckCircle2 size={17} />
                      </button>
                      <span className={`min-w-0 flex-1 break-words text-xs ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                        {task.title}
                      </span>
                      <button
                        type="button"
                        aria-label="Delete task"
                        onClick={() => setTasks((previous) => previous.filter((item) => item.id !== task.id))}
                        className="text-slate-600 hover:text-rose-300"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <p className="mt-3 text-[10px] text-slate-600">
                Tasks are currently held in this open workspace session.
              </p>
            </div>

            <div className="rounded-2xl border border-indigo-400/15 bg-indigo-500/[0.06] p-5">
              <div className="mb-3 flex items-center gap-2 text-indigo-300">
                <Target size={18} />
                <h2 className="text-sm font-bold">Workspace focus</h2>
              </div>
              <p className="text-xs leading-6 text-slate-400">
                {currentService.description}
              </p>
            </div>
          </aside>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-32 pt-6 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-indigo-300">
          <Compass size={15} />
          Discover
        </div>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Global Service Centers
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Chagua eneo la kazi. Kila service center ina mazingira yake, tools na workflows zinazohusiana na huduma hiyo.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-400">
            <Monitor size={14} />
            10 service centers
          </div>
        </div>
      </div>

      <div className="relative mb-6 max-w-xl">
        <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search service centers or tools..."
          className="w-full rounded-2xl border border-white/10 bg-slate-900/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/50"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:text-white"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {filteredServices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
          <Search size={25} className="mx-auto mb-3 text-slate-600" />
          <p className="text-sm font-semibold text-slate-300">No matching service centers</p>
          <p className="mt-1 text-xs text-slate-500">Try another search term.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredServices.map((service) => {
            const Icon = service.icon;

            return (
              <button
                key={service.id}
                type="button"
                onClick={() => setSelected(service.id)}
                className="group flex min-h-[225px] flex-col rounded-2xl border border-white/[0.09] bg-slate-900/65 p-5 text-left transition duration-200 hover:-translate-y-1 hover:border-indigo-400/30 hover:bg-slate-900"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${colorClasses[service.color]}`}>
                    <Icon size={23} />
                  </div>
                  <ArrowRight size={18} className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-indigo-300" />
                </div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                  {service.category}
                </p>
                <h2 className="mt-2 text-lg font-bold text-white">{service.name}</h2>
                <p className="mt-2 flex-1 text-xs leading-6 text-slate-400">
                  {service.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {service.tools.slice(0, 2).map((tool) => (
                    <span key={tool} className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-2 py-1 text-[10px] text-slate-500">
                      {tool}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-indigo-400/15 bg-gradient-to-r from-indigo-500/[0.09] to-violet-500/[0.04] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="font-bold text-white">One platform. Multiple work environments.</h2>
            <p className="mt-1 text-xs leading-6 text-slate-400">
              Service centers zinatenganisha kazi kwa mazingira yake. AI Assistant inabaki kuwa huduma ya pamoja inayoweza kusaidia pale inapohitajika.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
