import React, { useMemo, useState } from 'react';
import {
  Brain, GraduationCap, BriefcaseBusiness, Wallet,
  Target, Clapperboard, Workflow, Store,
  Code2, HeartPulse, Search, ArrowRight,
} from 'lucide-react';

interface ExploreViewProps {
  onSelectCategory: (prompt: string) => void;
}

const categories = [
  {
    id: 'ai',
    title: 'AI & Knowledge',
    description: 'Ask questions, research ideas and understand complex topics.',
    icon: Brain,
    prompt: 'Help me with AI and knowledge. Understand my request, explain clearly, and guide me using available capabilities.',
  },
  {
    id: 'education',
    title: 'Education & Learning',
    description: 'Study support, explanations, practice and learning plans.',
    icon: GraduationCap,
    prompt: 'I need education and learning support. Help me understand my topic step by step with practical examples.',
  },
  {
    id: 'business',
    title: 'Business Solutions',
    description: 'Business ideas, planning, operations and problem solving.',
    icon: BriefcaseBusiness,
    prompt: 'I need business support. Help me analyze my business challenge and develop a practical solution.',
  },
  {
    id: 'finance',
    title: 'Finance & Intelligence',
    description: 'Understand budgets, financial concepts and money decisions.',
    icon: Wallet,
    prompt: 'I need help understanding a finance topic or organizing a budget. Explain assumptions and limitations clearly.',
  },
  {
    id: 'career',
    title: 'Career & Employment',
    description: 'Career direction, CV support, interviews and job preparation.',
    icon: Target,
    prompt: 'Help me with career development, employment preparation or professional skills.',
  },
  {
    id: 'creator',
    title: 'Creator Studio',
    description: 'Develop content ideas, scripts and creative projects.',
    icon: Clapperboard,
    prompt: 'Help me create and improve content. Start by understanding my audience and the result I want.',
  },
  {
    id: 'productivity',
    title: 'Productivity & Automation',
    description: 'Organize work, plan tasks and improve workflows.',
    icon: Workflow,
    prompt: 'Help me improve productivity or design an automation workflow. Distinguish suggestions from actions actually performed.',
  },
  {
    id: 'marketplace',
    title: 'Marketplace',
    description: 'Explore products, services and commercial opportunities.',
    icon: Store,
    prompt: 'Help me explore a marketplace need, compare options or plan a product or service listing.',
  },
  {
    id: 'technology',
    title: 'Technology & Development',
    description: 'Software development, technical learning and troubleshooting.',
    icon: Code2,
    prompt: 'Help me solve a technology or software development problem. Explain the solution and its technical limitations.',
  },
  {
    id: 'health',
    title: 'Health Information',
    description: 'Understand general health information and wellness topics.',
    icon: HeartPulse,
    prompt: 'I need general health information. Explain reliable information clearly and remind me when a qualified healthcare professional is needed. Do not diagnose me.',
  },
];

export function ExploreView({ onSelectCategory }: ExploreViewProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((item) =>
      `${item.title} ${item.description}`.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6 pb-28 sm:px-6 lg:px-8">
      <div className="mb-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-indigo-400">
          Discover Nodysom
        </p>
        <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
          Explore possibilities.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          One platform for learning, work, business, creativity and everyday
          problem-solving. Choose an area to get started.
        </p>
      </div>

      <div className="relative mb-6 max-w-xl">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search categories..."
          aria-label="Search categories"
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/10"
        />
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-200">Explore by category</h3>
        <span className="text-xs text-slate-500">{filtered.length} areas</span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategory(item.prompt)}
                className="group flex min-h-[150px] flex-col rounded-2xl border border-white/[0.09] bg-slate-900/70 p-5 text-left transition hover:-translate-y-0.5 hover:border-indigo-400/40 hover:bg-indigo-500/[0.07] focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                    <Icon size={21} />
                  </span>
                  <ArrowRight size={17} className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-indigo-300" />
                </div>
                <h4 className="text-sm font-bold text-white">{item.title}</h4>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl border border-white/10 p-6 text-sm text-slate-400">
          No categories match your search.
        </p>
      )}

      <p className="mt-7 text-center text-xs leading-5 text-slate-500">
        Nodysom routes your request to available AI capabilities. Dedicated
        services and integrations will appear as they are implemented and verified.
      </p>
    </section>
  );
}
