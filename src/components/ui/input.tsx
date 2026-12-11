import * as React from "react";
import { cn } from "@/lib/utils";
import { ALTURA_CONTROLE, BASE_CAMPO, type TamanhoControle } from "@/components/ds/controles";

function Input({ className, type, tamanho = "md", ...props }: React.ComponentProps<"input"> & { tamanho?: TamanhoControle }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn("w-full min-w-0", BASE_CAMPO, ALTURA_CONTROLE[tamanho], className)}
      {...props}
    />
  );
}

export { Input };
