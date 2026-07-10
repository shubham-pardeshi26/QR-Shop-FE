import { useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";

import { GhostButton } from "./ui";

// Full-screen camera overlay that reads a QR and returns its text once.
export function QrScanner({
  onResult,
  onClose,
}: {
  onResult: (text: string) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const reader = new BrowserQRCodeReader();
    let controls: { stop: () => void } | undefined;
    let done = false;

    reader
      .decodeFromVideoDevice(undefined, videoRef.current ?? undefined, (result, _err, ctrl) => {
        if (result && !done) {
          done = true;
          ctrl.stop();
          onResult(result.getText());
        }
      })
      .then((c) => {
        controls = c;
        if (done) c.stop();
      })
      .catch(() => setError("Could not access the camera. Check permissions, or type the code."));

    return () => {
      done = true;
      controls?.stop();
    };
    // Mount-only: the callbacks close over stable props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/85 p-6">
      <p className="text-sm text-white">Point the camera at the customer's coupon QR</p>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full max-w-sm rounded-xl bg-black"
      />
      {error && <p className="max-w-sm text-center text-sm text-red-300">{error}</p>}
      <GhostButton className="bg-white" onClick={onClose}>
        Cancel
      </GhostButton>
    </div>
  );
}
