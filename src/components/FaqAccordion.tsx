"use client";

import { useId, useState } from "react";

import { useDictionary } from "@/context/LanguageContext";
import { reveal } from "@/lib/motion";

/**
 * Client-side accordion. It ships as static HTML in the export and needs no
 * server runtime: the first panel is open, and every toggle is a plain button
 * with `aria-expanded` / `aria-controls` wiring.
 */
export default function FaqAccordion() {
  const faq = useDictionary().home.faq;
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <div className="faq-list" data-testid="faq-accordion">
      {faq.items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${baseId}-faq-button-${index}`;
        const panelId = `${baseId}-faq-panel-${index}`;

        return (
          <div
            className={isOpen ? "faq-item is-open" : "faq-item"}
            key={item.question}
            {...reveal("up", index * 70)}
          >
            <h3 className="faq-question">
              <button
                aria-controls={panelId}
                aria-expanded={isOpen}
                className="faq-toggle"
                data-testid={`faq-toggle-${index}`}
                id={buttonId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                type="button"
              >
                <span>{item.question}</span>
                <span aria-hidden="true" className="faq-icon">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
            </h3>
            <div
              aria-labelledby={buttonId}
              className="faq-answer"
              data-testid={`faq-panel-${index}`}
              hidden={!isOpen}
              id={panelId}
              role="region"
            >
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
