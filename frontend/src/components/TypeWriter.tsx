import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

type TypeWriterProps = {
  text: string;
  delay?: number;
  speed?: number;
};

function TypeWriter({ text, delay = 0, speed = 45 }: TypeWriterProps) {
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    let interval: number | undefined;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        setCount((value) => {
          if (value >= text.length) {
            window.clearInterval(interval);
            setIsDone(true);
            return value;
          }
          return value + 1;
        });
      }, speed);
    }, delay);

    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [text, delay, speed, reduceMotion]);

  if (reduceMotion) {
    return <>{text}</>;
  }

  const hasStarted = count > 0;

  return (
    <>
      {text.slice(0, count)}
      {!isDone && hasStarted && <span className='typewriter__caret' aria-hidden='true' />}
      <span className='typewriter__rest'>{text.slice(count)}</span>
    </>
  );
}

export default TypeWriter;
