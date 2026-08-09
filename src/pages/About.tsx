export function About() {
  return (
    <div className="page screen-enter">
      <div className="container stack-5" style={{ maxWidth: 720 }}>
        <header className="page-head">
          <p className="text-label muted">About</p>
          <h1 className="text-section">What is this playground?</h1>
        </header>
        <div className="stack-4 muted">
          <p>
            IT Security Basics Playground is an interactive laboratory for the bachelor's course
            “IT Security Basics”. Instead of slides, each class is a simulation you can touch.
          </p>
          <p>
            You run attacks against a fictional company, watch them succeed or fail, decide where
            to place defenses, and see the consequences of your decisions. Concepts become
            memorable because you experienced them.
          </p>
          <p>
            Everything here is fictional and self-contained. No real systems are scanned, no real
            phishing is sent, and no code is executed. All attacks are simulations.
          </p>
        </div>
        <div className="panel panel--inset stack-3" style={{ padding: 'var(--space-4)' }}>
          <span className="text-label muted">Design</span>
          <p className="muted">
            Deliberately unexcited. One dark base, one accent, glass surfaces, and one question per
            screen. Motion exists only when it communicates something.
          </p>
        </div>
      </div>
    </div>
  )
}