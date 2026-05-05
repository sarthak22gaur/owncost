import { Button, Card, CardBody, CardHeader } from "./ui";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function DemoVideoModal({ open, onClose }: Props) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <Card className="overflow-hidden">
          <CardHeader className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">
                How to copy a Cost-to-Own report
              </h2>
              <p className="text-xs text-[color:var(--color-muted)]">
                Open the Edmunds Cost-to-Own page for any car, select the
                section, and paste it back here.
              </p>
            </div>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </CardHeader>
          <CardBody className="p-0">
            <video
              src="/demo.mp4"
              autoPlay
              loop
              muted
              playsInline
              controls
              className="block w-full bg-black"
            />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
