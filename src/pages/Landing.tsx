import { Link } from 'react-router-dom'
import { ArrowRight, Layers, Radio, Target } from 'lucide-react'
import { Button } from '../design-system/Button'

export function Landing() {
  return (
    <div className="landing screen-enter">
      <div className="container landing__inner">
        <div className="landing__eyebrow">
          <span className="text-label accent-text">Interactive security laboratory</span>
        </div>

        <h1 className="text-hero landing__title">
          Learn security by
          <br />
          interacting with it.
        </h1>

        <p className="landing__lead muted">
          IT Security Basics is a bachelor's course in which you don't just read about
          attacks. You run them, watch them fail, and fix the systems they break.
        </p>

        <div className="landing__facts">
          <span className="fact">
            <LayersIcon /> 8 classes
          </span>
          <span className="fact">
            <RadioIcon /> Interactive simulations
          </span>
          <span className="fact">
            <TargetIcon /> Real security concepts
          </span>
        </div>

        <div className="landing__actions">
          <Link to="/class/1">
            <Button size="md">
              Start Class 1
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </Link>
          <Link to="/classes" className="landing__secondary">
            <Button variant="secondary">Browse all classes</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

const LayersIcon = () => <Layers size={15} strokeWidth={1.75} aria-hidden />
const RadioIcon = () => <Radio size={15} strokeWidth={1.75} aria-hidden />
const TargetIcon = () => <Target size={15} strokeWidth={1.75} aria-hidden />