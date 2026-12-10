import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

/* FAQ rows: hairline accordion, several may be open, all start closed. */
const FaqList = ({ items, idPrefix = "faq" }) => (
  <Accordion type="multiple" className="mk-acc">
    {items.map(([question, answer], i) => (
      <AccordionItem key={question} value={`${idPrefix}-${i}`} className="mk-acc-item">
        <AccordionTrigger className="mk-acc-trigger min-h-[56px] gap-4 text-left text-[16px] font-semibold leading-6 hover:no-underline">
          {question}
        </AccordionTrigger>
        <AccordionContent className="mk-acc-content">{answer}</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
);

export default FaqList;
