import { Link } from 'react-router-dom'
import { Button } from '../design-system/Button'

export function NotFound() {
  return (
    <div className="page screen-enter">
      <div className="container">
        <div className="state-block">
          <p className="text-label muted">404</p>
          <h1 className="text-section">This page does not exist.</h1>
          <p className="muted">The lab you were looking for is not here.</p>
          <Link to="/">
            <Button variant="secondary">Back home</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}