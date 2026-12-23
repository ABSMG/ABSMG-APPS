import { apiUrl } from '../lib/api';
import React, {
  useMemo,
  useState,
} from 'react';

import {
  Calendar,
  Clock,
  CheckCircle2,
  Plus,
  Flame,
  Sparkles,
  Tag,
  ArrowRight,
  ListTodo,
  Check,
  X,
  RefreshCw,
  Target,
  Zap,
} from 'lucide-react';

import {
  PlannerItem,
  HabitItem,
  ScheduleBlock,
} from '../types';

export const PRESET_TAGS = [
  'Work',
  'Personal',
  'Urgent',
  'Study',
  'Health',
  'Finance',
];

export const getTagBadgeStyle = (
  tag: string
) => {
  const lower = tag.toLowerCase();

  if (lower === 'urgent') {
    return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
  }

  if (lower === 'work') {
    return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  }

  if (
    lower === 'personal' ||
    lower === 'family'
  ) {
    return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
  }

  if (
    lower === 'study' ||
    lower === 'learning'
  ) {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  }

  if (
    lower === 'health' ||
    lower === 'wellness' ||
    lower === 'fitness'
  ) {
    return 'bg-teal-500/15 text-teal-300 border-teal-500/30';
  }

  if (
    lower === 'finance' ||
    lower === 'budget'
  ) {
    return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  }

  return 'bg-slate-800 text-slate-300 border-slate-700';
};

interface PlannerViewProps {
  plannerItems: PlannerItem[];
  habits: HabitItem[];
  onToggleTask: (id: string) => void;
  onAddTask: (
    item: Omit<PlannerItem, 'id'>
  ) => void;
  onToggleHabit: (id: string) => void;
}

const DEFAULT_SCHEDULE: ScheduleBlock[] = [
  {
    time: '08:00 AM - 09:00 AM',
    title: 'Morning Focus & Planning',
    category: 'Study',
    durationMinutes: 60,
  },
  {
    time: '09:00 AM - 12:00 PM',
    title: 'Deep Work & Projects',
    category: 'Work',
    durationMinutes: 180,
  },
  {
    time: '12:00 PM - 01:00 PM',
    title: 'Lunch & Break',
    category: 'Health',
    durationMinutes: 60,
  },
  {
    time: '01:00 PM - 04:00 PM',
    title: 'Classes, Meetings & Tasks',
    category: 'Work',
    durationMinutes: 180,
  },
  {
    time: '04:30 PM - 05:30 PM',
    title: 'Wellness & Exercise',
    category: 'Health',
    durationMinutes: 60,
  },
  {
    time: '07:00 PM - 08:30 PM',
    title: 'Language Practice & Review',
    category: 'Study',
    durationMinutes: 90,
  },
];

const getLocalISODate = (
  date = new Date()
) => {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, '0');

  const day =
    String(
      date.getDate()
    ).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

/*
 * Validate a calendar date stored in
 * YYYY-MM-DD format.
 *
 * This prevents malformed history values
 * from affecting streak calculations.
 */
const isValidISODate = (
  value: unknown
): value is string => {
  if (
    typeof value !==
    'string'
  ) {
    return false;
  }

  const trimmed =
    value.trim();

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(
      trimmed
    )
  ) {
    return false;
  }

  const [
    yearText,
    monthText,
    dayText,
  ] =
    trimmed.split('-');

  const year =
    Number(yearText);

  const month =
    Number(monthText);

  const day =
    Number(dayText);

  if (
    !Number.isInteger(
      year
    ) ||
    !Number.isInteger(
      month
    ) ||
    !Number.isInteger(
      day
    )
  ) {
    return false;
  }

  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const date =
    new Date(
      year,
      month - 1,
      day
    );

  return (
    date.getFullYear() ===
      year &&
    date.getMonth() ===
      month - 1 &&
    date.getDate() ===
      day
  );
};

/*
 * Normalize habit history.
 *
 * The app's canonical history field is:
 *
 * history: string[]
 *
 * where every value is:
 *
 * YYYY-MM-DD
 *
 * Duplicate dates are removed and the
 * result is sorted chronologically.
 */
const getHabitHistory = (
  habit: HabitItem
): string[] => {
  const history =
    Array.isArray(
      habit.history
    )
      ? habit.history
      : [];

  const uniqueDates =
    new Set<string>();

  history.forEach(
    (value) => {
      if (
        !isValidISODate(
          value
        )
      ) {
        return;
      }

      uniqueDates.add(
        value
      );
    }
  );

  return Array.from(
    uniqueDates
  ).sort();
};

/*
 * Return a normalized habit object.
 *
 * This keeps the component compatible
 * with older saved data while making
 * history the source of truth.
 */
const normalizeHabit = (
  habit: HabitItem,
  todayISO: string
): HabitItem => {
  const history =
    getHabitHistory(
      habit
    );

  const completedToday =
    history.includes(
      todayISO
    );

  return {
    ...habit,
    history,
    completedToday,
    streak:
      calculateHabitStreakFromHistory(
        history,
        todayISO
      ),
  };
};

/*
 * Calculate the current habit streak
 * from actual completion dates.
 *
 * Rules:
 *
 * 1. If today is completed, count
 *    backward starting from today.
 *
 * 2. If today is not completed, allow
 *    the current streak to continue from
 *    yesterday.
 *
 * 3. A missing full day breaks the streak.
 *
 * 4. The value is based on dates,
 *    not on blindly incrementing/decrementing
 *    an old streak number.
 */
const calculateHabitStreakFromHistory = (
  history: string[],
  todayISO: string
): number => {
  if (
    history.length ===
    0
  ) {
    return 0;
  }

  const completed =
    new Set(history);

  let cursor =
    new Date(
      `${todayISO}T00:00:00`
    );

  if (
    !completed.has(
      todayISO
    )
  ) {
    cursor.setDate(
      cursor.getDate() - 1
    );
  }

  let streak = 0;

  while (true) {
    const date =
      getLocalISODate(
        cursor
      );

    if (
      !completed.has(
        date
      )
    ) {
      break;
    }

    streak += 1;

    cursor.setDate(
      cursor.getDate() - 1
    );

    /*
     * Safety limit for malformed
     * or unexpectedly huge histories.
     */
    if (
      streak >= 10000
    ) {
      break;
    }
  }

  return streak;
};

/*
 * Calculate the all-time best streak
 * from the complete completion history.
 */
const calculateBestHabitStreakFromHistory =
  (
    history: string[]
  ): number => {
    if (
      history.length ===
      0
    ) {
      return 0;
    }

    const sorted =
      Array.from(
        new Set(
          history
        )
      ).sort();

    if (
      sorted.length ===
      0
    ) {
      return 0;
    }

    let best = 0;

    let current = 0;

    let previousDate:
      | Date
      | null = null;

    sorted.forEach(
      (dateString) => {
        const currentDate =
          new Date(
            `${dateString}T00:00:00`
          );

        if (
          Number.isNaN(
            currentDate.getTime()
          )
        ) {
          return;
        }

        if (
          previousDate ===
          null
        ) {
          current = 1;
        } else {
          const difference =
            Math.round(
              (
                currentDate.getTime() -
                previousDate.getTime()
              ) /
                86400000
            );

          if (
            difference ===
            1
          ) {
            current += 1;
          } else {
            current = 1;
          }
        }

        best =
          Math.max(
            best,
            current
          );

        previousDate =
          currentDate;
      }
    );

    return best;
  };

/*
 * Backward-compatible current streak.
 *
 * If an old habit does not have history,
 * use the stored streak temporarily.
 *
 * Once the habit is toggled, App.tsx
 * will create proper history data.
 */
const calculateLegacyCompatibleStreak =
  (
    habit: HabitItem,
    todayISO: string
  ): number => {
    const history =
      getHabitHistory(
        habit
      );

    if (
      history.length > 0
    ) {
      return calculateHabitStreakFromHistory(
        history,
        todayISO
      );
    }

    const legacyStreak =
      Number(
        habit.streak
      );

    if (
      !Number.isFinite(
        legacyStreak
      )
    ) {
      return 0;
    }

    return Math.max(
      0,
      Math.floor(
        legacyStreak
      )
    );
  };

const calculateLegacyCompatibleBestStreak =
  (
    habit: HabitItem
  ): number => {
    const history =
      getHabitHistory(
        habit
      );

    if (
      history.length > 0
    ) {
      return calculateBestHabitStreakFromHistory(
        history
      );
    }

    const legacyStreak =
      Number(
        habit.streak
      );

    if (
      !Number.isFinite(
        legacyStreak
      )
    ) {
      return 0;
    }

    return Math.max(
      0,
      Math.floor(
        legacyStreak
      )
    );
  };

const sanitizeSchedule = (
  value: unknown
): ScheduleBlock[] => {
  if (
    !Array.isArray(
      value
    )
  ) {
    return [];
  }

  return value
    .filter(
      (
        item
      ): item is Record<
        string,
        unknown
      > =>
        typeof item ===
          'object' &&
        item !== null
    )
    .map(
      (
        item
      ) => {
        const rawDuration =
          Number(
            item.durationMinutes
          );

        const durationMinutes =
          Number.isFinite(
            rawDuration
          ) &&
          rawDuration > 0
            ? Math.min(
                1440,
                Math.round(
                  rawDuration
                )
              )
            : undefined;

        const time =
          typeof item.time ===
          'string'
            ? item.time.trim()
            : '';

        const title =
          typeof item.title ===
          'string'
            ? item.title.trim()
            : '';

        const category =
          typeof item.category ===
            'string' &&
          item.category.trim()
            ? item.category.trim()
            : 'General';

        const notes =
          typeof item.notes ===
          'string'
            ? item.notes.trim()
            : '';

        return {
          time,
          title,
          category,
          ...(durationMinutes
            ? {
                durationMinutes,
              }
            : {}),
          ...(notes
            ? {
                notes,
              }
            : {}),
        };
      }
    )
    .filter(
      (item) =>
        item.time.length >
          0 &&
        item.title.length >
          0
    )
    .slice(
      0,
      12
    );
};

export const PlannerView: React.FC<
  PlannerViewProps
> = ({
  plannerItems,
  habits,
  onToggleTask,
  onAddTask,
  onToggleHabit,
}) => {
  const [
    activeTab,
    setActiveTab,
  ] = useState<
    'schedule' | 'tasks' | 'habits'
  >(
    'schedule'
  );

  const [
    isGenerating,
    setIsGenerating,
  ] = useState(
    false
  );

  const [
    schedulePrompt,
    setSchedulePrompt,
  ] = useState(
    ''
  );

  const [
    scheduleError,
    setScheduleError,
  ] = useState(
    ''
  );

  const [
    scheduleSuccess,
    setScheduleSuccess,
  ] = useState(
    ''
  );

  const [
    generatedSchedule,
    setGeneratedSchedule,
  ] = useState<
    ScheduleBlock[]
  >(
    DEFAULT_SCHEDULE
  );

  const [
    selectedFilterTag,
    setSelectedFilterTag,
  ] = useState<
    string | null
  >(
    null
  );

  const [
    showAddModal,
    setShowAddModal,
  ] = useState(
    false
  );

  const [
    newTitle,
    setNewTitle,
  ] = useState(
    ''
  );

  const [
    newType,
    setNewType,
  ] = useState<
    'task' | 'reminder'
  >(
    'task'
  );

  const [
    newTime,
    setNewTime,
  ] = useState(
    '09:00 AM'
  );

  const [
    newPriority,
    setNewPriority,
  ] = useState<
    'low' | 'normal' | 'high'
  >(
    'normal'
  );

  const [
    selectedTags,
    setSelectedTags,
  ] = useState<
    string[]
  >([
    'Work',
  ]);

  const [
    customTagInput,
    setCustomTagInput,
  ] = useState(
    ''
  );

  const today =
    new Date();

  const formattedDate =
    today.toLocaleDateString(
      undefined,
      {
        weekday:
          'long',
        month:
          'short',
        day:
          'numeric',
      }
    );

  const todayISO =
    getLocalISODate(
      today
    );

  /*
   * Normalize habit information for
   * display without mutating the parent
   * state.
   *
   * This means the UI always reflects
   * actual completion dates.
   */
  const normalizedHabits =
    useMemo(() => {
      return habits.map(
        (habit) =>
          normalizeHabit(
            habit,
            todayISO
          )
      );
    }, [
      habits,
      todayISO,
    ]);

  /*
   * Current streaks are calculated from
   * history rather than blindly trusting
   * the old streak number.
   */
  const habitStreaks =
    useMemo(() => {
      const result =
        new Map<
          string,
          number
        >();

      normalizedHabits.forEach(
        (habit) => {
          result.set(
            habit.id,
            calculateLegacyCompatibleStreak(
              habit,
              todayISO
            )
          );
        }
      );

      return result;
    }, [
      normalizedHabits,
      todayISO,
    ]);

  /*
   * Best streak is calculated from the
   * complete history.
   */
  const habitBestStreaks =
    useMemo(() => {
      const result =
        new Map<
          string,
          number
        >();

      normalizedHabits.forEach(
        (habit) => {
          result.set(
            habit.id,
            calculateLegacyCompatibleBestStreak(
              habit
            )
          );
        }
      );

      return result;
    }, [
      normalizedHabits,
    ]);

  /* =========================
     AI SMART SCHEDULER
  ========================== */

  const handleGenerateSchedule =
    async () => {
      const prompt =
        schedulePrompt.trim();

      if (
        !prompt ||
        isGenerating
      ) {
        return;
      }

      setIsGenerating(
        true
      );

      setScheduleError(
        ''
      );

      setScheduleSuccess(
        ''
      );

      try {
        const response =
          await fetch(
            apiUrl('/api/ai/smart-schedule'),
            {
              method:
                'POST',

              headers: {
                'Content-Type':
                  'application/json',
              },

              body:
                JSON.stringify(
                  {
                    prompt,
                    date:
                      todayISO,
                  }
                ),
            }
          );

        const rawResponse =
          await response.text();

        let data: unknown =
          null;

        if (
          rawResponse.trim()
        ) {
          try {
            data =
              JSON.parse(
                rawResponse
              );
          } catch {
            throw new Error(
              'Nodysom AI returned an invalid response. Please try again.'
            );
          }
        }

        const responseData =
          data &&
          typeof data ===
            'object'
            ? (
                data as Record<
                  string,
                  unknown
                >
              )
            : null;

        if (
          !response.ok
        ) {
          const serverError =
            typeof responseData?.error ===
            'string'
              ? responseData.error
              : `Schedule generation failed (HTTP ${response.status}).`;

          throw new Error(
            serverError
          );
        }

        const safeSchedule =
          sanitizeSchedule(
            responseData?.schedule
          );

        if (
          safeSchedule.length ===
          0
        ) {
          throw new Error(
            'Nodysom AI did not return a valid schedule. Try describing your day with more details.'
          );
        }

        setGeneratedSchedule(
          safeSchedule
        );

        setScheduleError(
          ''
        );

        setScheduleSuccess(
          `Schedule generated successfully with ${safeSchedule.length} time ${
            safeSchedule.length ===
            1
              ? 'block'
              : 'blocks'
          }.`
        );
      } catch (
        error
      ) {
        console.error(
          'Nodysom AI schedule generation failed:',
          error
        );

        setScheduleError(
          error instanceof
            Error
            ? error.message
            : 'Could not generate the schedule. Please try again.'
        );

        setScheduleSuccess(
          ''
        );
      } finally {
        setIsGenerating(
          false
        );
      }
    };

  /* =========================
     SCHEDULE PROMPT
  ========================== */

  const handleSchedulePromptChange =
    (
      value: string
    ) => {
      setSchedulePrompt(
        value
      );

      if (
        scheduleError
      ) {
        setScheduleError(
          ''
        );
      }

      if (
        scheduleSuccess
      ) {
        setScheduleSuccess(
          ''
        );
      }
    };

  const handleSuggestion =
    (
      suggestion: string
    ) => {
      setSchedulePrompt(
        suggestion
      );

      setScheduleError(
        ''
      );

      setScheduleSuccess(
        ''
      );
    };

  /* =========================
     TAGS
  ========================== */

  const handleTogglePresetTag =
    (
      tag: string
    ) => {
      setSelectedTags(
        (
          current
        ) => {
          if (
            current.includes(
              tag
            )
          ) {
            return current.filter(
              (
                item
              ) =>
                item !==
                tag
            );
          }

          return [
            ...current,
            tag,
          ];
        }
      );
    };

  const handleAddCustomTag =
    () => {
      const trimmed =
        customTagInput.trim();

      if (
        !trimmed
      ) {
        return;
      }

      setSelectedTags(
        (
          current
        ) => {
          const exists =
            current.some(
              (
                tag
              ) =>
                tag.toLowerCase() ===
                trimmed.toLowerCase()
            );

          return exists
            ? current
            : [
                ...current,
                trimmed,
              ];
        }
      );

      setCustomTagInput(
        ''
      );
    };

  const handleRemoveTag =
    (
      tag: string
    ) => {
      setSelectedTags(
        (
          current
        ) =>
          current.filter(
            (
              item
            ) =>
              item !==
              tag
          )
      );
    };

  /* =========================
     ADD MODAL
  ========================== */

  const handleOpenAddModal =
    () => {
      setNewTitle(
        ''
      );

      setNewType(
        'task'
      );

      setNewTime(
        '09:00 AM'
      );

      setNewPriority(
        'normal'
      );

      setSelectedTags(
        [
          'Work',
        ]
      );

      setCustomTagInput(
        ''
      );

      setShowAddModal(
        true
      );
    };

  const handleCloseAddModal =
    () => {
      setShowAddModal(
        false
      );
    };

  /* =========================
     CREATE TASK / REMINDER
  ========================== */

  const handleCreateTask =
    (
      event: React.FormEvent
    ) => {
      event.preventDefault();

      const title =
        newTitle.trim();

      if (
        !title
      ) {
        return;
      }

      const finalTags =
        [
          ...selectedTags,
        ];

      const extraTag =
        customTagInput.trim();

      if (
        extraTag
      ) {
        const alreadyExists =
          finalTags.some(
            (
              tag
            ) =>
              tag.toLowerCase() ===
              extraTag.toLowerCase()
          );

        if (
          !alreadyExists
        ) {
          finalTags.push(
            extraTag
          );
        }
      }

      const primaryCategory =
        finalTags[0] ||
        'General';

      onAddTask({
        title,
        type:
          newType,
        date:
          todayISO,
        time:
          newTime.trim() ||
          '09:00 AM',
        completed:
          false,
        priority:
          newPriority,
        category:
          primaryCategory,
        tags:
          finalTags.length >
          0
            ? finalTags
            : [
                primaryCategory,
              ],
      });

      setNewTitle(
        ''
      );

      setNewType(
        'task'
      );

      setNewTime(
        '09:00 AM'
      );

      setNewPriority(
        'normal'
      );

      setSelectedTags(
        [
          'Work',
        ]
      );

      setCustomTagInput(
        ''
      );

      setShowAddModal(
        false
      );
    };

  /* =========================
     FILTER TAGS
  ========================== */

  const allAvailableTags =
    useMemo(() => {
      const tagSet =
        new Map<
          string,
          string
        >();

      PRESET_TAGS.forEach(
        (
          tag
        ) => {
          tagSet.set(
            tag.toLowerCase(),
            tag
          );
        }
      );

      plannerItems.forEach(
        (
          item
        ) => {
          if (
            item.category
          ) {
            const key =
              item.category.toLowerCase();

            if (
              !tagSet.has(
                key
              )
            ) {
              tagSet.set(
                key,
                item.category
              );
            }
          }

          if (
            item.tags
          ) {
            item.tags.forEach(
              (
                tag
              ) => {
                const key =
                  tag.toLowerCase();

                if (
                  !tagSet.has(
                    key
                  )
                ) {
                  tagSet.set(
                    key,
                    tag
                  );
                }
              }
            );
          }
        }
      );

      return Array.from(
        tagSet.values()
      );
    }, [
      plannerItems,
    ]);

  const filteredTasks =
    useMemo(() => {
      if (
        !selectedFilterTag
      ) {
        return plannerItems;
      }

      const filter =
        selectedFilterTag.toLowerCase();

      return plannerItems.filter(
        (
          item
        ) => {
          const tags =
            item.tags &&
            item.tags.length >
              0
              ? item.tags
              : item.category
                ? [
                    item.category,
                  ]
                : [];

          return (
            tags.some(
              (
                tag
              ) =>
                tag.toLowerCase() ===
                filter
            ) ||
            item.category?.toLowerCase() ===
              filter
          );
        }
      );
    }, [
      plannerItems,
      selectedFilterTag,
    ]);

  /* =========================
     STATS
  ========================== */

  const completedTasks =
    plannerItems.filter(
      (
        item
      ) =>
        item.completed
    ).length;

  const pendingTasks =
    plannerItems.length -
    completedTasks;

  const completionRate =
    plannerItems.length >
    0
      ? Math.round(
          (
            completedTasks /
            plannerItems.length
          ) *
            100
        )
      : 0;

  const habitStreak =
    normalizedHabits.reduce(
      (
        max,
        habit
      ) => {
        const streak =
          habitStreaks.get(
            habit.id
          ) ??
          calculateLegacyCompatibleStreak(
            habit,
            todayISO
          );

        return Math.max(
          max,
          streak
        );
      },
      0
    );

  const habitBestStreak =
    normalizedHabits.reduce(
      (
        max,
        habit
      ) => {
        const best =
          habitBestStreaks.get(
            habit.id
          ) ??
          calculateLegacyCompatibleBestStreak(
            habit
          );

        return Math.max(
          max,
          best
        );
      },
      0
    );

  const completedHabits =
    normalizedHabits.filter(
      (
        habit
      ) =>
        habit.completedToday
    ).length;

  /* =========================
     RENDER
  ========================== */

  return (
    <div className="min-h-full max-w-3xl mx-auto px-4 pt-4 pb-28 space-y-6">

      {/* HERO */}

      <section className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950 p-5 shadow-2xl">

        <div className="absolute -top-20 -right-20 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />

        <div className="relative">

          <div className="flex items-center justify-between gap-3">

            <div className="flex items-center gap-2">

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/15">
                <Calendar className="h-5 w-5 text-indigo-400" />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-400">
                  Nodysom Planner
                </p>

                <p className="text-xs text-slate-400">
                  {formattedDate}
                </p>
              </div>

            </div>

            <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
              {completionRate}% complete
            </div>

          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-white">
            Plan your day.
          </h1>

          <p className="mt-1 max-w-xl text-sm leading-6 text-slate-400">
            Organize tasks, build habits and let Nodysom AI help structure your time.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2">

            <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3">
              <p className="text-lg font-bold text-white">
                {
                  plannerItems.length
                }
              </p>

              <p className="text-[10px] text-slate-500">
                Total items
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3">
              <p className="text-lg font-bold text-emerald-300">
                {
                  completedTasks
                }
              </p>

              <p className="text-[10px] text-slate-500">
                Completed
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3">
              <p className="text-lg font-bold text-orange-300">
                {
                  habitBestStreak
                }
              </p>

              <p className="text-[10px] text-slate-500">
                Best streak
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* MAIN TABS */}

      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-800 bg-slate-950/80 p-1 backdrop-blur">

        {[
          {
            id: 'schedule',
            label: 'Schedule',
            icon: Clock,
          },
          {
            id: 'tasks',
            label: 'Tasks',
            icon: ListTodo,
          },
          {
            id: 'habits',
            label: 'Habits',
            icon: Flame,
          },
        ].map(
          (
            tab
          ) => {
            const Icon =
              tab.icon;

            const active =
              activeTab ===
              tab.id;

            return (
              <button
                key={
                  tab.id
                }
                type="button"
                onClick={() =>
                  setActiveTab(
                    tab.id as
                      | 'schedule'
                      | 'tasks'
                      | 'habits'
                  )
                }
                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30'
                    : 'text-slate-400 hover:bg-white/[0.03] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />

                <span>
                  {
                    tab.label
                  }
                </span>
              </button>
            );
          }
        )}

      </div>

      {/* =========================
          SCHEDULE
      ========================== */}

      {activeTab ===
        'schedule' && (
        <section className="space-y-5">

          {/* AI SCHEDULER */}

          <div className="rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/50 to-slate-950 p-4 shadow-xl">

            <div className="flex items-start gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/15">
                <Sparkles className="h-5 w-5 text-indigo-400" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-white">
                  AI Smart Scheduler
                </h2>

                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Tell Nodysom what your day looks like and generate a balanced timetable.
                </p>
              </div>

            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">

              <input
                value={
                  schedulePrompt
                }
                onChange={(
                  event
                ) =>
                  handleSchedulePromptChange(
                    event.target
                      .value
                  )
                }
                onKeyDown={(
                  event
                ) => {
                  if (
                    event.key ===
                      'Enter' &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();

                    if (
                      schedulePrompt.trim()
                    ) {
                      handleGenerateSchedule();
                    }
                  }
                }}
                placeholder="e.g. School 8 AM–2 PM, study 2 hours..."
                maxLength={
                  1000
                }
                className="min-h-11 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white outline-none transition focus:border-indigo-500"
              />

              <button
                type="button"
                onClick={
                  handleGenerateSchedule
                }
                disabled={
                  isGenerating ||
                  !schedulePrompt.trim()
                }
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white shadow-lg shadow-indigo-900/30 transition hover:bg-indigo-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />

                    <span>
                      Generating...
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />

                    <span>
                      Generate
                    </span>

                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>

            </div>

            {/* ERROR */}

            {scheduleError && (
              <div
                role="alert"
                aria-live="assertive"
                className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2.5 text-xs leading-5 text-rose-300"
              >
                <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />

                <span>
                  {
                    scheduleError
                  }
                </span>
              </div>
            )}

            {/* SUCCESS */}

            {scheduleSuccess && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5 text-xs leading-5 text-emerald-300"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />

                <span>
                  {
                    scheduleSuccess
                  }
                </span>
              </div>
            )}

            {/* SUGGESTIONS */}

            <div className="mt-3 flex flex-wrap gap-2">

              {[
                'Study-focused day',
                'Work + study',
                'Balanced day',
              ].map(
                (
                  suggestion
                ) => (
                  <button
                    key={
                      suggestion
                    }
                    type="button"
                    disabled={
                      isGenerating
                    }
                    onClick={() =>
                      handleSuggestion(
                        suggestion
                      )
                    }
                    className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5 text-[10px] font-medium text-slate-400 transition hover:border-indigo-500/40 hover:text-indigo-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {
                      suggestion
                    }
                  </button>
                )
              )}

            </div>

          </div>

          {/* TIMELINE */}

          <div>

            <div className="mb-3 flex items-center justify-between">

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                  Today's timetable
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Your AI-generated daily flow
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900 p-2">
                <Clock className="h-4 w-4 text-indigo-400" />
              </div>

            </div>

            {generatedSchedule.length ===
            0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/50 p-8 text-center">

                <Clock className="mx-auto h-6 w-6 text-slate-600" />

                <p className="mt-3 text-xs font-semibold text-slate-400">
                  No schedule available
                </p>

                <p className="mt-1 text-[10px] text-slate-600">
                  Generate a schedule using Nodysom AI.
                </p>

              </div>
            ) : (
              <div className="relative space-y-3 pl-6">

                <div className="absolute bottom-3 left-[9px] top-3 w-px bg-gradient-to-b from-indigo-500/70 via-slate-700 to-transparent" />

                {generatedSchedule.map(
                  (
                    block,
                    index
                  ) => (
                    <div
                      key={`${block.time}-${block.title}-${index}`}
                      className="relative rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-sm transition hover:border-indigo-500/20"
                    >

                      <span className="absolute -left-[23px] top-5 h-3.5 w-3.5 rounded-full border-2 border-indigo-400 bg-slate-950 shadow-[0_0_12px_rgba(99,102,241,0.35)]" />

                      <div className="flex flex-wrap items-center justify-between gap-2">

                        <span className="text-[11px] font-bold text-indigo-400">
                          {
                            block.time
                          }
                        </span>

                        <span
                          className={`rounded-full border px-2 py-1 text-[9px] font-bold uppercase ${getTagBadgeStyle(
                            block.category
                          )}`}
                        >
                          {
                            block.category
                          }
                        </span>

                      </div>

                      <h3 className="mt-2 text-sm font-bold text-white">
                        {
                          block.title
                        }
                      </h3>

                      {typeof block.durationMinutes ===
                        'number' && (
                        <p className="mt-1 text-[10px] text-slate-500">
                          {
                            block.durationMinutes
                          }{' '}
                          minutes
                        </p>
                      )}

                      {block.notes && (
                        <p className="mt-2 text-xs leading-5 text-slate-400">
                          {
                            block.notes
                          }
                        </p>
                      )}

                    </div>
                  )
                )}

              </div>
            )}

          </div>

        </section>
      )}

      {/* =========================
          TASKS
      ========================== */}

      {activeTab ===
        'tasks' && (
        <section className="space-y-4">

          <div className="flex items-center justify-between gap-3">

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                Tasks & Reminders
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {
                  pendingTasks
                }{' '}
                pending ·{' '}
                {
                  completedTasks
                }{' '}
                completed
              </p>
            </div>

            <button
              type="button"
              onClick={
                handleOpenAddModal
              }
              className="flex min-h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white shadow-lg shadow-indigo-900/30 transition hover:bg-indigo-500 active:scale-95"
            >
              <Plus className="h-4 w-4" />

              Add Item
            </button>

          </div>

          {/* FILTERS */}

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">

            <div className="mb-2 flex items-center gap-1.5">

              <Tag className="h-3.5 w-3.5 text-indigo-400" />

              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Filter
              </span>

              {selectedFilterTag && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedFilterTag(
                      null
                    )
                  }
                  className="ml-auto text-[10px] font-semibold text-indigo-400"
                >
                  Clear
                </button>
              )}

            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">

              <button
                type="button"
                onClick={() =>
                  setSelectedFilterTag(
                    null
                  )
                }
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-bold transition ${
                  selectedFilterTag ===
                  null
                    ? 'border-indigo-500/30 bg-indigo-500/15 text-indigo-300'
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
              >
                All (
                {
                  plannerItems.length
                }
                )
              </button>

              {allAvailableTags.map(
                (
                  tag
                ) => (
                  <button
                    key={
                      tag
                    }
                    type="button"
                    onClick={() =>
                      setSelectedFilterTag(
                        tag
                      )
                    }
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-bold transition ${
                      selectedFilterTag?.toLowerCase() ===
                      tag.toLowerCase()
                        ? 'border-indigo-500/30 bg-indigo-500/15 text-indigo-300'
                        : getTagBadgeStyle(
                            tag
                          )
                    }`}
                  >
                    {
                      tag
                    }
                  </button>
                )
              )}

            </div>

          </div>

          {/* TASK LIST */}

          {filteredTasks.length ===
          0 ? (
            <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-950/50 p-8 text-center">

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900">
                <ListTodo className="h-5 w-5 text-slate-500" />
              </div>

              <h3 className="mt-4 text-sm font-bold text-slate-300">
                {
                  selectedFilterTag
                    ? 'No matching items'
                    : 'No tasks yet'
                }
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {
                  selectedFilterTag
                    ? 'Try another tag or clear the filter.'
                    : 'Add your first task or reminder to get started.'
                }
              </p>

              {!selectedFilterTag && (
                <button
                  type="button"
                  onClick={
                    handleOpenAddModal
                  }
                  className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white shadow-lg shadow-indigo-900/30 transition hover:bg-indigo-500"
                >
                  <Plus className="h-4 w-4" />

                  Add your first item
                </button>
              )}

            </div>
          ) : (
            <div className="space-y-2.5">

              {filteredTasks.map(
                (
                  item
                ) => {
                  const tags =
                    item.tags &&
                    item.tags.length >
                      0
                      ? item.tags
                      : item.category
                        ? [
                            item.category,
                          ]
                        : [];

                  return (
                    <div
                      key={
                        item.id
                      }
                      className={`rounded-2xl border p-4 transition ${
                        item.completed
                          ? 'border-emerald-500/10 bg-emerald-500/[0.03]'
                          : 'border-slate-800 bg-slate-900/80'
                      }`}
                    >

                      <div className="flex items-start gap-3">

                        <button
                          type="button"
                          onClick={() =>
                            onToggleTask(
                              item.id
                            )
                          }
                          aria-label={
                            item.completed
                              ? 'Mark incomplete'
                              : 'Mark complete'
                          }
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                            item.completed
                              ? 'border-emerald-400 bg-emerald-500 text-white'
                              : 'border-slate-700 bg-slate-950 text-transparent hover:border-indigo-400'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>

                        <div className="min-w-0 flex-1">

                          <div className="flex flex-wrap items-center gap-2">

                            <h3
                              className={`text-sm font-bold ${
                                item.completed
                                  ? 'text-slate-500 line-through'
                                  : 'text-white'
                              }`}
                            >
                              {
                                item.title
                              }
                            </h3>

                            <span
                              className={`rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase ${
                                item.type ===
                                'reminder'
                                  ? 'border-purple-500/20 bg-purple-500/10 text-purple-300'
                                  : 'border-sky-500/20 bg-sky-500/10 text-sky-300'
                              }`}
                            >
                              {
                                item.type
                              }
                            </span>

                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-2">

                            {item.time && (
                              <span className="flex items-center gap-1 text-[10px] text-slate-500">
                                <Clock className="h-3 w-3" />

                                {
                                  item.time
                                }
                              </span>
                            )}

                            <span
                              className={`rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase ${
                                item.priority ===
                                'high'
                                  ? 'border-rose-500/20 bg-rose-500/10 text-rose-300'
                                  : item.priority ===
                                      'low'
                                    ? 'border-slate-700 bg-slate-800 text-slate-400'
                                    : 'border-amber-500/20 bg-amber-500/10 text-amber-300'
                              }`}
                            >
                              {
                                item.priority
                              }
                            </span>

                          </div>

                          {tags.length >
                            0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">

                              {tags.map(
                                (
                                  tag
                                ) => (
                                  <span
                                    key={
                                      tag
                                    }
                                    className={`rounded-full border px-2 py-1 text-[9px] font-semibold ${getTagBadgeStyle(
                                      tag
                                    )}`}
                                  >
                                    {
                                      tag
                                    }
                                  </span>
                                )
                              )}

                            </div>
                          )}

                        </div>

                        {item.completed && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        )}

                      </div>

                    </div>
                  );
                }
              )}

            </div>
          )}

        </section>
      )}

      {/* =========================
          HABITS
      ========================== */}

      {activeTab ===
        'habits' && (
        <section className="space-y-4">

          <div className="rounded-3xl border border-orange-500/15 bg-gradient-to-br from-orange-950/30 to-slate-950 p-5">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/10">
                <Flame className="h-5 w-5 text-orange-400" />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-orange-400">
                  Habit Momentum
                </p>

                <h2 className="mt-1 text-xl font-bold text-white">
                  Keep the streak alive.
                </h2>
              </div>

            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">

              <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">

                <div className="flex items-center gap-2">

                  <Flame className="h-4 w-4 text-orange-400" />

                  <span className="text-[10px] text-slate-500">
                    Best streak
                  </span>

                </div>

                <p className="mt-2 text-2xl font-bold text-white">
                  {
                    habitBestStreak
                  }
                </p>

                <p className="text-[10px] text-slate-500">
                  days
                </p>

              </div>

              <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">

                <div className="flex items-center gap-2">

                  <Target className="h-4 w-4 text-emerald-400" />

                  <span className="text-[10px] text-slate-500">
                    Today
                  </span>

                </div>

                <p className="mt-2 text-2xl font-bold text-white">
                  {
                    completedHabits
                  }
                  /
                  {
                    normalizedHabits.length
                  }
                </p>

                <p className="text-[10px] text-slate-500">
                  completed
                </p>

              </div>

            </div>

          </div>

          {normalizedHabits.length ===
          0 ? (
            <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-950/50 p-8 text-center">

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900">
                <Flame className="h-5 w-5 text-slate-500" />
              </div>

              <h3 className="mt-4 text-sm font-bold text-slate-300">
                No habits yet
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Your habits will appear here once they are added.
              </p>

            </div>
          ) : (
            <div className="space-y-2.5">

              {normalizedHabits.map(
                (
                  habit
                ) => {
                  const currentStreak =
                    habitStreaks.get(
                      habit.id
                    ) ??
                    calculateLegacyCompatibleStreak(
                      habit,
                      todayISO
                    );

                  return (
                    <div
                      key={
                        habit.id
                      }
                      className={`rounded-2xl border p-4 transition ${
                        habit.completedToday
                          ? 'border-emerald-500/20 bg-emerald-500/[0.04]'
                          : 'border-slate-800 bg-slate-900/80'
                      }`}
                    >

                      <div className="flex items-center gap-3">

                        <button
                          type="button"
                          onClick={() =>
                            onToggleHabit(
                              habit.id
                            )
                          }
                          aria-label={
                            habit.completedToday
                              ? 'Mark habit incomplete'
                              : 'Mark habit complete'
                          }
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition ${
                            habit.completedToday
                              ? 'border-emerald-400 bg-emerald-500 text-white'
                              : 'border-slate-700 bg-slate-950 text-slate-500 hover:border-orange-400 hover:text-orange-400'
                          }`}
                        >
                          {habit.completedToday ? (
                            <Check className="h-5 w-5" />
                          ) : (
                            <Zap className="h-5 w-5" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">

                          <h3 className="text-sm font-bold text-white">
                            {
                              habit.name
                            }
                          </h3>

                          <p className="mt-1 text-[10px] text-slate-500">
                            {
                              habit.category
                            }
                          </p>

                        </div>

                        <div className="text-right">

                          <div className="flex items-center gap-1">

                            <Flame className="h-4 w-4 text-orange-400" />

                            <span className="text-sm font-bold text-orange-300">
                              {
                                currentStreak
                              }
                            </span>

                          </div>

                          <p className="text-[9px] text-slate-600">
                            day streak
                          </p>

                        </div>

                      </div>

                    </div>
                  );
                }
              )}

            </div>
          )}

        </section>
      )}

      {/* =========================
          ADD ITEM MODAL
      ========================== */}

      {showAddModal && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center"
          onMouseDown={(
            event
          ) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              handleCloseAddModal();
            }
          }}
        >

          <form
            onSubmit={
              handleCreateTask
            }
            role="dialog"
            aria-modal="true"
            aria-labelledby="planner-add-item-title"
            className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-700 bg-slate-950 shadow-2xl"
          >

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

              <div>

                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-400">
                  Planner
                </p>

                <h2
                  id="planner-add-item-title"
                  className="mt-1 text-lg font-bold text-white"
                >
                  Add{' '}
                  {newType ===
                  'task'
                    ? 'Task'
                    : 'Reminder'}
                </h2>

              </div>

              <button
                type="button"
                onClick={
                  handleCloseAddModal
                }
                aria-label="Close add item modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-slate-400 transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

            </div>

            <div className="space-y-4 p-5">

              {/* TYPE */}

              <div className="grid grid-cols-2 gap-2">

                {[
                  {
                    id: 'task',
                    label: 'Task',
                  },
                  {
                    id: 'reminder',
                    label: 'Reminder',
                  },
                ].map(
                  (
                    type
                  ) => (
                    <button
                      key={
                        type.id
                      }
                      type="button"
                      onClick={() =>
                        setNewType(
                          type.id as
                            | 'task'
                            | 'reminder'
                        )
                      }
                      className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                        newType ===
                        type.id
                          ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      {
                        type.label
                      }
                    </button>
                  )
                )}

              </div>

              {/* TITLE */}

              <div>

                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Title
                </label>

                <input
                  autoFocus
                  value={
                    newTitle
                  }
                  onChange={(
                    event
                  ) =>
                    setNewTitle(
                      event.target
                        .value
                    )
                  }
                  placeholder="What do you need to do?"
                  maxLength={
                    200
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-sm text-white outline-none focus:border-indigo-500"
                />

              </div>

              {/* TIME + PRIORITY */}

              <div className="grid grid-cols-2 gap-3">

                <div>

                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Time
                  </label>

                  <input
                    value={
                      newTime
                    }
                    onChange={(
                      event
                    ) =>
                      setNewTime(
                        event.target
                          .value
                      )
                    }
                    maxLength={
                      30
                    }
                    className="min-h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-xs text-white outline-none focus:border-indigo-500"
                  />

                </div>

                <div>

                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Priority
                  </label>

                  <select
                    value={
                      newPriority
                    }
                    onChange={(
                      event
                    ) =>
                      setNewPriority(
                        event.target
                          .value as
                          | 'low'
                          | 'normal'
                          | 'high'
                      )
                    }
                    className="min-h-11 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 text-xs text-white outline-none focus:border-indigo-500"
                  >
                    <option value="low">
                      Low
                    </option>

                    <option value="normal">
                      Normal
                    </option>

                    <option value="high">
                      High
                    </option>
                  </select>

                </div>

              </div>

              {/* TAGS */}

              <div>

                <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Tags
                </label>

                <div className="flex flex-wrap gap-1.5">

                  {PRESET_TAGS.map(
                    (
                      tag
                    ) => {
                      const active =
                        selectedTags.includes(
                          tag
                        );

                      return (
                        <button
                          key={
                            tag
                          }
                          type="button"
                          onClick={() =>
                            handleTogglePresetTag(
                              tag
                            )
                          }
                          className={`rounded-full border px-2.5 py-1.5 text-[9px] font-bold transition ${
                            active
                              ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300'
                              : getTagBadgeStyle(
                                  tag
                                )
                          }`}
                        >
                          {
                            tag
                          }
                        </button>
                      );
                    }
                  )}

                </div>

                {/* SELECTED TAGS */}

                {selectedTags.length >
                  0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">

                    {selectedTags.map(
                      (
                        tag
                      ) => (
                        <button
                          key={
                            tag
                          }
                          type="button"
                          onClick={() =>
                            handleRemoveTag(
                              tag
                            )
                          }
                          aria-label={`Remove ${tag} tag`}
                          className="flex items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-1 text-[9px] font-semibold text-indigo-300"
                        >
                          {
                            tag
                          }

                          <X className="h-2.5 w-2.5" />
                        </button>
                      )
                    )}

                  </div>
                )}

                {/* CUSTOM TAG */}

                <div className="mt-2 flex gap-2">

                  <input
                    value={
                      customTagInput
                    }
                    onChange={(
                      event
                    ) =>
                      setCustomTagInput(
                        event.target
                          .value
                      )
                    }
                    onKeyDown={(
                      event
                    ) => {
                      if (
                        event.key ===
                        'Enter'
                      ) {
                        event.preventDefault();

                        handleAddCustomTag();
                      }
                    }}
                    placeholder="Custom tag..."
                    maxLength={
                      40
                    }
                    className="min-h-10 flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3 text-xs text-white outline-none focus:border-indigo-500"
                  />

                  <button
                    type="button"
                    onClick={
                      handleAddCustomTag
                    }
                    disabled={
                      !customTagInput.trim()
                    }
                    className="rounded-xl border border-slate-800 bg-slate-900 px-3 text-xs font-bold text-slate-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Add
                  </button>

                </div>

              </div>

              {/* ACTIONS */}

              <div className="flex gap-2 pt-2">

                <button
                  type="button"
                  onClick={
                    handleCloseAddModal
                  }
                  className="min-h-11 flex-1 rounded-xl border border-slate-800 bg-slate-900 text-xs font-bold text-slate-400 transition hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    !newTitle.trim()
                  }
                  className="min-h-11 flex-1 rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-lg shadow-indigo-900/30 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Create Item
                </button>

              </div>

            </div>

          </form>

        </div>
      )}

    </div>
  );
};
