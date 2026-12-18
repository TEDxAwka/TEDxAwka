"use client";

import { useState } from "react";
import type { PublicFaq } from "./shared";
import "./faq-section.css";

type CategorisedFaq = PublicFaq & { category?: string | null };

export function FaqSection({ faqs }: { faqs: PublicFaq[] }) {
  const items = faqs as CategorisedFaq[];
  // Categories only appear if your FAQ data carries a `category` field.
  const categories = Array.from(
    new Set(items.map((faq) => faq.category?.trim()).filter(Boolean)),
  ) as string[];
  const [active, setActive] = useState("All");
  const visible =
    active === "All"
      ? items
      : items.filter((faq) => faq.category?.trim() === active);

  return (
    <section
      className="faq-section"
      id="faqs"
      aria-labelledby="faqs-title"
    >
      <div className="faq-head">
        <h2 id="faqs-title">Frequently asked questions</h2>
        <p>More information about attending TEDxAwka.</p>
      </div>

      {items.length ? (
        <div className={`faq-layout${categories.length ? " has-filter" : ""}`}>
          {categories.length ? (
            <div className="faq-filter" role="group" aria-label="FAQ categories">
              {["All", ...categories].map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active === category}
                  onClick={() => setActive(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          ) : null}

          <div className="faq-list">
            {visible.map((faq) => (
              <details className="faq-item" key={faq.id}>
                <summary>
                  {faq.question}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      ) : (
        <p className="empty-note faq-empty">Event FAQs will appear here.</p>
      )}
    </section>
  );
}