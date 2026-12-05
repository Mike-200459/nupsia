import { useEffect, useState } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { getContent, subscribeContent } from "@/lib/content-store";
import { MotionReveal } from "@/components/MotionReveal";

export function FaqSection() {
  const [faqItems, setFaqItems] = useState(() => getContent().faqItems);

  useEffect(() => {
    return subscribeContent(() => setFaqItems(getContent().faqItems));
  }, []);

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <MotionReveal className="text-center">
          <h2 id="faq-title" className="text-3xl font-extrabold text-foreground sm:text-4xl">
            Questions frequentes
          </h2>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            Tout ce qu'il faut savoir avant de choisir ton kit Nupsia.
          </p>
        </MotionReveal>

        <Accordion.Root type="single" collapsible className="mt-10 space-y-3">
          {faqItems.filter((item) => item.question).map((item) => (
            <Accordion.Item
              key={item.id}
              value={item.id}
              className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft transition-colors data-[state=open]:border-primary/50"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left text-base font-bold text-foreground transition-colors hover:bg-surface-tinted/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:text-lg">
                  <span>{item.question}</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-tinted text-primary transition-transform duration-200 group-data-[state=open]:rotate-180">
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="px-6 pb-5 text-base leading-relaxed text-muted-foreground">
                {item.answer}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
