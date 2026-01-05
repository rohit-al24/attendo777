import React from "react";
import { Gift, Newspaper, Users, Sparkles, Link2, Vote } from "lucide-react";

export type WidgetId = 'birthdays' | 'news' | 'clubs' | 'quote' | 'quicklinks' | 'voting';

export type WidgetConfig = { id: WidgetId; enabled: boolean }[];

// Demo data
const birthdays = [
  { name: "Priya S.", club: "Music Club" },
  { name: "Rahul K.", club: "Robotics Club" },
];
const tomorrowBirthdays = [
  { name: "Anita M.", club: "Drama Club" },
  { name: "Vikram P.", club: "Chess Club" },
];
const news = [
  { title: "Annual Fest Announced!", link: "#" },
  { title: "New Library Timings", link: "#" },
  { title: "Robotics Club wins State Award", link: "#" },
];
const clubs = [
  { name: "Music Club", event: "Jam Night - Jan 10" },
  { name: "Coding Club", event: "Hackathon - Jan 15" },
  { name: "Eco Club", event: "Tree Plantation - Jan 20" },
];
const quote = "Success is not the key to happiness. Happiness is the key to success.";

const defaultConfig: WidgetConfig = [
  { id: 'birthdays', enabled: false },
  { id: 'news', enabled: false },
  { id: 'clubs', enabled: false },
  { id: 'quote', enabled: false },
  { id: 'quicklinks', enabled: false },
  { id: 'voting', enabled: false },
];

const containerAnim = "transform transition-all duration-500 ease-out hover:scale-[1.01]";

const StudentWidgets: React.FC<{ config?: WidgetConfig }> = ({ config }) => {
  const cfg = config && config.length ? config : defaultConfig;
  // Render widgets in order defined by cfg and filter enabled
  const widgets = cfg.filter(w => w.enabled).map(w => w.id);

  const elements: JSX.Element[] = [];
  for (let i = 0; i < widgets.length; i++) {
    const id = widgets[i];
    // If birthdays followed by news, render them as a two-column grid
    if (id === 'birthdays' && widgets[i + 1] === 'news') {
      elements.push(
        <div key="birthdays-news" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={`rounded-xl bg-gradient-to-r from-pink-100 to-pink-50 p-4 flex items-start justify-between gap-3 shadow ${containerAnim}`}>
            <div className="flex items-start gap-3 flex-1">
              <Gift className="w-7 h-7 text-pink-500 mt-1" />
              <div>
                <div className="font-semibold text-pink-700">Today's Birthdays</div>
                {birthdays.length ? (
                  <div className="flex items-center gap-2 mt-2">
                    {birthdays.map(b => {
                      const rawFirst = (b.name || '').split(' ')[0] || '';
                      const first = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1).toLowerCase();
                      return (
                        <div key={b.name} title={b.name} className="min-w-[56px] h-8 rounded-full flex items-center justify-center bg-pink-200 text-pink-800 font-semibold shadow px-2 text-xs">{first}</div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-xs text-pink-500">No birthdays today</div>
                )}
              </div>
            </div>
            <div className="ml-3 text-right">
              <div className="text-xs text-slate-500">Tomorrow</div>
              <div className="flex flex-col items-end gap-2 mt-2">
                {tomorrowBirthdays.length ? (
                  tomorrowBirthdays.map(t => {
                    const rawFirst = (t.name || '').split(' ')[0] || '';
                    const first = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1).toLowerCase();
                    return (
                      <div key={t.name} title={t.name} className="min-w-[56px] h-8 rounded-full flex items-center justify-center bg-purple-200 text-purple-800 font-semibold shadow px-2 text-xs">{first}</div>
                    );
                  })
                ) : (
                  <div className="text-xs text-slate-400">—</div>
                )}
              </div>
            </div>
          </div>
          <div className={`rounded-xl bg-gradient-to-r from-blue-100 to-blue-50 p-4 flex items-start gap-3 shadow ${containerAnim}`}>
            <Newspaper className="w-7 h-7 text-blue-500 mt-1" />
            <div>
              <div className="font-semibold text-blue-700">Campus News</div>
              <ul className="text-sm text-blue-900 list-disc ml-4">
                {news.slice(0, 3).map(n => (
                  <li key={n.title}><a href={n.link} className="hover:underline">{n.title}</a></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );
      i++; // skip next (news)
      continue;
    }

    // Single widget rendering
    switch (id) {
      case 'birthdays':
        elements.push(
          <div key="birthdays" className={`rounded-xl bg-gradient-to-r from-pink-100 to-pink-50 p-4 flex items-start justify-between gap-3 shadow ${containerAnim}`}>
            <div className="flex items-start gap-3 flex-1">
              <Gift className="w-7 h-7 text-pink-500 mt-1" />
              <div>
                <div className="font-semibold text-pink-700">Today's Birthdays</div>
                {birthdays.length ? (
                  <div className="flex items-center gap-2 mt-2">
                    {birthdays.map(b => {
                        const rawFirst = (b.name || '').split(' ')[0] || '';
                        const first = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1).toLowerCase();
                        return (
                          <div key={b.name} title={b.name} className="min-w-[56px] h-8 rounded-full flex items-center justify-center bg-pink-200 text-pink-800 font-semibold shadow px-2 text-xs">{first}</div>
                        );
                      })}
                  </div>
                ) : (
                  <div className="text-xs text-pink-500">No birthdays today</div>
                )}
              </div>
            </div>
            <div className="ml-3 text-right">
              <div className="text-xs text-slate-500">Tomorrow</div>
              <div className="flex flex-col items-end gap-2 mt-2">
                {tomorrowBirthdays.length ? (
                  tomorrowBirthdays.map(t => {
                    const rawFirst = (t.name || '').split(' ')[0] || '';
                    const first = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1).toLowerCase();
                    return (
                      <div key={t.name} title={t.name} className="min-w-[56px] h-8 rounded-full flex items-center justify-center bg-purple-200 text-purple-800 font-semibold shadow px-2 text-xs">{first}</div>
                    );
                  })
                ) : (
                  <div className="text-xs text-slate-400">—</div>
                )}
              </div>
            </div>
          </div>
        );
        break;
      case 'news':
        elements.push(
          <div key="news" className={`rounded-xl bg-gradient-to-r from-blue-100 to-blue-50 p-4 flex items-start gap-3 shadow ${containerAnim}`}>
            <Newspaper className="w-7 h-7 text-blue-500 mt-1" />
            <div>
              <div className="font-semibold text-blue-700">Campus News</div>
              <ul className="text-sm text-blue-900 list-disc ml-4">
                {news.slice(0, 3).map(n => (
                  <li key={n.title}><a href={n.link} className="hover:underline">{n.title}</a></li>
                ))}
              </ul>
            </div>
          </div>
        );
        break;
      case 'clubs':
        elements.push(
          <div key="clubs" className={`rounded-xl bg-gradient-to-r from-green-100 to-green-50 p-4 flex items-center gap-3 shadow ${containerAnim}`}>
            <Users className="w-7 h-7 text-green-600" />
            <div>
              <div className="font-semibold text-green-700">Club Activities</div>
              <ul className="text-sm text-green-900">
                {clubs.map(c => (
                  <li key={c.name}><span className="font-medium">{c.name}:</span> {c.event}</li>
                ))}
              </ul>
            </div>
          </div>
        );
        break;
      case 'quote':
        elements.push(
          <div key="quote" className={`rounded-xl bg-gradient-to-r from-yellow-100 to-yellow-50 p-4 flex items-center gap-3 shadow ${containerAnim}`}>
            <Sparkles className="w-7 h-7 text-yellow-600" />
            <div>
              <div className="font-semibold text-yellow-700">Motivation</div>
              <div className="text-sm text-yellow-900 italic">“{quote}”</div>
            </div>
          </div>
        );
        break;
      case 'quicklinks':
        elements.push(
          <div key="quicklinks" className={`rounded-xl bg-gradient-to-r from-slate-100 to-slate-50 p-4 flex items-center gap-3 shadow ${containerAnim}`}>
            <Link2 className="w-7 h-7 text-slate-500" />
            <div>
              <div className="font-semibold text-slate-700">Quick Links</div>
              <div className="flex gap-2 flex-wrap mt-1">
                <a href="#" className="text-xs px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800">Join a Club</a>
                <a href="#" className="text-xs px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800">View All Clubs</a>
                <a href="#" className="text-xs px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800">Contact Club Leaders</a>
              </div>
            </div>
          </div>
        );
        break;
      case 'voting':
        elements.push(
          <div key="voting" className={`rounded-xl bg-gradient-to-r from-purple-100 to-purple-50 p-4 flex items-center gap-3 shadow ${containerAnim}`}>
            <Vote className="w-7 h-7 text-purple-600" />
            <div>
              <div className="font-semibold text-purple-700">Vote for Club of the Month</div>
              <button className="mt-1 text-xs px-2 py-1 rounded bg-purple-200 hover:bg-purple-300 text-purple-800">Vote Now</button>
            </div>
          </div>
        );
        break;
      default:
        break;
    }
  }

  return (
    <div className="space-y-4 mb-4">{elements}</div>
  );
};

export default StudentWidgets;
