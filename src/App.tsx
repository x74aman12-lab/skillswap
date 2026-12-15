import { useCallback, useState } from 'react';
import { StoreProvider } from '@/lib/store';
import { Header, HeroBanner } from '@/components/Header';
import { Marketplace } from '@/components/Marketplace';
import { Wallet } from '@/components/Wallet';
import { MySessions } from '@/components/MySessions';
import { MentorDesk } from '@/components/MentorDesk';
import { ToastStack } from '@/components/Toast';
import type { Toast, ToastKind } from '@/components/Toast';

function Shell() {
  const [activeTab, setActiveTab] = useState('Marketplace');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((kind: ToastKind, message: string) => {
    setToasts((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), kind, message },
    ]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <ToastStack toasts={toasts} onDismiss={dismiss} />
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === 'Marketplace' && <HeroBanner />}

      <main>
        {activeTab === 'Marketplace' && <Marketplace onNotify={notify} />}
        {activeTab === 'Credit Wallet' && <Wallet />}
        {activeTab === 'My Sessions' && <MySessions onNotify={notify} />}
        {activeTab === 'Mentor Desk' && <MentorDesk onNotify={notify} />}
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        SkillSwap — Peer Skill Exchange &amp; Time-Credit Platform · Roll Number: 2601030133
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
