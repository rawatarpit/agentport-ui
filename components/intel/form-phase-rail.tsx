/**
 * Phases describe the form the merchant is filling, never a research process.
 * Research does not start until the GET handoff completes on the server.
 */
export type FormPhase = 'Context' | 'Intent' | 'Review'

export function formPhase(step: number): FormPhase {
  return step === 0 ? 'Context' : step === 1 ? 'Intent' : 'Review'
}

export function FormPhaseRail({ step, total }: { step: number; total: number }) {
  const phase = formPhase(step)
  const phaseStep = 1
  const phaseTotal = 1

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] uppercase tracking-[0.12em]">
      <span className="font-mono text-bone-faint">
        Question {String(step + 1).padStart(2, '0')} of {total}
      </span>
      <span className="font-mono text-verdant">
        {phase} · {phaseStep} of {phaseTotal}
      </span>
    </div>
  )
}
