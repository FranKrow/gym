"use client";

import { useRef, type ReactNode } from "react";

export function DialogButton({
  label,
  children,
  triggerClassName,
}: {
  label: string;
  children: ReactNode;
  triggerClassName?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className={
          triggerClassName ??
          "bg-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide text-blanco hover:bg-naranja"
        }
      >
        {label}
      </button>
      <dialog
        ref={ref}
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
        className="fixed inset-0 m-auto max-h-[88vh] w-[min(28rem,92vw)] overflow-y-auto overflow-x-hidden border border-gris bg-blanco p-5 whitespace-normal backdrop:bg-carbon/60"
      >
        {children}
        <form method="dialog" className="mt-5">
          <button
            type="submit"
            className="border border-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide hover:bg-carbon hover:text-blanco"
          >
            Cerrar
          </button>
        </form>
      </dialog>
    </>
  );
}
