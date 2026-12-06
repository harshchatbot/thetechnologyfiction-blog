"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitWords } from "@/components/layout/split-words";

gsap.registerPlugin(ScrollTrigger);

const CODE = [
  "@IsTest",
  "private class LeadRouterTest {",
  "  @IsTest static void assignsHotLeadsToSales() {",
  "    Lead l = new Lead(LastName='Rao', Company='Acme',",
  "                      Rating='Hot');",
  "    Test.startTest();",
  "    insert l;",
  "    Test.stopTest();",
  "    l = [SELECT OwnerId FROM Lead WHERE Id = :l.Id];",
  "    Assert.areEqual(SalesQueue.id(), l.OwnerId);",
  "  }",
  "}",
];

function highlight(line: string) {
  return line
    .replace(/(@IsTest|private|class|static|void|new|insert|SELECT|FROM|WHERE)/g, "<b class=\"t-k\">$1</b>")
    .replace(/('[^']*')/g, "<b class=\"t-s\">$1</b>")
    .replace(/(Assert\.areEqual|Test\.startTest|Test\.stopTest)/g, "<b class=\"t-f\">$1</b>");
}

export function Practice() {
  const sectionRef = useRef<HTMLElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(0);
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const editor = editorRef.current;
    if (!section || !editor) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTyped(CODE.length);
      setPassed(true);
      return;
    }
    let timer = 0;
    const ctx = gsap.context(() => {
      // Dolly-in: the editor swings from a tilted, distant plane to face the reader.
      gsap.fromTo(
        editor,
        { rotateX: 32, rotateY: -22, z: -320, opacity: 0.4 },
        { rotateX: 0, rotateY: 0, z: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: section, start: "top 85%", end: "center 55%", scrub: true } }
      );
      ScrollTrigger.create({
        trigger: editor,
        start: "top 70%",
        once: true,
        onEnter: () => {
          let n = 0;
          timer = window.setInterval(() => {
            n += 1;
            setTyped(n);
            if (n >= CODE.length) {
              window.clearInterval(timer);
              window.setTimeout(() => setPassed(true), 450);
            }
          }, 170);
        },
      });
    }, section);
    return () => {
      window.clearInterval(timer);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="pr float" aria-labelledby="pr-title">
      <div className="pr-glow" aria-hidden="true" />
      <div className="pr-inner">
        <div className="pr-copy">
          <p className="ttf-eyebrow">Practice for free</p>
          <h2 id="pr-title" data-split><SplitWords text="Reading is not enough. Build it." /></h2>
          <p data-reveal>
            OrgReady is a completely free Salesforce practice platform built by experienced Technical Architects. Real scenarios, Apex challenges and admin tasks, so every step on the roadmap becomes muscle memory.
          </p>
          <ul className="pr-points" data-reveal>
            <li>Scenario questions modelled on real projects</li>
            <li>Apex and test-class challenges with instant feedback</li>
            <li>No card, no trial, no catch</li>
          </ul>
          <a className="btn btn--ink" data-reveal href="https://orgready.in" target="_blank" rel="noopener noreferrer">Start practising on OrgReady</a>
        </div>
        <div className="pr-stage">
          <div ref={editorRef} className="pr-editor" aria-label="Example Apex test class" role="img">
            <div className="pr-editor__bar">
              <span className="hx-card__dots"><i /><i /><i /></span>
              <span>LeadRouterTest.cls</span>
              <span className="pr-run">Run tests</span>
            </div>
            <pre>
              {CODE.map((line, i) => (
                <span key={i} className="pr-line" style={{ opacity: i < typed ? 1 : 0 }}>
                  <em>{String(i + 1).padStart(2, " ")}</em>
                  <span dangerouslySetInnerHTML={{ __html: highlight(line) || " " }} />
                </span>
              ))}
            </pre>
            <div className="pr-toast" data-show={passed ? "1" : "0"}>
              <span className="hx-live" /> 1/1 tests passed · 100% coverage
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
