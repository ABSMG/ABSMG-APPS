import React, { useState } from 'react';

import {
  Home,
  Compass,
  Search,
  BookOpen,
  CalendarDays,
  User,
  MessageCircle,
  Mic,
  Wifi,
  WifiOff,
  Smartphone,
  Monitor,
  Languages,
  Sparkles,
  LayoutGrid,
  ChevronRight,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

import { TabType, UserProfile } from '../types';

interface TopHeaderProps {
  user?: UserProfile;
  isOnline: boolean;
  onOpenTranslator: () => void;
  onOpenVoice: () => void;
  isPhoneFrame: boolean;
  onTogglePhoneFrame: () => void;
}

const BRAND =
  'Nodysom AI';

export function TopHeader({
  user,
  isOnline,
  onOpenTranslator,
  onOpenVoice,
  isPhoneFrame,
  onTogglePhoneFrame,
}: TopHeaderProps) {
  const displayName =
    user?.name?.trim() || 'Nodysom User';

  const initial =
    displayName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-50 shrink-0 border-b border-white/[0.08] bg-slate-950/90 backdrop-blur-2xl">
      <div className="mx-auto flex h-[68px] w-full items-center justify-between px-4 sm:px-6 lg:px-8">

        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-indigo-500 via-violet-500 to-blue-600 shadow-lg shadow-indigo-500/20">
            <Sparkles size={20} className="text-white" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-950 bg-emerald-400" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-black tracking-tight text-white">
                {BRAND}
              </h1>
              <span className="hidden rounded-full border border-indigo-400/20 bg-indigo-400/10 px-2 py-0.5 text-[9px] font-bold tracking-widest text-indigo-300 sm:inline-flex">
                GLOBAL AI
              </span>
            </div>

            <p className="truncate text-[10px] font-medium text-slate-500">
              One platform. Real-world solutions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">

          <div className={`hidden items-center gap-1.5 rounded-full border px-3 py-2 text-[10px] font-semibold sm:flex ${
            isOnline
              ? 'border-emerald-400/15 bg-emerald-400/[0.06] text-emerald-300'
              : 'border-rose-400/15 bg-rose-400/[0.06] text-rose-300'
          }`}>
            {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
            {isOnline ? 'Online' : 'Offline'}
          </div>

          <button
            type="button"
            onClick={onOpenTranslator}
            aria-label="Open translator"
            className="hidden h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-slate-300 transition hover:bg-indigo-500/10 hover:text-white sm:flex"
          >
            <Languages size={15} />
            Translate
          </button>

          <button
            type="button"
            onClick={onOpenVoice}
            aria-label="Open voice assistant"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-200 transition hover:bg-indigo-500/20"
          >
            <Mic size={18} />
          </button>

          <button
            type="button"
            onClick={onTogglePhoneFrame}
            aria-label="Toggle device preview"
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:text-white lg:flex"
          >
            {isPhoneFrame
              ? <Monitor size={17} />
              : <Smartphone size={17} />
            }
          </button>

          <div
            title={displayName}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-indigo-500/30 to-slate-800 text-xs font-bold text-white"
          >
            {initial}
          </div>

        </div>
      </div>
    </header>
  );
}

interface NavigationProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  isPhoneFrame?: boolean;
}

const mainItems = [
  {
    id: 'home',
    label: 'Overview',
    description: 'Your personalized dashboard',
    icon: Home,
  },
  {
    id: 'chat',
    label: 'AI Assistant',
    description: 'Talk to Nodysom',
    icon: MessageCircle,
  },
  {
    id: 'explore',
    label: 'Discover',
    description: 'Explore AI service centers',
    icon: Compass,
  },
  {
    id: 'search',
    label: 'AI Search',
    description: 'Find information',
    icon: Search,
  },
] as const;

const workspaceItems = [
  {
    id: 'learn',
    label: 'Education & Learning',
    description: 'Learn and develop skills',
    icon: BookOpen,
  },
  {
    id: 'planner',
    label: 'Workspace',
    description: 'Tasks and organization',
    icon: CalendarDays,
  },
] as const;

export function DesktopSidebar({
  currentTab,
  onSelectTab,
  isPhoneFrame = false,
}: NavigationProps) {
  const [collapsed, setCollapsed] =
    useState(false);

  const renderItem = (
    item: {
      id: string;
      label: string;
      description: string;
      icon: React.ElementType;
    }
  ) => {
    const Icon = item.icon;
    const active = currentTab === item.id;

    return (
      <button
        key={item.id}
        type="button"
        title={collapsed ? item.label : undefined}
        aria-current={active ? 'page' : undefined}
        onClick={() => onSelectTab(item.id as TabType)}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
          active
            ? 'border border-indigo-400/20 bg-indigo-500/[0.13] text-indigo-200'
            : 'border border-transparent text-slate-400 hover:bg-white/[0.045] hover:text-white'
        }`}
      >
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          active
            ? 'bg-indigo-500/20 text-indigo-300'
            : 'bg-white/[0.035] text-slate-400 group-hover:text-white'
        }`}>
          <Icon size={18} />
        </span>

        {!collapsed && (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-bold">
              {item.label}
            </span>
            <span className="mt-1 block truncate text-[10px] text-slate-500">
              {item.description}
            </span>
          </span>
        )}

        {!collapsed && active && (
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
        )}
      </button>
    );
  };

  if (isPhoneFrame) return null;

  return (
    <aside
      className={`hidden shrink-0 border-r border-white/[0.07] bg-slate-950/70 xl:flex xl:flex-col ${
        collapsed ? 'w-[82px]' : 'w-[258px]'
      } transition-[width] duration-200`}
    >
      <div className="flex items-center justify-between px-4 pb-4 pt-5">
        {!collapsed && (
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
            Navigation
          </span>
        )}

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
        >
          {collapsed
            ? <PanelLeftOpen size={17} />
            : <PanelLeftClose size={17} />
          }
        </button>
      </div>

      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-6 overflow-y-auto px-3 pb-5"
      >
        <section>
          {!collapsed && (
            <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
              Main
            </p>
          )}

          <div className="space-y-1">
            {mainItems.map(renderItem)}
          </div>
        </section>

        <section>
          {!collapsed && (
            <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
              Service & Workspace
            </p>
          )}

          <div className="space-y-1">
            {workspaceItems.map(renderItem)}
          </div>
        </section>

        <section>
          {!collapsed && (
            <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
              Account
            </p>
          )}

          {renderItem({
            id: 'profile',
            label: 'My Account',
            description: 'Profile and preferences',
            icon: User,
          })}
        </section>
      </nav>

      {!collapsed && (
        <div className="m-3 rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/[0.12] to-violet-500/[0.04] p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300">
            <LayoutGrid size={18} />
          </div>

          <p className="text-xs font-bold text-white">
            Explore service centers
          </p>

          <p className="mt-1 text-[10px] leading-5 text-slate-400">
            Discover tools and capabilities across different areas.
          </p>

          <button
            type="button"
            onClick={() => onSelectTab('explore')}
            className="mt-3 flex items-center gap-2 text-[10px] font-bold text-indigo-300 hover:text-white"
          >
            Explore now <ChevronRight size={13} />
          </button>
        </div>
      )}

      <div className="border-t border-white/[0.06] px-4 py-4">
        {!collapsed && (
          <p className="text-[9px] text-slate-600">
            NODYSOM AI · GLOBAL PLATFORM
          </p>
        )}
      </div>
    </aside>
  );
}

interface BottomNavProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onOpenVoice?: () => void;
  user?: UserProfile;
  isOnline?: boolean;
  isPhoneFrame?: boolean;
  onTogglePhoneFrame?: () => void;
  onOpenTranslator?: () => void;
}

export function BottomNav({
  currentTab,
  onSelectTab,
}: BottomNavProps) {
  const [moreOpen, setMoreOpen] =
    useState(false);

  const tabs = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'chat' as TabType, label: 'Assistant', icon: MessageCircle },
    { id: 'explore' as TabType, label: 'Discover', icon: Compass },
    { id: 'search' as TabType, label: 'Search', icon: Search },
    { id: 'planner' as TabType, label: 'Workspace', icon: CalendarDays },
  ];

  const moreItems = [
    { id: 'learn' as TabType, label: 'Learning', icon: BookOpen },
    { id: 'profile' as TabType, label: 'My Account', icon: User },
  ];

  const moreActive =
    moreItems.some((item) => item.id === currentTab);

  return (
    <nav
      aria-label="Mobile navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-[99999] border-t border-white/[0.08] bg-slate-950/95 backdrop-blur-2xl xl:hidden"
    >
      {moreOpen && (
        <div className="absolute bottom-[calc(100%+10px)] right-3 w-56 overflow-hidden rounded-2xl border border-white/10 bg-slate-900 p-2 shadow-2xl shadow-black/50">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
              More services
            </span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMoreOpen(false)}
              className="rounded-lg p-1 text-slate-500 hover:text-white"
            >
              <X size={15} />
            </button>
          </div>

          {moreItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMoreOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold ${
                  active
                    ? 'bg-indigo-500/15 text-indigo-200'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="mx-auto flex max-w-3xl items-center justify-around gap-1 px-2 py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                setMoreOpen(false);
                onSelectTab(tab.id);
              }}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-[9px] font-semibold transition ${
                active
                  ? 'bg-indigo-500/[0.13] text-indigo-300'
                  : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              <Icon size={19} strokeWidth={active ? 2.5 : 1.9} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen(!moreOpen)}
          className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-[9px] font-semibold transition ${
            moreOpen || moreActive
              ? 'bg-indigo-500/[0.13] text-indigo-300'
              : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-200'
          }`}
        >
          {moreOpen ? <X size={19} /> : <LayoutGrid size={19} />}
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}
