import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { faqData } from '../data/portfolioData';

export const Faq: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="w-full flex justify-center">
      <div className="w-full max-w-[53rem] p-4 sm:p-6 flex flex-col py-[40px] sm:py-[50px] px-[1.25rem] sm:px-[1.5rem] md:px-[6rem] items-start gap-[20px]">
        <div className="w-full h-[1px] bg-[#E5E5E5] dark:bg-white/10 mb-[10px]" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-2">
          <h2 className="text-[22px] sm:text-[26px] font-bold tracking-[-.03em] leading-[110%] text-black dark:text-white">
            Frequently Asked Questions
          </h2>
          <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
            Engineering &amp; Availability
          </span>
        </div>

        <div className="w-full flex flex-col gap-3">
          {faqData.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="rounded-[18px] border border-black/[0.08] dark:border-white/10 bg-white dark:bg-[#151518] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                >
                  <h3 className="text-[15px] sm:text-[16px] font-semibold text-black dark:text-white leading-snug">
                    {item.question}
                  </h3>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-black dark:text-white' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-3 text-[14px] sm:text-[14.5px] leading-relaxed text-[#5a5a5a] dark:text-zinc-400 border-t border-black/[0.04] dark:border-white/5">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
