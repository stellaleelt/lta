import React, { useEffect } from 'react';
import { MessageSquare, Users, Sparkles } from 'lucide-react';

export const DiscussionForum: React.FC = () => {
  useEffect(() => {
    // 1. Inject or reload Disqus embed script
    const embedScriptId = 'disqus-embed-script';
    
    // If DISQUS is already defined on the window, trigger reset
    if ((window as any).DISQUS) {
      try {
        (window as any).DISQUS.reset({
          reload: true,
          config: function (this: any) {
            this.page.url = window.location.href;
            this.page.identifier = 'sg-carpark-live-main';
          },
        });
      } catch (err) {
        console.warn('Disqus reset error:', err);
      }
    } else {
      // Create script tag if not yet present
      if (!document.getElementById(embedScriptId)) {
        const d = document;
        const s = d.createElement('script');
        s.id = embedScriptId;
        s.src = 'https://carpark-demo-app-s.disqus.com/embed.js';
        s.setAttribute('data-timestamp', String(+new Date()));
        (d.head || d.body).appendChild(s);
      }
    }

    // 2. Inject Disqus comment counter script if not already present
    const countScriptId = 'dsq-count-scr';
    if (!document.getElementById(countScriptId)) {
      const d = document;
      const s = d.createElement('script');
      s.id = countScriptId;
      s.src = '//carpark-demo-app-s.disqus.com/count.js';
      s.async = true;
      (d.head || d.body).appendChild(s);
    }
  }, []);

  return (
    <section id="talk-to-us" className="w-full bg-white rounded-xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 flex-shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">Talk to Us</h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700">
                Community Forum
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Have questions, feedback, or real-time parking tips? Join the conversation below.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg w-fit">
          <Users className="w-4 h-4 text-blue-600" />
          <span>Drivers & Commuters Discussion</span>
        </div>
      </div>

      {/* Disqus Embed Container */}
      <div className="min-h-[220px]">
        <div id="disqus_thread" className="w-full"></div>
        <noscript>
          Please enable JavaScript to view the{' '}
          <a href="https://disqus.com/?ref_noscript" className="text-blue-600 underline">
            comments powered by Disqus.
          </a>
        </noscript>
      </div>

      {/* Footer Info Note */}
      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <span className="flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-blue-500" />
          Powered by Disqus universal comments engine
        </span>
        <span className="text-[11px] font-mono">carpark-demo-app-s.disqus.com</span>
      </div>
    </section>
  );
};
