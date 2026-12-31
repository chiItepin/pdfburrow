import { createContext, useContext, useState } from "react";
import { Button, ConfirmDiscard } from "@repo/core-ui";
import type { HandoffResult } from "./types";

export const ContinueEditingContext = createContext<((index: number) => HandoffResult) | null>(
  null,
);

export const ContinueEditing = ({
  index = 0,
  filename,
  disabled,
}: {
  index?: number;
  filename?: string;
  disabled: boolean;
}) => {
  const apply = useContext(ContinueEditingContext);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  if (!apply) {
    return null;
  }
  const proceed = () => {
    setConfirm(false);
    const result = apply(index);
    if (!result.accepted) {
      setError(`${result.message} Your generated files are still available.`);
    }
  };
  return (
    <>
      <Button
        variant="outline"
        disabled={disabled}
        aria-label={filename ? `Continue editing ${filename}` : "Continue editing"}
        onClick={() => (filename ? setConfirm(true) : proceed())}
      >
        Continue editing
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {filename && (
        <ConfirmDiscard
          open={confirm}
          description={`Continue with ${filename} and clear the other outputs? Download any other PDFs you want to keep first.`}
          keepLabel="Keep outputs"
          discardLabel="Continue editing"
          onKeep={() => setConfirm(false)}
          onDiscard={proceed}
        />
      )}
    </>
  );
};
