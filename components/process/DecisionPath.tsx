'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useRef, useState } from 'react';

const stages = [
  {
    id: 'question',
    number: '01',
    title: 'QUESTION',
    description: 'Frame the financial question, the decision owner and the evidence needed before opening the data.',
    output: 'A clear analytical brief',
  },
  {
    id: 'data',
    number: '02',
    title: 'DATA',
    description: 'Clean, reconcile and document the inputs so every later conclusion starts from a trustworthy base.',
    output: 'Validated source tables',
  },
  {
    id: 'analysis',
    number: '03',
    title: 'ANALYSIS',
    description: 'Test the drivers, assumptions and exceptions that explain what changed and why it matters.',
    output: 'A defensible analytical model',
  },
  {
    id: 'visualise',
    number: '04',
    title: 'VISUALISE',
    description: 'Choose the view that makes patterns and trade-offs legible without hiding uncertainty or context.',
    output: 'An intelligible view',
  },
  {
    id: 'insight',
    number: '05',
    title: 'INSIGHT',
    description: 'Translate the evidence into a concise explanation of the signal, its limits and its practical meaning.',
    output: 'A decision-ready narrative',
  },
  {
    id: 'decision',
    number: '06',
    title: 'DECISION',
    description: 'Connect the analysis to the next action, control or informed choice it is meant to support.',
    output: 'A clear next step',
  },
] as const;

type NavigationKey = 'ArrowDown' | 'ArrowRight' | 'ArrowUp' | 'ArrowLeft' | 'Home' | 'End';

export function DecisionPath() {
  const [activeIndex, setActiveIndex] = useState(0);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduceMotion = useReducedMotion();
  const activeStage = stages[activeIndex];

  function moveFocus(index: number) {
    const nextIndex = (index + stages.length) % stages.length;
    setActiveIndex(nextIndex);
    buttonRefs.current[nextIndex]?.focus();
  }

  function handleKeyDown(key: string, index: number) {
    if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(key)) return;

    const navigationKey = key as NavigationKey;
    const nextIndex = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: stages.length - 1,
    }[navigationKey];

    moveFocus(nextIndex);
  }

  return (
    <div className="decision-path">
      <div className="decision-path-heading">
        <p className="micro">Interactive decision path</p>
        <p id="decision-path-help">Select a stage to inspect its purpose and output.</p>
      </div>

      <div className="decision-path-grid">
        <div className="decision-path-list" role="list" aria-describedby="decision-path-help">
          {stages.map((stage, index) => {
            const state = index < activeIndex ? 'complete' : index === activeIndex ? 'active' : 'upcoming';

            return (
              <div role="listitem" key={stage.id}>
                <button
                  ref={(element) => { buttonRefs.current[index] = element; }}
                  className="decision-stage"
                  type="button"
                  data-state={state}
                  aria-current={state === 'active' ? 'step' : undefined}
                  onClick={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onKeyDown={(event) => {
                    if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
                      event.preventDefault();
                      handleKeyDown(event.key, index);
                    }
                  }}
                >
                  <span>{stage.number}</span>
                  <strong>{stage.title}</strong>
                  <i aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>

        <motion.aside
          className="decision-path-detail"
          id="decision-path-detail"
          key={activeStage.id}
          aria-live="polite"
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <span className="micro">Stage {activeStage.number} / {stages.length.toString().padStart(2, '0')}</span>
            <strong>{activeStage.number}</strong>
          </div>
          <h3>{activeStage.title}</h3>
          <p>{activeStage.description}</p>
          <footer>
            <span className="micro">Output</span>
            <b>{activeStage.output}</b>
          </footer>
          <div className="decision-path-progress" aria-hidden="true">
            {stages.map((stage, index) => <i key={stage.id} data-active={index <= activeIndex} />)}
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
