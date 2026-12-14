import { Sparkles } from 'lucide-react';

const QUOTES = [
  'आज का फोकस, कल की जीत',
  'हर कॉल एक नया अवसर है',
  'हर डील टीम की प्रगति है',
  'Consistency creates champions',
  'छोटे कदम, बड़े परिणाम',
  'आज बेहतर करो, कल आगे बढ़ो',
  'Focus रखो, momentum बनाओ',
  'साथ मिलकर लक्ष्य से आगे',
];

const doubled = [...QUOTES, ...QUOTES];

export default function ActivityTicker() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-100 px-2.5 py-1">
          <Sparkles className="h-3.5 w-3.5 text-amber-700" />
        </div>
        <div className="relative flex-1 overflow-hidden">
          <div className="flex animate-marquee gap-10 whitespace-nowrap">
            {doubled.map((quote, i) => (
              <span key={i} className="text-xs text-zinc-600">
                {quote}
                <span className="ml-10 text-amber-500">◆</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
