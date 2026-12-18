"use client";

import { Button, Card, Muted, Stage, Title } from "@/components/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Stage>
      <Card>
        <Title>Something went wrong</Title>
        <Muted>We couldn&apos;t load this page. Please try again.</Muted>
        <Button onClick={reset}>Try again</Button>
      </Card>
    </Stage>
  );
}