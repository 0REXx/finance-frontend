'use client';

import Link from 'next/link';
import { Bell, LogOut, Search, Settings, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { supportedCurrencies, supportedLanguages, useAppState } from '@/providers/AppStateProvider';

export function Header() {
  const pathname = usePathname();
  const {
    currentUser,
    currency,
    language,
    logout,
    notifications,
    searchQuery,
    searchResults,
    setSearchQuery,
    t,
    updatePreferences,
  } = useAppState();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const title = useMemo(() => {
    const titles: Record<string, string> = {
      '/': t.dashboard,
      '/analytics': t.analytics,
      '/transactions': t.transactions,
      '/budget': t.budget,
      '/goals': t.goals,
    };
    return titles[pathname] ?? t.appTitle;
  }, [pathname, t]);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm text-slate-500">
            {t.welcomeBack}, {currentUser?.name ?? t.guest}
          </p>
          <h2 className="truncate text-2xl font-semibold text-slate-900">{title}</h2>
        </div>

        <div className="flex flex-col gap-3 xl:min-w-[640px] xl:flex-row xl:items-center xl:justify-end">
          <div className={['relative flex-1', isSearchOpen ? 'block' : 'hidden sm:block'].join(' ')}>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-slate-500">
              <Search size={16} />
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setIsSearchOpen(false);
                }}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 sm:hidden"
                aria-label="Close search"
              >
                <X size={16} />
              </button>
            </div>
            {searchQuery && (
              <div className="absolute top-[calc(100%+8px)] z-30 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-panel animate-fade-in">
                {searchResults.length > 0 ? (
                  searchResults.map((result) => (
                    <Link key={result.id} href={result.href} onClick={() => setSearchQuery('')} className="block border-b border-slate-100 px-4 py-3 last:border-b-0 hover:bg-slate-50">
                      <p className="font-medium text-slate-900">{result.label}</p>
                      <p className="mt-1 text-sm text-slate-500">{result.description}</p>
                    </Link>
                  ))
                ) : (
                  <div className="px-4 py-3 text-sm text-slate-500">{t.searchPlaceholder}</div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen((value) => !value);
                setIsNotificationsOpen(false);
                setIsSettingsOpen(false);
              }}
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 sm:hidden"
              aria-label={t.searchPlaceholder}
            >
              <Search size={18} />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsNotificationsOpen((value) => !value);
                  setIsSettingsOpen(false);
                  setIsSearchOpen(false);
                }}
                className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 sm:p-3"
                aria-label={t.notifications}
              >
                <Bell size={18} />
              </button>
              {notifications.length > 0 && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-rose-500" />}
              {isNotificationsOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-3 shadow-panel animate-fade-in">
                  <p className="px-2 pb-2 text-sm font-semibold text-slate-900">{t.notifications}</p>
                  {notifications.length > 0 ? (
                    notifications.map((item) => (
                      <div key={item.id} className="rounded-xl px-3 py-3 hover:bg-slate-50">
                        <p className="font-medium text-slate-900">{item.title}</p>
                        <p className="mt-1 text-sm text-slate-500">{item.description}</p>
                      </div>
                    ))
                  ) : (
                    <div className="px-3 py-3">
                      <p className="font-medium text-slate-900">{t.noNotifications}</p>
                      <p className="mt-1 text-sm text-slate-500">{t.notificationsHint}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen((value) => !value);
                  setIsNotificationsOpen(false);
                  setIsSearchOpen(false);
                }}
                className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 sm:p-3"
                aria-label={t.settings}
              >
                <Settings size={18} />
              </button>
              {isSettingsOpen && currentUser && (
                <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-panel animate-fade-in">
                  <p className="pb-3 text-sm font-semibold text-slate-900">{t.profile}</p>
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <p className="font-medium text-slate-900">{currentUser.name ?? t.guest}</p>
                      <p className="mt-1 break-words text-sm text-slate-500">{currentUser.email}</p>
                    </div>
                    <label className="block space-y-2">
                      <span className="text-sm font-medium text-slate-700">{t.language}</span>
                      <select
                        value={language}
                        onChange={async (event) => {
                          const result = await updatePreferences({ language: event.target.value as typeof language, currency });
                          if (!result.ok) {
                            toast.error(result.message);
                            return;
                          }
                          toast.success(t.preferencesSaved);
                        }}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-brand-500"
                      >
                        {supportedLanguages.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block space-y-2">
                      <span className="text-sm font-medium text-slate-700">{t.currency}</span>
                      <select
                        value={currency}
                        onChange={async (event) => {
                          const result = await updatePreferences({ language, currency: event.target.value as typeof currency });
                          if (!result.ok) {
                            toast.error(result.message);
                            return;
                          }
                          toast.success(t.preferencesSaved);
                        }}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-brand-500"
                      >
                        {supportedCurrencies.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSettingsOpen(false);
                        logout();
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <LogOut size={16} />
                      {t.logout}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
