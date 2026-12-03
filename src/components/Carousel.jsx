import React, { useRef } from 'react'
export default function Carousel({ children, className = '' }) {
  const ref = useRef()
  const go = d => ref.current.scrollBy({ left: d * ref.current.clientWidth * 0.9, behavior: 'smooth' })
  return (<div className="car-wrap">
    <div className={'car ' + className} ref={ref}>{children}</div>
    <div className="car-ctl"><button onClick={() => go(-1)} aria-label="Previous">‹</button><span className="bar" /><button onClick={() => go(1)} aria-label="Next">›</button></div>
  </div>)
}
