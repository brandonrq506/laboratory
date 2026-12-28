import {
  beepNow,
  startFocusTest,
  stopFocusTest,
} from "../utils/focus-test-store";
import { useFocusTest } from "../hooks/use-focus-test";
import { useStopwatch } from "@/hooks";

import { Card, HeadingLarge } from "@/components/layout";
import { Button } from "@/components/core";

import { secondsToHHmmss } from "@/utils";

const TimeOpen = ({ startedAt }: { startedAt: string }) => {
  const seconds = useStopwatch({ start_at: startedAt });

  return (
    <p className="text-5xl font-light tabular-nums">
      {secondsToHHmmss(seconds)}
    </p>
  );
};

export const FocusTest = () => {
  const { startedAt, events } = useFocusTest();

  return (
    <Card className="space-y-6">
      <HeadingLarge title="Focus screen test" />

      <ol className="list-decimal space-y-1 pl-5 text-sm">
        <li>Play music in another app, tap Start and put the phone down.</li>
        <li>Don't touch it for 2 minutes. The screen should stay on.</li>
        <li>It beeps twice. Listen to what happens to the music.</li>
        <li>Switch to another app and come back. The screen should stay on.</li>
      </ol>

      {startedAt && <TimeOpen startedAt={startedAt} />}

      <div className="flex gap-2">
        {startedAt ? (
          <Button variant="secondary" onClick={stopFocusTest}>
            Stop
          </Button>
        ) : (
          <Button onClick={startFocusTest}>Start</Button>
        )}
        <Button variant="secondary" onClick={() => void beepNow()}>
          Beep now
        </Button>
      </div>

      <ul aria-label="What happened" className="space-y-1 text-sm">
        {events.map(({ id, time, message }) => (
          <li key={id} className="flex gap-2">
            <span className="text-foreground-muted tabular-nums">{time}</span>
            <span>{message}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
};
