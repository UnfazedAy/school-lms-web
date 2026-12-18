import { Card, Muted, Stage, Title } from "@/components/ui";

export default function NotFound() {
  return (
    <Stage>
      <Card>
        <Title>We can&apos;t find that school</Title>
        <Muted>Check the address you were given, or ask your school for the right link.</Muted>
      </Card>
    </Stage>
  );
}